import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react"
import type { ComponentType } from "react"

import type { STORE_BLOCKS } from "@/blocks/storeBlocks"
import { Prose, textOf } from "@/components/editorial/prose"
import { WrittenLink } from "@/components/editorial/written-link"
import { WrittenWords } from "@/components/editorial/written-words"
import { PagePhotograph } from "@/components/information/page-photograph"
import { HOME_CRUMB } from "@/components/layout/navigation"
import { PageBreadcrumb } from "@/components/layout/page-breadcrumb"
import { buttonVariants } from "@/components/ui/button-variants"
import { Notice, type NoticeKind } from "@/components/ui/notice"
import { WholeWords } from "@/components/ui/whole-words"
import { pageContainer, pageFrame, phoneInset6, phoneInset8 } from "@/lib/layout"
import { addressOfLink } from "@/lib/link-address"
import type {
  BannerBlock,
  CallToActionBlock,
  ContentBlock,
  MediaBlock,
  Page,
} from "@/payload-types"

// A page that the store owner writes in the admin panel, in the store's design: its trail, its opening,
// then its blocks in their order, the space of a section apart.

type WrittenLinkField = NonNullable<ContentBlock["columns"]>[number]["link"]
/** The page's one haldi button (DESIGN.md, The One Haldi Rule), which each part of the page has to know. */
type WithAction = Readonly<{ action: WrittenLinkField }>

/** The links that a block draws as buttons. */
function linksIn(block: Page["layout"][number]): WrittenLinkField[] {
  if (block.blockType === "cta") return (block.links ?? []).map(({ link }) => link)
  if (block.blockType !== "content") return []
  return (block.columns ?? []).map(({ enableLink, link }) => (enableLink ? link : undefined))
}

/** The first link that a page draws and that isn't asked to be an outline one. */
const actionOf = ({ hero, layout }: Page): WrittenLinkField =>
  [...(hero.links ?? []).map(({ link }) => link), ...layout.flatMap(linksIn)].find(
    (link) => link && link.appearance !== "outline" && addressOfLink(link)
  )

/** A link of the page's own, drawn as a button: the one action, or an outline one. */
function ButtonLink({ link, action }: WithAction & { link: WrittenLinkField }) {
  const address = link && addressOfLink(link)
  if (!address) return null
  const variant = link === action ? "primary" : "outline"
  return (
    <WrittenLink
      address={address}
      newTab={link.newTab}
      className={`${buttonVariants({ variant, size: "lg" })} ${phoneInset8} max-w-full`}
    >
      {/* The button is a row of boxes, and its label is one of them. */}
      <span>
        <WrittenWords text={link.label} />
      </span>
    </WrittenLink>
  )
}

function Buttons({ links, action }: WithAction & { links: Page["hero"]["links"] }) {
  if (!links?.length) return null
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {links.map(({ id, link }) => (
        <ButtonLink key={id} link={link} action={action} />
      ))}
    </div>
  )
}

/** Whether the words hold the page's h1. */
const holdsTitle = (words: Page["hero"]["richText"]) =>
  words?.root.children.some((node) => node.type === "heading" && node.tag === "h1" && textOf(node))

/** The page's title in Display and its first words, over its photograph, or beside it from 1,024 px. */
function Opening({ title, hero, action }: WithAction & Pick<Page, "title" | "hero">) {
  const { type, richText, links, media } = hero
  const photograph = (type === "highImpact" || type === "mediumImpact") && media
  return (
    <div className="mt-4 lg:mt-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-6">
      <div className={photograph ? "lg:col-span-6" : "lg:col-span-8"}>
        {!holdsTitle(richText) && (
          <div className="@container">
            <h1 className="text-display">
              <WholeWords>{title}</WholeWords>
            </h1>
          </div>
        )}
        <Prose words={richText} as="opening" />
        <Buttons links={links} action={action} />
      </div>
      {photograph && (
        <div className="mt-8 lg:col-span-6 lg:mt-0">
          <PagePhotograph
            media={photograph}
            isFirst
            sizes="(min-width: 90rem) 644px, (min-width: 64rem) 46vw, 92vw"
          />
        </div>
      )}
    </div>
  )
}

const WIDTHS = {
  oneThird: "lg:col-span-4",
  half: "lg:col-span-6",
  twoThirds: "lg:col-span-8",
  full: "lg:col-span-12",
} as const

/** Columns of words, side by side from 1,024 px and one under another below it. */
function Content({ columns, action }: ContentBlock & WithAction) {
  return (
    <div className="grid gap-y-8 lg:grid-cols-12 lg:gap-x-6">
      {columns?.map(({ id, size, richText, enableLink, link }) => (
        <div key={id} className={WIDTHS[size ?? "oneThird"]}>
          <Prose words={richText} />
          {enableLink && (
            <div className="mt-4">
              <ButtonLink link={link} action={action} />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

/** A khadi panel with a few words and what to press. */
function CallToAction({ richText, links, action }: CallToActionBlock & WithAction) {
  return (
    <div
      className={`rounded-lg border border-transparent bg-khadi bg-clip-padding p-6 md:p-8 ${phoneInset6}`}
    >
      <Prose words={richText} />
      <Buttons links={links} action={action} />
    </div>
  )
}

const NOTICES = {
  info: { kind: "info", icon: InfoIcon },
  warning: { kind: "warning", icon: TriangleAlertIcon },
  error: { kind: "danger", icon: CircleAlertIcon },
  success: { kind: "success", icon: CircleCheckIcon },
} as const satisfies Record<BannerBlock["style"], { kind: NoticeKind; icon: typeof InfoIcon }>

/** A notice that stands in the page as it opens, so it is read in its place and never announced. */
function Banner({ style, content }: BannerBlock) {
  const { kind, icon: Icon } = NOTICES[style]
  return (
    <Notice kind={kind} role="note">
      <Icon aria-hidden="true" focusable="false" />
      <Prose words={content} />
    </Notice>
  )
}

/** A photograph across the page, with its caption under it. */
function Photograph({ media }: MediaBlock) {
  const caption = typeof media === "object" && textOf(media.caption?.root)
  return (
    <figure>
      <PagePhotograph media={media} sizes="(min-width: 90rem) 1312px, 92vw" />
      {caption && (
        <figcaption className="mt-2 text-small text-dust">
          <WrittenWords text={caption} />
        </figcaption>
      )}
    </figure>
  )
}

type Block = Page["layout"][number]
type StoreBlock = Extract<Block, { blockType: (typeof STORE_BLOCKS)[number] }>

/** How the page draws each block that storeBlocks.ts names. */
const BLOCKS: {
  [Type in StoreBlock["blockType"]]: ComponentType<
    Extract<StoreBlock, { blockType: Type }> & WithAction
  >
} = { content: Content, cta: CallToAction, banner: Banner, mediaBlock: Photograph }

const isDrawn = (block: Block): block is StoreBlock => block.blockType in BLOCKS

/** A page from the admin panel, by its document. */
export function WrittenPage({ page }: { page: Page }) {
  const action = actionOf(page)
  return (
    <div className={`${pageContainer} ${pageFrame}`}>
      <PageBreadcrumb trail={[HOME_CRUMB]} page={{ name: page.title, path: `/${page.slug}` }} />
      <Opening title={page.title} hero={page.hero} action={action} />
      {page.layout.filter(isDrawn).map((block) => {
        // Each part takes its own block's fields, and TypeScript can't tie the two.
        const Part = BLOCKS[block.blockType] as ComponentType<StoreBlock & WithAction>
        return (
          <div key={block.id} className="mt-12 lg:mt-16">
            <Part {...block} action={action} />
          </div>
        )
      })}
    </div>
  )
}
