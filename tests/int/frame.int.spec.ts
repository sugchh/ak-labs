import config from "@payload-config"
import { getPayload, type Payload } from "payload"
import { beforeAll, describe, expect, it } from "vitest"

import { readFrame } from "@/lib/data/frame"
import type { Page } from "@/payload-types"

// The links and the words of the store's frame, as the store owner edits them in the Header, Footer and
// Business details settings, and as a page reads them.
const context = { disableRevalidate: true }
let payload: Payload

const typed = (label: string, url: string) => ({ link: { type: "custom" as const, label, url } })
const to = (label: string, relationTo: "pages" | "categories", value: number) => ({
  link: { type: "reference" as const, label, reference: { relationTo, value } },
})
const save = (links: (ReturnType<typeof typed> | ReturnType<typeof to>)[]) =>
  payload.updateGlobal({ slug: "header", data: { links }, context })
/** A page of the kind that the store owner writes. */
const page = (title: string, _status: "published" | "draft") =>
  payload.create({
    collection: "pages",
    data: {
      title,
      slug: title.toLowerCase().replaceAll(" ", "-"),
      _status,
      hero: { type: "none" },
      layout: [{ blockType: "content" }],
    },
    context,
  })

describe("the settings of the store's frame", () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })

  // The first case, before anyone has saved a setting.
  it("start a new store with All pieces first in the header and in the menu, and the bar's two sentences", async () => {
    const { announcement, header, menu, menuHelp } = await readFrame()
    const allPieces = { label: "All pieces", href: { pathname: "/shop" } }
    expect(header).toEqual([allPieces])
    expect(menu).toEqual([allPieces])
    expect(menuHelp).toEqual([])
    expect(announcement).toEqual([
      "Cash on delivery on orders up to ₹5,000",
      "Free delivery from ₹1,500",
    ])
  })

  it("lead a link to a page, to a category and to an address typed by hand", async () => {
    const care = await page("Care", "published")
    const art = await payload.create({
      collection: "categories",
      data: { title: "Art", slug: "art" },
      context,
    })
    await save([
      typed("All pieces", "/shop"),
      to("Care", "pages", care.id),
      to("Art", "categories", art.id),
      typed("Gifts", "/shop?type=diary&type=saree&price=under-1000#cards"),
      typed("A museum", "https://museum.example.com/a?b=c"),
      typed("Write to us", "mailto:asha@example.com"),
      // The store answers a path with a slash at its end at the one without.
      typed("Pasted", "/care/"),
      typed("Home", "/"),
    ])

    const { header } = await readFrame()
    expect(header).toEqual([
      { label: "All pieces", href: { pathname: "/shop" } },
      { label: "Care", href: { pathname: "/care" } },
      { label: "Art", href: { pathname: "/shop", query: { category: String(art.id) } } },
      {
        label: "Gifts",
        href: {
          pathname: "/shop",
          query: { type: ["diary", "saree"], price: "under-1000" },
          hash: "cards",
        },
      },
      { label: "A museum", href: "https://museum.example.com/a?b=c" },
      { label: "Write to us", href: "mailto:asha@example.com" },
      { label: "Pasted", href: { pathname: "/care" } },
      { label: "Home", href: { pathname: "/" } },
    ])
  })

  it("show a link only while its page exists, whether it was chosen or typed", async () => {
    const story = await page("Our story", "draft")
    const jewellery = await payload.create({
      collection: "categories",
      data: { title: "Jewellery", slug: "jewellery" },
      context,
    })
    await save([
      to("Chosen", "pages", story.id),
      typed("Typed", "/our-story"),
      typed("Typed, to a part of it", "/our-story?from=menu#start"),
      to("Jewellery", "categories", jewellery.id),
      typed("Not built yet", "/policies/terms"),
      typed("Never was", "/no-such-page"),
      typed("Deeper than any page", "/shop/textiles/red"),
      typed("A photograph", "/api/media/file/saree.webp"),
      typed("All pieces", "/shop"),
    ])
    const labels = async () => (await readFrame()).header.map(({ label }) => label)
    expect(await labels()).toEqual(["Jewellery", "A photograph", "All pieces"])

    const update = { collection: "pages" as const, id: story.id, context }
    await payload.update({ ...update, data: { _status: "published" } })
    await payload.delete({ collection: "categories", id: jewellery.id, context })
    const shown = ["Chosen", "Typed", "Typed, to a part of it", "A photograph", "All pieces"]
    expect(await labels()).toEqual(shown)

    // A draft over a published page changes nothing of what a visitor sees.
    await payload.update({ ...update, data: { slug: "their-story" }, draft: true })
    expect(await labels()).toEqual(shown)

    await payload.delete({ collection: "pages", id: story.id, context })
    expect(await labels()).toEqual(["A photograph", "All pieces"])
  })

  it("tell the frame which of its own links have a page", async () => {
    expect((await readFrame()).ownLinks).toEqual(["/login", "/account"])
    const help = await page("Help", "published")
    expect((await readFrame()).ownLinks).toEqual(["/login", "/account", "/help"])
    await payload.delete({ collection: "pages", id: help.id, context })
  })

  it("hold no sentence once each is taken out, so no bar shows", async () => {
    await payload.updateGlobal({ slug: "header", data: { announcement: [], links: [] }, context })
    expect((await readFrame()).announcement).toEqual([])
  })

  it("give each help link in the menu its icon, the question mark when none is chosen", async () => {
    const helpLinks = [
      { ...typed("Where's my order?", "/find-order"), icon: "order" as const },
      { ...typed("Sign in", "/login"), icon: "help" as const },
    ]
    await payload.updateGlobal({ slug: "header", data: { helpLinks, links: [] }, context })
    expect((await readFrame()).menuHelp).toEqual([
      { label: "Where's my order?", href: { pathname: "/find-order" }, icon: "order" },
      { label: "Sign in", href: { pathname: "/login" }, icon: "help" },
    ])
  })

  it("start a new store with the real words, and show nothing for one that is taken out", async () => {
    // Nobody has saved these two settings yet.
    const { footer, legal, business } = await readFrame()
    expect(footer).toEqual([])
    expect(legal).toEqual([])
    expect(business).toEqual({
      projectOf: "Nanritam",
      legalName: "SPECTRA",
      gstin: "19ACZFS8610F1ZG",
      blurb:
        "ArtisanKatha is a project of Nanritam. It helps artisans from different regions of India earn a decent livelihood by selling their crafts.",
      supportHours: "8 am to 8 pm IST, every day",
      whatsApp: "+917477793196",
    })

    await page("About", "published")
    const about = { label: "About us", href: { pathname: "/about" } }
    expect((await readFrame()).footer).toEqual([{ heading: "The stall", links: [about] }])

    const data = { blurb: "", gstin: null }
    await payload.updateGlobal({ slug: "business", data, context })
    const emptied = await readFrame()
    expect(emptied.business).toMatchObject({ blurb: null, gstin: null, legalName: "SPECTRA" })
  })
})

it("the WhatsApp number is one that a chat opens with, or none", async () => {
  const saveNumber = (whatsApp: string) =>
    payload.updateGlobal({ slug: "business", data: { whatsApp }, context })
  for (const wrong of ["98765 43210", "+91 98765", "ask Asha"]) {
    await expect(saveNumber(wrong), wrong).rejects.toThrow("WhatsApp number")
  }
  await saveNumber("+91 98765-43210")
  expect((await readFrame()).business.whatsApp).toBe("+91 98765-43210")
  await saveNumber("")
  expect((await readFrame()).business.whatsApp).toBeNull()
})

// Where the store owner types a link: a setting, a page's own links, and the words of a page.
describe("an address typed by hand", () => {
  const inWords = (url: string) => {
    const words = [{ type: "text", text: "a link", version: 1 }]
    const fields = { linkType: "custom", newTab: false, url }
    const line = { type: "link", version: 3, format: "", indent: 0, direction: null }
    const children = [{ ...line, fields, children: words }]
    return {
      root: {
        type: "root",
        children: [{ type: "paragraph", version: 1, children }],
        direction: null,
        format: "" as const,
        indent: 0,
        version: 1,
      },
    }
  }
  const pageWith = (hero: { links?: ReturnType<typeof typed>[]; richText?: object }) =>
    payload.create({
      collection: "pages",
      data: {
        title: "Links",
        slug: "links",
        _status: "published",
        hero: { type: "lowImpact", ...hero } as Page["hero"],
        layout: [{ blockType: "content" }],
      },
      context,
    })
  const ways: [string, (url: string) => Promise<unknown>][] = [
    ["in a setting", (url) => save([typed("A link", url)])],
    ["on a page", (url) => pageWith({ links: [typed("A link", url)] })],
    ["in the words of a page", (url) => pageWith({ richText: inWords(url) })],
  ]

  it.each(ways)(
    "is refused %s when it is no path of this store and no safe address",
    async (_, type) => {
      for (const url of [
        "javascript:alert(1)",
        "//example.com",
        "example.com",
        "ftp://example.com",
      ]) {
        await expect(type(url), url).rejects.toThrow(/invalid/)
      }
      for (const url of [
        "/shop",
        "https://example.com",
        "mailto:asha@example.com",
        "tel:+911234567890",
      ]) {
        await expect(type(url), url).resolves.toBeDefined()
        await payload.delete({ collection: "pages", where: { slug: { equals: "links" } }, context })
      }
    }
  )

  it("says what it may be, where it was typed", async () => {
    await expect(save([typed("A link", "javascript:alert(1)")])).rejects.toMatchObject({
      data: { errors: [{ message: expect.stringContaining("Type a path of this store") }] },
    })
    await expect(save([typed("A link", "")])).rejects.toThrow(/invalid/)
  })
})

// A page in the store's own frame takes the blocks that the store's design draws, and no other. A page that
// still has the template's takes them all.
describe("a page's blocks", () => {
  const withBlock = (slug: string, blockType: "archive" | "cta") =>
    payload.create({
      collection: "pages",
      data: {
        title: "Blocks",
        slug,
        _status: "published",
        hero: { type: "none" },
        layout: [{ blockType }],
      },
      context,
    })

  it("are those that the page's design draws", async () => {
    await payload.delete({ collection: "pages", where: { slug: { equals: "about" } }, context })
    await expect(withBlock("about", "archive")).rejects.toThrow(/invalid: Content > Layout/)
    await expect(withBlock("about", "cta")).resolves.toBeDefined()
    await expect(withBlock("a-page-of-the-template", "archive")).resolves.toBeDefined()
  })
})
