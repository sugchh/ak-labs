import type { ComponentProps } from "react"
import type { UrlObject } from "node:url"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { STORE_BLOCKS } from "@/blocks/storeBlocks"
import type { Media, Page } from "@/payload-types"

import { WrittenPage } from "./written-page"

// A page that the store owner writes in the admin panel, in the store's design. The browser tests read
// one whole; here is what each part of it becomes, whatever the owner puts in.
vi.mock("next/link", () => ({
  default: ({
    href,
    prefetch: _,
    children,
    ...rest
  }: Omit<ComponentProps<"a">, "href"> & { href: UrlObject | string; prefetch?: boolean }) => (
    <a href={typeof href === "string" ? href : (href.pathname ?? "")} {...rest}>
      {children}
    </a>
  ),
}))

type Part = Record<string, unknown>
const say = (text: string, format = 0): Part => ({ type: "text", text, format, version: 1 })
const part = (type: string, children: Part[], more: Part = {}): Part => ({
  type,
  children,
  version: 1,
  ...more,
})
const words = (...children: Part[]) =>
  ({ root: part("root", children) }) as unknown as Page["hero"]["richText"]
const line = (...children: Part[]) => part("paragraph", children)
const heading = (tag: string, text: string) => part("heading", [say(text)], { tag })
const link = (fields: Part) => part("link", [say("a link")], { fields })

const PHOTOGRAPH = {
  id: 1,
  alt: "A loom",
  url: "/api/media/file/loom.webp",
  width: 1200,
  height: 900,
  caption: words(line(say("The loom at Birbhum"))),
} as unknown as Media

const BLOCKS: Record<(typeof STORE_BLOCKS)[number], [block: Part, shows: RegExp]> = {
  content: [
    { columns: [{ size: "half", richText: words(line(say("Bought at the loom"))) }] },
    /<p[^>]*>Bought at the loom<\/p>/,
  ],
  cta: [
    { richText: words(heading("h2", "Ask us")), links: [] },
    /bg-khadi[^>]*>.*<h2[^>]*>.*Ask us/,
  ],
  banner: [
    { style: "warning", content: words(line(say("Closed on Friday"))) },
    /role="note"[^>]*>.*Closed on Friday/,
  ],
  mediaBlock: [
    { media: PHOTOGRAPH },
    /<img[^>]*alt="A loom".*<figcaption[^>]*>The loom at Birbhum</,
  ],
}

const draw = (page: Part) =>
  renderToStaticMarkup(
    <WrittenPage
      page={
        {
          id: 1,
          title: "About",
          slug: "about",
          hero: { type: "none" },
          layout: [],
          ...page,
        } as never
      }
    />
  )
const body = (...children: Part[]) =>
  draw({ layout: [{ id: "1", blockType: "content", columns: [{ richText: words(...children) }] }] })

describe("a written page", () => {
  it.each(STORE_BLOCKS)("draws its block %s", (blockType) => {
    const [block, shows] = BLOCKS[blockType]
    expect(draw({ layout: [{ id: "1", blockType, ...block }] })).toMatch(shows)
  })

  it("leaves out a block that the store's design doesn't draw yet, and its room", () => {
    expect(draw({ layout: [{ id: "1", blockType: "carousel" }] })).toBe(draw({}))
  })

  it("has one h1: its opening's, or its title when the opening has none", () => {
    const titles = (markup: string) =>
      [...markup.matchAll(/<h1[^>]*>(.*?)<\/h1>/g)].map(([, title]) =>
        title!.replace(/<[^>]*>/g, "")
      )
    const hero = (...children: Part[]) => ({ type: "lowImpact", richText: words(...children) })
    expect(titles(draw({ hero: hero(heading("h1", "About the store")) }))).toEqual([
      "About the store",
    ])
    expect(titles(draw({ hero: hero(line(say("A stall"))) }))).toEqual(["About"])
    expect(titles(draw({}))).toEqual(["About"])
    // An h1 further down the page is an h2 there.
    expect(titles(body(heading("h1", "Another")))).toEqual(["About"])
  })

  it("draws its words in the store's looks, and drops an empty line", () => {
    const markup = body(
      line(say("bold", 1), say("leaning", 2), say("crossed", 4)),
      line(),
      part("list", [part("listitem", [say("Silk")])], { tag: "ol", listType: "number" })
    )
    expect(markup).toContain('<strong class="font-bold">bold</strong>')
    expect(markup).toContain('<em class="font-bold not-italic">leaning</em>')
    expect(markup).toContain("<s>crossed</s>")
    expect(markup.match(/<p\b/g)).toHaveLength(1)
    expect(markup).toMatch(/<ol class="[^"]*list-decimal[^"]*"><li[^>]*>Silk<\/li><\/ol>/)
  })

  it("reads the words on two lines of a heading as two, so neither is set smaller", () => {
    const broken = part("heading", [say("Hand"), { type: "linebreak", version: 1 }, say("made")], {
      tag: "h2",
    })
    const longest = (markup: string) => /--longest:([\d.]+)/.exec(markup.split("<h2")[1]!)?.[1]
    expect(longest(body(broken))).toBe(longest(body(heading("h2", "made"))))
  })

  // FRM-30: a page drops an address that isn't one a page may lead to. FRM-41: a link is bold.
  it("draws a link in its words bold, and its words alone when it leads nowhere", () => {
    expect(body(line(link({ linkType: "custom", url: "/shop" })))).toMatch(
      /<a href="\/shop" class="[^"]*font-bold[^"]*">a link<\/a>/
    )
    expect(body(line(link({ linkType: "custom", url: "javascript:alert(1)" })))).toMatch(
      /<p[^>]*>a link<\/p>/
    )
  })

  // FRM-38
  it("never breaks a phone number on a button or under a photograph", () => {
    const whole = '<span class="whitespace-nowrap">+91 98765 43210</span>'
    const call = { type: "custom", label: "Call +91 98765 43210", url: "tel:+919876543210" }
    const hero = { type: "lowImpact", links: [{ id: "1", link: call }] }
    // In a box of its own, since the button is a row of boxes.
    expect(draw({ hero })).toContain(`><span>Call ${whole}</span></a>`)
    const caption = words(line(say("Ask on +91 98765 43210")))
    const media = { ...PHOTOGRAPH, caption }
    expect(draw({ layout: [{ id: "1", blockType: "mediaBlock", media }] })).toContain(
      `>Ask on ${whole}</figcaption>`
    )
  })

  it("draws the opening's links as buttons, and none for a page that isn't published", () => {
    const to = (_status: string) => ({
      id: _status,
      link: {
        type: "reference",
        label: `To a ${_status} page`,
        reference: { relationTo: "pages", value: { id: 1, slug: "care", _status } },
      },
    })
    const markup = draw({ hero: { type: "lowImpact", links: [to("published"), to("draft")] } })
    expect(markup).toMatch(
      /<a href="\/care" class="[^"]*bg-haldi[^"]*"><span>To a published page<\/span><\/a>/
    )
    expect(markup).not.toContain("draft")
  })

  // DESIGN.md, The One Haldi Rule. The admin panel gives each link the look "default".
  it("draws the page's first link as its one haldi button, and every other in outline", () => {
    const to = (label: string, more: Part = {}) => ({
      id: label,
      link: { type: "custom", label, url: "/shop", appearance: "default", ...more },
    })
    const content = {
      id: "1",
      blockType: "content",
      columns: [
        { ...to("hidden"), enableLink: false },
        { ...to("in a column"), enableLink: true },
      ],
    }
    const cta = { id: "2", blockType: "cta", links: [to("in a panel")] }
    /** Each button of a page by its label: the one action, or an outline one. */
    const looks = (page: Part) =>
      [...draw(page).matchAll(/<a href="\/shop" class="([^"]*)"><span>(.*?)<\/span>/g)].map(
        ([, classes, label]) => [label, classes!.includes("bg-haldi ") ? "haldi" : "outline"]
      )

    const links = [to("asks for outline", { appearance: "outline" }), to("first"), to("second")]
    expect(looks({ hero: { type: "lowImpact", links }, layout: [content, cta] })).toEqual([
      ["asks for outline", "outline"],
      ["first", "haldi"],
      ["second", "outline"],
      ["in a column", "outline"],
      ["in a panel", "outline"],
    ])
    expect(looks({ layout: [content, cta] })).toEqual([
      ["in a column", "haldi"],
      ["in a panel", "outline"],
    ])
    // One that leads nowhere isn't drawn, so it takes no other's place.
    const nowhere = to("nowhere", { url: "javascript:alert(1)" })
    expect(looks({ hero: { type: "lowImpact", links: [nowhere] }, layout: [cta] })).toEqual([
      ["in a panel", "haldi"],
    ])
  })

  it("holds a table that is wider than its column in a box of its own that the keyboard can scroll", () => {
    const cell = (text: string, headerState: number) =>
      part("tablecell", [line(say(text))], { headerState })
    const markup = body(part("table", [part("tablerow", [cell("Size", 1), cell("6 yards", 0)])]))
    expect(markup).toMatch(
      /<div role="region" aria-label="Table" tabindex="0" class="[^"]*overflow-x-auto/
    )
    expect(markup).toMatch(/<tr><th[^>]*>.*Size.*<\/th><td[^>]*>.*6 yards.*<\/td><\/tr>/)
  })
})
