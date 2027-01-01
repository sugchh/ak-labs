import configPromise from "@payload-config"
import { getPayload, type Payload } from "payload"
import { cache } from "react"

import type { NavItem } from "@/components/layout/navigation"
import { HERE } from "@/lib/address"
import { curly } from "@/lib/curly"
import { addressOfLink } from "@/lib/link-address"
import { OWN_LINKS, OWN_PAGES } from "@/lib/own-pages"
import { inSmallLetters } from "@/lib/small-letters"
import type { Header } from "@/payload-types"

import { categoriesForSale } from "./for-sale"

// What the store's frame shows around each page: the links and the words that the store owner edits in
// the Header, Footer and Business details settings. Each setting is read as a visitor may read it, so a
// link to a page that isn't published comes without the page, and shows nowhere.

type FrameLink = NonNullable<Header["links"]>[number]["link"]

/** A path of this store in its parts, and any other address as it is. */
function hrefOf(address: string): NavItem["href"] {
  if (!address.startsWith("/")) return address
  const { pathname, searchParams, hash } = new URL(address, HERE)
  const query = [...new Set(searchParams.keys())].map((key) => {
    const values = searchParams.getAll(key)
    return [key, values.length > 1 ? values : values[0]] as const
  })
  return {
    // The store answers a path with a slash at its end at the one without, and one with capital letters
    // in small letters.
    pathname: inSmallLetters(pathname.replace(/(?<=.)\/$/, "")),
    ...(query.length > 0 && { query: Object.fromEntries(query) }),
    ...(hash && { hash: hash.slice(1) }),
  }
}

const pathOf = ({ href }: NavItem) => (typeof href === "string" ? null : (href.pathname ?? null))

/**
 * The paths among these that a page answers. A link follows a page, a category and a product as each is
 * published, moved, sold out or taken away in the admin panel (hooks/redrawFrame.ts). An order takes stock
 * off with no hook of Payload's, so after one a link follows within the day that a page is kept.
 */
async function pagesAmong(payload: Payload, paths: string[]): Promise<Set<string>> {
  const namesIn = (folder: RegExp) => paths.flatMap((path) => folder.exec(path)?.[1] ?? [])
  const published = async (collection: "pages" | "products", names: string[]) => {
    if (names.length === 0) return []
    const { docs } = await payload.find({
      collection,
      depth: 0,
      overrideAccess: false,
      pagination: false,
      select: { slug: true },
      where: { slug: { in: names } },
    })
    return docs.map(({ slug }) => slug)
  }
  const [pages, products] = await Promise.all([
    published("pages", namesIn(/^\/([^/]+)$/)),
    published("products", namesIn(/^\/products\/([^/]+)$/)),
  ])
  return new Set([
    ...paths.filter((path) => OWN_PAGES.has(path) || path.startsWith("/api/media/file/")),
    ...pages.map((slug) => `/${slug}`),
    ...products.map((slug) => `/products/${slug}`),
  ])
}

type Lists = NonNullable<FrameLink["reference"]>["relationTo"]
/** What has a product for sale in each list that a link may lead to, by its number. A page needs none. */
type ForSale = Readonly<Record<Exclude<Lists, "pages">, ReadonlySet<number>>>

/** Whether a link leads to a category, say, with nothing for sale, which no shopper needs. */
const isToNothingForSale = ({ type, reference }: FrameLink, forSale: ForSale) =>
  type === "reference" &&
  !!reference &&
  reference.relationTo !== "pages" &&
  typeof reference.value === "object" &&
  !forSale[reference.relationTo].has(reference.value.id)

/** The rows of a setting as the frame draws them: a link that leads nowhere is left out. */
function itemsOf<Row extends { link: FrameLink }>(
  rows: Row[] | null | undefined,
  forSale: ForSale
) {
  return (rows ?? []).flatMap((row) => {
    const address = addressOfLink(row.link)
    if (!address || isToNothingForSale(row.link, forSale)) return []
    const { label, newTab } = row.link
    return [
      { row, item: { label: curly(label), href: hrefOf(address), ...(newTab && { newTab }) } },
    ]
  })
}

/** A field as it was typed. An emptied one is kept in the admin panel as no words or as nothing. */
const typedIn = (field: string | null | undefined) => field?.trim() || null
/** A field that a shopper reads. */
const wordsOf = (field: string | null | undefined) => curly(typedIn(field) ?? "") || null

/** The frame's links and words. A page reads them once, however many of its parts ask. */
export const readFrame = cache(async () => {
  const payload = await getPayload({ config: configPromise })
  const asVisitor = { depth: 1, overrideAccess: false }
  const [header, footer, business, categories] = await Promise.all([
    payload.findGlobal({ slug: "header", ...asVisitor }),
    payload.findGlobal({ slug: "footer", ...asVisitor }),
    payload.findGlobal({ slug: "business", ...asVisitor }),
    categoriesForSale(payload),
  ])
  const forSale: ForSale = { categories }

  const links = itemsOf(header.links, forSale)
  const menu = itemsOf(header.menuLinks, forSale)
  const menuHelp = itemsOf(header.helpLinks, forSale)
  const columns = (footer.columns ?? []).map((column) => ({
    heading: curly(column.heading),
    links: itemsOf(column.links, forSale),
  }))
  const legal = itemsOf(footer.legalLinks, forSale)

  const all = [links, menu, menuHelp, legal, ...columns.map((column) => column.links)].flat()
  const paths = all.flatMap(({ item }) => pathOf(item) ?? [])
  const answered = await pagesAmong(payload, [...new Set([...paths, ...OWN_LINKS])])
  const shown = <Row extends { item: NavItem }>(rows: Row[]): Row[] =>
    rows.filter(({ item }) => answered.has(pathOf(item) ?? "") || pathOf(item) === null)
  const itemsShown = (rows: { item: NavItem }[]) => shown(rows).map(({ item }) => item)

  return {
    announcement: (header.announcement ?? []).map(({ sentence }) => curly(sentence)),
    header: itemsShown(links),
    menu: itemsShown(menu),
    menuHelp: shown(menuHelp).map(({ row, item }) => ({ ...item, icon: row.icon })),
    footer: columns
      .map((column) => ({ ...column, links: itemsShown(column.links) }))
      .filter((column) => column.links.length > 0),
    legal: itemsShown(legal),
    business: {
      projectOf: wordsOf(business.projectOf),
      legalName: wordsOf(business.legalName),
      gstin: typedIn(business.gstin),
      blurb: wordsOf(business.blurb),
      supportHours: wordsOf(business.supportHours),
      whatsApp: typedIn(business.whatsApp),
    },
    /** Which of the links that the frame places by itself have a page. */
    ownLinks: OWN_LINKS.filter((path) => answered.has(path)),
  }
})

export type Frame = Awaited<ReturnType<typeof readFrame>>
