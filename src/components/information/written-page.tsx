import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
} from "@/components/icons/drawn"
import type { ComponentType } from "react"

import type { STORE_BLOCKS } from "@/blocks/storeBlocks"
import { Band } from "@/components/editorial/band"
import { ChalkLine } from "@/components/editorial/chalk-aside"
import { Prose, textOf } from "@/components/editorial/prose"
import { Statements } from "@/components/editorial/statements"
import { WrittenLink } from "@/components/editorial/written-link"
import { WrittenHeading, WrittenWords } from "@/components/editorial/written-words"
import { isPhotograph, PagePhotograph } from "@/components/information/page-photograph"
import { PhotographField } from "@/components/information/photograph-field"
import { HOME_CRUMB } from "@/components/layout/navigation"
import { PageBreadcrumb } from "@/components/layout/page-breadcrumb"
import { buttonVariants } from "@/components/ui/button-variants"
import { Notice, type NoticeKind } from "@/components/ui/notice"
import { curly } from "@/lib/curly"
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
// then its blocks in their order, the space of a section apart. Each part takes the page's column by
// itself, since a band crosses the screen.

type WrittenLinkField = NonNullable<ContentBlock["columns"]>[number]["link"]
/** The page's one haldi button (DESIGN.md, The One Haldi Rule), which each part of the page has to know. */
type WithAction = Readonly<{ action: WrittenLinkField }>
/** What a block's part takes beside the block: its space from what comes before it is one of its classes. */
type InPage = WithAction & Readonly<{ className: string }>

/** The links that a block draws as buttons. */
function linksIn(block: Page["layout"][number]): WrittenLinkField[] {
  if (block.blockType === "cta") return (block.links ?? []).map(({ link }) => link)
  if (block.blockType !== "content") return []
  return (block.columns ?? []).map(({ enableLink, link }) => (enableLink ? link : undefined))
}

/** Where a button leads, or null when there is none to draw: it has no words yet, as in a draft, or leads nowhere. */
const addressOfButton = (link: WrittenLinkField) =>
  link?.label?.trim() ? addressOfLink(link) : null

/** The first link that a page draws and that isn't asked to be an outline one. */
const actionOf = ({ hero, layout }: Page): WrittenLinkField =>
  [...(hero.links ?? []).map(({ link }) => link), ...layout.flatMap(linksIn)].find(
    (link) => link?.appearance !== "outline" && addressOfButton(link)
  )

/** A link of the page's own, drawn as a button: the one action, or an outline one. */
function ButtonLink({ link, action }: WithAction & { link: WrittenLinkField }) {
  const address = addressOfButton(link)
  if (!link || !address) return null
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

function Buttons({
  links,
  action,
  className = "mt-6",
}: WithAction & { links: Page["hero"]["links"]; className?: string }) {
  if (!links?.length) return null
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {links.map(({ id, link }) => (
        <ButtonLink key={id} link={link} action={action} />
      ))}
    </div>
  )
}

/** Whether the words hold the page's h1. */
const holdsTitle = (words: Page["hero"]["richText"]) =>
  words?.root.children.some(
    (node) => node.type === "heading" && node["tag"] === "h1" && textOf(node)
  )

/** The page's title in Display, unless the opening's words hold an h1 of their own. */
function Title({ title, words }: { title: string; words: Page["hero"]["richText"] }) {
  if (holdsTitle(words)) return null
  return (
    <div className="@container">
      <h1 className="text-display">
        <WrittenHeading text={title} />
      </h1>
    </div>
  )
}

type OpeningProps = WithAction & Pick<Page, "title" | "hero">

/** The page's title and its first words, over its photograph, or beside it from 1,024 px. */
function Opening({ title, hero, action }: OpeningProps) {
  const { type, richText, links, media } = hero
  const photograph = (type === "highImpact" || type === "mediumImpact") && media
  return (
    <div className="mt-4 lg:mt-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-6">
      <div className={photograph ? "lg:col-span-6" : "lg:col-span-8"}>
        <div className="space-y-3 lg:space-y-5">
          <Title title={title} words={richText} />
          <Prose words={richText} as="opening" />
        </div>
        <Buttons links={links} action={action} />
      </div>
      {photograph && (
        <div className="mt-8 lg:col-span-6 lg:mt-0">
          <PagePhotograph
            media={photograph}
            fetch="first"
            sizes="(min-width: 90rem) 644px, (min-width: 64rem) 46vw, 92vw"
          />
        </div>
      )}
    </div>
  )
}

/**
 * About's opening: a greeting, the title, the first words and a button, with up to six photographs under
 * them, or beside them from 1,024 px, level with their middle. Words that can't have 20rem beside the
 * photographs, as with the text enlarged, go over them. A print's cotton border stands outside its
 * photograph, so the field keeps room for it at its sides: 5 px, and 7 px from 768 px.
 */
function OpeningWithPhotographs({ title, hero, action }: OpeningProps) {
  const { greeting, richText, links, photographs } = hero
  return (
    <div className="mt-4 lg:mt-6 lg:flex lg:flex-wrap lg:items-center lg:justify-between lg:gap-x-16 lg:gap-y-8">
      <div className="max-w-140 lg:min-w-[min(20rem,100%)] lg:flex-1">
        {greeting?.trim() && <ChalkLine words={greeting} />}
        <div className="mt-3 space-y-3 first:mt-0 lg:mt-4 lg:space-y-5">
          <Title title={title} words={richText} />
          <Prose words={richText} as="beside" />
        </div>
        <Buttons links={links} action={action} className="mt-5 lg:mt-8" />
      </div>
      <div className="mx-1.25 mt-9 empty:hidden md:mx-1.75 lg:mt-0 lg:w-[clamp(540px,51.25%,672px)]">
        <PhotographField photographs={photographs} />
      </div>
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
function Content({ columns, action, className }: ContentBlock & InPage) {
  return (
    <div className={`${pageContainer} grid gap-y-8 lg:grid-cols-12 lg:gap-x-6 ${className}`}>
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
function CallToAction({ richText, links, action, className }: CallToActionBlock & InPage) {
  return (
    <div className={`${pageContainer} ${className}`}>
      <div className={`rounded-lg border border-transparent bg-khadi p-6 md:p-8 ${phoneInset6}`}>
        <Prose words={richText} />
        <Buttons links={links} action={action} />
      </div>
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
function Banner({ style, content, className }: BannerBlock & InPage) {
  // The live preview draws a notice whose style was just cleared.
  const { kind, icon: Icon } = NOTICES[style] ?? NOTICES.info
  return (
    <div className={`${pageContainer} ${className}`}>
      <Notice kind={kind} role="note">
        <Icon aria-hidden="true" focusable="false" />
        <Prose words={content} />
      </Notice>
    </div>
  )
}

/** A photograph across the page, with its caption under it, or nothing while there is none. */
function Photograph({ media, className }: MediaBlock & InPage) {
  if (!isPhotograph(media)) return null
  return (
    <figure className={`${pageContainer} ${className}`}>
      <PagePhotograph media={media} sizes="(min-width: 90rem) 1312px, 92vw" />
      {textOf(media.caption?.root).trim() && (
        <figcaption className="mt-2 text-dust">
          <Prose words={media.caption} as="caption" />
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
    Extract<StoreBlock, { blockType: Type }> & InPage
  >
} = {
  band: Band,
  statements: Statements,
  content: Content,
  cta: CallToAction,
  banner: Banner,
  mediaBlock: Photograph,
}

const isDrawn = (block: Block): block is StoreBlock => block.blockType in BLOCKS

/** A page from the admin panel, by its document. */
export function WrittenPage({ page }: { page: Page }) {
  const action = actionOf(page)
  const title = curly(page.title)
  const PageOpening = page.hero.type === "photographs" ? OpeningWithPhotographs : Opening
  return (
    <div className={pageFrame}>
      <div className={pageContainer}>
        <PageBreadcrumb trail={[HOME_CRUMB]} page={{ name: title, path: `/${page.slug}` }} />
        <PageOpening title={title} hero={page.hero} action={action} />
      </div>
      {page.layout.filter(isDrawn).map((block, at) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- each part takes its own block's fields, and TypeScript can't tie the two
        const Part = BLOCKS[block.blockType] as ComponentType<StoreBlock & InPage>
        // The prints of an opening throw their shadow on the first space.
        const space = at === 0 ? "mt-14 lg:mt-20" : "mt-12 lg:mt-18"
        return <Part key={block.id} {...block} action={action} className={space} />
      })}
    </div>
  )
}
