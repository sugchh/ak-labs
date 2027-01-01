import type { ComponentProps } from "react"
import type { UrlObject } from "node:url"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { STORE_BLOCKS } from "@/blocks/storeBlocks"
import type { Media, Page } from "@/payload-types"

import {
  heading,
  line,
  linkWith,
  part,
  richText,
  say,
  type Part,
} from "../../../tests/stack/rich-text"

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

/** What a page or a block of one holds. */
type Fields = Record<string, unknown>
const words = (...children: Part[]) => richText(...children) as Page["hero"]["richText"]
const link = (fields: object) => linkWith("a link", fields)

const PHOTOGRAPH = {
  id: 1,
  alt: "A loom",
  url: "/api/media/file/loom.webp",
  width: 1200,
  height: 900,
  caption: words(line(say("The loom at Birbhum"))),
} as unknown as Media

const BLOCKS: Record<(typeof STORE_BLOCKS)[number], [block: Fields, shows: RegExp]> = {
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
    /<img[^>]*alt="A loom".*<figcaption[^>]*>.*The loom at Birbhum</,
  ],
  band: [
    { heading: "Who runs the stall", richText: words(line(say("A project of Nanritam."))) },
    /<h2[^>]*>.*Who runs the stall.*<\/h2>.*<p[^>]*>A project of Nanritam\.<\/p>/,
  ],
  statements: [
    {
      heading: "How the stall works",
      statements: [{ id: "1", icon: "camera", title: "Photographed as it is", text: "By us." }],
    },
    /<h2[^>]*>.*How the stall works.*<svg[^>]*lucide-camera.*<h3[^>]*>.*Photographed as it is.*<p[^>]*>By us\.</,
  ],
}

const draw = (page: Fields) =>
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

  it("leaves out a band and a row of statements that hold nothing yet, and their room", () => {
    const row = { id: "1", icon: "hand", title: "Bought from the makers", text: "" }
    for (const empty of [
      { blockType: "band", heading: "", richText: words(line()) },
      { blockType: "band", heading: null, richText: null },
      { blockType: "statements", heading: "How the stall works", statements: [] },
      { blockType: "statements", heading: "How the stall works", statements: null },
      { blockType: "statements", heading: "", statements: [{ ...row, title: null }] },
    ]) {
      expect(draw({ layout: [{ id: "1", ...empty }] }), JSON.stringify(empty)).toBe(draw({}))
    }
    // A statement may be its title alone.
    const titleAlone = draw({ layout: [{ id: "1", blockType: "statements", statements: [row] }] })
    expect(titleAlone).toMatch(/<h3[^>]*>.*Bought from the makers.*<\/h3><\/li>/)
    expect(titleAlone).not.toContain("<h2")
  })

  // A new block in the admin panel, a photograph that was deleted, and a file that is no picture.
  it.each([
    ["none yet", null],
    ["one that is gone", 7],
    [
      "a film",
      { id: 2, alt: "A film", url: "/api/media/file/film.mp4", caption: PHOTOGRAPH.caption },
    ],
  ])("leaves out a photograph's block with %s, its caption and its room", (_, media) => {
    expect(draw({ layout: [{ id: "1", blockType: "mediaBlock", media }] })).toBe(draw({}))
  })

  it.each([1, 3, 9])("holds a row of %i statements", (count) => {
    const statements = Array.from({ length: count }, (_, at) => ({
      id: String(at),
      icon: "box",
      title: `Statement ${at}`,
      text: "Wrapped in paper.",
    }))
    const markup = draw({
      layout: [{ id: "1", blockType: "statements", heading: "H", statements }],
    })
    expect([...markup.matchAll(/<h3[^>]*>.*?(Statement \d)/g)].map(([, title]) => title)).toEqual(
      statements.map(({ title }) => title)
    )
    expect(markup.match(/lucide-package/g)).toHaveLength(count)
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

  // The editor saves each item's number, and a list inside an item has an item of its own, which is no step.
  it("counts a numbered list as the editor does, past a list inside it and from where it starts", () => {
    const item = (value: number, ...children: Part[]) => part("listitem", children, { value })
    const numbered = (start: number, ...items: Part[]) =>
      part("list", items, { tag: "ol", listType: "number", start })
    const numbers = (markup: string) =>
      // The page's trail is a list too.
      [...markup.split("</h1>")[1]!.matchAll(/<li(?: value="(\d+)")?[^>]*>(\w+)/g)].map(
        ([, at, words]) => [words, at]
      )
    const inner = part("list", [item(1, say("Saree"))], { tag: "ul", listType: "bullet", start: 1 })
    expect(
      numbers(body(numbered(1, item(1, say("Pick")), item(2, inner), item(2, say("Pay")))))
    ).toEqual([
      ["Pick", "1"],
      ["Saree", undefined],
      ["Pay", "2"],
    ])
    expect(numbers(body(numbered(3, item(3, say("Wrap")), item(4, say("Send")))))).toEqual([
      ["Wrap", "3"],
      ["Send", "4"],
    ])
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

  // FRM-60
  it("reads the owner's straight quotes as curly ones, in the trail, a heading, a statement and a photograph", () => {
    const row = { id: "1", icon: "hand", title: "The makers' own", text: 'We call it "fair"' }
    const markup = draw({
      title: "What's fair",
      hero: { type: "photographs", photographs: [{ ...PHOTOGRAPH, alt: "Asha's loom" }] },
      layout: [
        { id: "1", blockType: "statements", heading: "How we're paid", statements: [row] },
        {
          id: "2",
          blockType: "band",
          heading: "Who's here",
          richText: words(line(say("It's us"))),
        },
      ],
    })
    // What a search engine reads of the trail keeps the quotes of its own language.
    const shown = markup.replace(/<script.*?<\/script>/g, "")
    expect(shown).not.toMatch(/&#x27;|(?<!\w=)&quot;/)
    for (const read of ["What’s fair", "Asha’s loom", "How we’re paid", "The makers’ own"]) {
      expect(shown).toContain(read)
    }
    expect(shown).toContain("We call it “fair”")
  })

  // FRM-60: which way a mark turns rests on the words beside it, which bold or a link may hold.
  it.each([
    ["bold", [say('"'), say("dokra", 1), say('", she said')], "“dokra”, she said"],
    ["the end of a bold word", [say("Asha", 1), say("'s sister")], "Asha’s sister"],
    [
      "a link",
      [say('The "'), linkWith("Care notes", { url: "/care" }), say('" say')],
      "The “Care notes” say",
    ],
    [
      "a mark inside a link",
      [say("See "), linkWith("'Care notes'", { url: "/care" })],
      "See ‘Care notes’",
    ],
    ["code", [say("Type "), say(`it's "x"`, 16), say(`, isn't it`)], `Type it's "x", isn’t it`],
    [
      "an address in two parts",
      [say("asha.o'"), say("brien@example.com", 1)],
      "asha.o'brien@example.com",
    ],
  ])("turns the quotation marks of a whole paragraph, across %s", (_, parts, read) => {
    for (const markup of [
      body(line(...parts)),
      body(part("list", [part("listitem", parts)], { tag: "ul", listType: "bullet" })),
      body(part("heading", parts, { tag: "h2" })),
    ]) {
      const shown = markup.slice(markup.indexOf("</h1>")).replace(/<[^>]*>/g, "")
      expect(shown.replaceAll("&#x27;", "'").replaceAll("&quot;", '"')).toBe(read)
    }
  })

  it("turns the marks of each paragraph and each item of a list by its own words alone", () => {
    const inner = part("list", [part("listitem", [say('"Two"')])], {
      tag: "ul",
      listType: "bullet",
    })
    const markup = body(
      line(say('"One')),
      part("list", [part("listitem", [say('5"')]), part("listitem", [inner])], { tag: "ul" })
    )
    expect(markup).toContain("“One</p>")
    expect(markup).toContain("5&quot;</li>")
    expect(markup).toContain("“Two”</li>")
  })

  // FRM-17
  it("keeps a count whole in the greeting, the title and every heading", () => {
    const say2 = (what: string) => `${what} in 2 days`
    const row = { id: "1", icon: "truck", title: say2("Sent") }
    const markup = draw({
      title: say2("Made"),
      hero: { type: "photographs", greeting: say2("Hello") },
      layout: [
        { id: "1", blockType: "statements", heading: say2("Packed"), statements: [row] },
        { id: "2", blockType: "band", heading: say2("Bought"), richText: null },
      ],
    })
    const whole = [...markup.matchAll(/(\w+) in <span class="inline-block[^>]*>2 days<\/span>/g)]
    expect(whole.map(([, what]) => what)).toEqual(["Hello", "Made", "Packed", "Sent", "Bought"])
  })

  // FRM-17: bold may hold a part of a count, in running words and inside a link.
  it.each([
    ["a bold number", [say("We hold "), say("24", 1), say(" pieces here")], "24 pieces"],
    ["a bold word", [say("Sent in 5–7 "), say("days", 1)], "5–7 days"],
    ["a bold day", [say("On "), say("15", 1), say(" September 2026.")], "15 September 2026"],
    [
      "two in a row",
      [say("From "), say("3", 1), say(" pieces to "), say("9", 1), say(" pieces")],
      "3 pieces, 9 pieces",
    ],
    [
      "words that end one and begin the next",
      [say("3", 1), say(" pieces, 9"), say(" pieces", 1), say(" more")],
      "3 pieces, 9 pieces",
    ],
  ])("keeps a count whole across %s", (_, parts, whole) => {
    const inLink = { ...link({ url: "/shop" }), children: parts }
    for (const markup of [body(line(...parts)), body(line(say("See "), inLink))]) {
      const typed = parts.map((each) => each["text"]).join("")
      const shown = markup.slice(markup.indexOf("</h1>"))
      expect(shown.replace(/<[^>]*>/g, "")).toContain(typed)
      const boxes = [...shown.matchAll(/<span class="inline-block[^>]*>(.*?)<\/span>/g)]
      expect(boxes.map(([, held]) => held!.replace(/<[^>]*>/g, "")).join(", ")).toBe(whole)
    }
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
      `>Ask on ${whole}<`
    )
  })

  it("draws a photograph's caption with its paragraphs, its links and its bold words", () => {
    const caption = words(
      line(say("The loom at "), say("Birbhum", 1)),
      line(say("See "), link({ linkType: "custom", url: "/shop" }))
    )
    const markup = draw({
      layout: [{ id: "1", blockType: "mediaBlock", media: { ...PHOTOGRAPH, caption } }],
    })
    expect(markup).toMatch(
      /<figcaption[^>]*>.*<p[^>]*>The loom at <strong[^>]*>Birbhum<\/strong><\/p><p[^>]*>See <a href="\/shop"[^>]*>a link<\/a><\/p>.*<\/figcaption>/
    )
    // One that was emptied again leaves no room under the photograph.
    const emptied = { ...PHOTOGRAPH, caption: words(line()) }
    expect(draw({ layout: [{ id: "1", blockType: "mediaBlock", media: emptied }] })).not.toContain(
      "<figcaption"
    )
  })

  // Next.js makes an image's own words see-through, which are all that a shopper has of one that is lost.
  it("lets a photograph that didn't load show its words", () => {
    const markup = draw({
      hero: { type: "photographs", photographs: [PHOTOGRAPH] },
      layout: [{ id: "1", blockType: "mediaBlock", media: PHOTOGRAPH }],
    })
    expect(markup.match(/<img/g)).toHaveLength(2)
    expect(markup).not.toMatch(/<img[^>]*style="[^"]*color:/)
  })

  // The digits at its end and the word after them look like a count.
  it.each([
    ["bold", say("+91 98765 43210", 1)],
    ["a link", linkWith("+91 98765 43210", { url: "tel:+919876543210" })],
  ])("never breaks a phone number that is %s before a word", (_, number) => {
    const markup = body(line(say("Call "), number, say(" from ten to six")))
    expect(markup).toContain('<span class="whitespace-nowrap">+91 98765 43210</span>')
  })

  it("takes an email address after a number for no count", () => {
    const halves =
      '<span class="inline-block[^>]*>asha</span><span class="inline-block[^>]*>@example.com</span>'
    const address = "asha@example.com"
    for (const parts of [[say(`Write to 24 ${address}`)], [say("Write to 24 "), say(address, 1)]])
      expect(body(line(...parts))).toMatch(new RegExp(halves))
  })

  // Nothing that the editor makes, but rich text can come from elsewhere.
  it("says each word once where a link without words stands inside a count", () => {
    const empty = { ...link({ url: "/shop" }), children: [] }
    const shown = body(line(say("We sent 24"), empty, say(" pieces in all"))).replace(
      /<[^>]*>/g,
      ""
    )
    expect(shown).toContain("We sent 24 pieces in all")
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
    const to = (label: string, more: Fields = {}) => ({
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
    const looks = (page: Fields) =>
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

  // The live preview shows a draft as it is typed, with what nobody has filled in yet.
  it("draws a draft whose title, button, heading and photograph have no words yet", () => {
    const to = (label: string | null, more: Fields = {}) => ({
      id: String(label),
      link: { type: "custom", label, url: "/shop", ...more },
    })
    const markup = draw({
      title: null,
      hero: {
        type: "photographs",
        links: [to(null), to(" "), to("See what’s new")],
        photographs: [{ ...PHOTOGRAPH, alt: null }],
      },
      layout: [
        {
          id: "1",
          blockType: "content",
          columns: [{ ...to(null), enableLink: true, richText: null }],
        },
        { id: "2", blockType: "cta", links: [to(null)] },
      ],
    })
    expect(markup).toMatch(/<img[^>]*alt=""/)
    // A button with no words isn't there, so it takes the yellow from no other.
    const buttons = [...markup.matchAll(/<a href="\/shop" class="([^"]*)"><span>(.*?)<\/span>/g)]
    expect(buttons.map(([, , label]) => label)).toEqual(["See what’s new"])
    expect(buttons[0]![1]).toContain("bg-haldi ")
  })

  // The X in either field empties it, and the live preview draws the page before another is chosen.
  it("draws a statement with no icon and a notice with no style as the first that the form offers", () => {
    const row = { id: "1", title: "Bought from the makers" }
    const statements = (icon: string | null) =>
      draw({ layout: [{ id: "1", blockType: "statements", statements: [{ ...row, icon }] }] })
    expect(statements(null)).toBe(statements("hand"))
    const notice = (style: string | null) =>
      draw({ layout: [{ id: "1", ...BLOCKS.banner[0], blockType: "banner", style }] })
    expect(notice(null)).toBe(notice("info"))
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

// The opening that AboutLaptop and AboutPhone draw.
describe("an opening of words beside photographs", () => {
  const photographs = (count: number) =>
    Array.from({ length: count }, (_, at) => ({ ...PHOTOGRAPH, id: at, alt: `Photograph ${at}` }))
  const open = (hero: Fields, title = "About the stall") =>
    draw({ title, hero: { type: "photographs", ...hero } })
  /** Where each photograph stands in the field, in per cent: a phone's place, then a laptop's. */
  const placesIn = (markup: string) =>
    [...markup.matchAll(/style="([^"]*--phone-left[^"]*)"/g)].map(([, style]) =>
      ["phone-left", "phone-top", "left", "top"].map((name) =>
        parseFloat(new RegExp(`--${name}:([\\d.]+)%`).exec(style!)![1]!)
      )
    )
  const shapeOf = (markup: string) =>
    ["phone-shape", "shape"].map((name) =>
      new RegExp(`--${name}:([\\d./ ]+)`).exec(markup)?.[1]?.split("/").map(Number)
    )

  it("says the greeting, the page's title, the words and the button, in that order", () => {
    const markup = open({
      greeting: "Namaskar!",
      richText: words(line(say("We sell pieces."))),
      links: [{ id: "1", link: { type: "custom", label: "See what’s new", url: "/shop" } }],
      photographs: photographs(1),
    })
    expect(markup).toMatch(
      /<p lang="hi-Latn"[^>]*>Namaskar!<\/p>.*<h1[^>]*>.*About the stall.*<\/h1>.*<p[^>]*>We sell pieces\.<\/p>.*<a href="\/shop"[^>]*>.*See what’s new.*<img/
    )
    // An emptied greeting leaves no line, and an h1 among the words takes the title's place.
    const without = open({ greeting: " ", richText: words(heading("h1", "Our stall")) })
    expect(without).not.toContain("hi-Latn")
    expect([...without.matchAll(/<h1/g)]).toHaveLength(1)
    expect(without).toMatch(/<h1[^>]*>.*Our stall/)
  })

  // The numbers are the drawings' own (their left and top).
  it("puts six photographs where the drawings have them, down one column and then the next", () => {
    const markup = open({ photographs: photographs(6) })
    expect([...markup.matchAll(/<img[^>]*alt="([^"]*)"/g)].map(([, alt]) => alt)).toEqual(
      photographs(6).map(({ alt }) => alt)
    )
    expect(shapeOf(markup)).toEqual([
      [286, 574.25],
      [588, 528],
    ])
    const drawn = [
      [0, 0, 0, 0],
      [0, 32.1724, 0, 47.1591],
      [0, 64.3448, 34.6939, 10.2273],
      [52.7972, 6.26905, 34.6939, 57.3864],
      [52.7972, 38.4415, 69.3878, 0],
      [52.7972, 70.6138, 69.3878, 47.1591],
    ]
    for (const [at, place] of placesIn(markup).entries()) {
      for (const [side, value] of place.entries()) {
        expect(value, `photograph ${at}`).toBeCloseTo(drawn[at]![side]!, 3)
      }
    }
  })

  it.each([
    // How many, then a phone's field and a laptop's, in the drawings' own px: no empty column or row.
    [1, [135, 168.75], [180, 225]],
    [2, [286, 204.75], [384, 279]],
    [3, [286, 353.5], [588, 279]],
    [4, [286, 389.5], [384, 528]],
    [5, [286, 538.25], [588, 528]],
  ])("closes up round %i photographs", (count, phone, laptop) => {
    const markup = open({ photographs: photographs(count) })
    expect(placesIn(markup)).toHaveLength(count)
    expect(shapeOf(markup)).toEqual([phone, laptop])
  })

  it("draws no field without a photograph, and leaves out one that is gone", () => {
    expect(open({ photographs: [] })).not.toContain("--shape")
    expect(open({ photographs: null })).not.toContain("--shape")
    const [first, second] = photographs(2)
    expect(open({ photographs: [first, 7, second] })).toBe(open({ photographs: [first, second] }))
  })

  // A phone shows no more than the two highest of each column as the page opens.
  it("fetches the first photograph at once, and lets the lowest wait", () => {
    const fetched = [...open({ photographs: photographs(6) }).matchAll(/<img[^>]*>/g)].map(
      ([img]) => [/loading="(\w+)"/.exec(img)?.[1], /fetchPriority="(\w+)"/i.exec(img)?.[1]]
    )
    const [first, eager, lazy] = [
      ["eager", "high"],
      ["eager", undefined],
      ["lazy", undefined],
    ]
    expect(fetched).toEqual([first, eager, lazy, eager, eager, lazy])
  })
})
