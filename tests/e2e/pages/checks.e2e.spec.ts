import { expect, test } from "../fixtures"
import { faultsOf, storeFaultsOf } from "./checks"

// The checks themselves, on a page made with one of each fault, and on a page made with none. A check
// that stops finding its fault would leave every page green, and so would one that never waits.
const pageOf = (body: string, head = "") =>
  `<!doctype html><html lang="en"><title>A page</title>${head}<main>${body}</main></html>`
const styled = (css: string) => `<style>${css}</style>`
const ROOMY = "padding: 1rem"

test("each check finds the fault it is there for", async ({ page }) => {
  // One rule of axe's for each of its tags that has one: WCAG 2.0 A and AA, 2.1 AA and 2.2 AA.
  await page.setContent(
    pageOf(
      `<img src="data:," />
      <p style="color: #999; background: #fff">Pale words</p>
      <input aria-label="Name" autocomplete="no-such-word" />
      <button class="small">+</button><button class="small">-</button>
      <div style="width: 200vw">wide</div>
      <button style="border: 0; background: navy; color: white; ${ROOMY}">Only a background</button>
      <button style="border: 0; background: none; box-shadow: 0 0 0 1px navy; ${ROOMY}">Only a shadow</button>
      <button class="bare" style="${ROOMY}">Only a border that goes</button>
      <button class="lost" style="${ROOMY}">No line</button>
      <details><summary class="lost" style="${ROOMY}">No line, open me</summary>More</details>
      <div class="lost" tabindex="0" style="${ROOMY}">No line, scroll me</div>`,
      styled(`
        .small { width: 12px; height: 12px; padding: 0; font-size: 8px; border: 1px solid }
        .bare { background: none }
        .lost { outline: none }
        .lost:focus { box-shadow: 0 0 0 3px navy }
        @media (forced-colors: active) { .bare { border: 0 } }`)
    )
  )
  const found = await faultsOf(page)
  const where = (rule: string) => found.find((fault) => fault.rule === rule)?.where ?? []
  expect(where("image-alt").join()).toContain("<img")
  expect(where("color-contrast").join()).toContain("Pale words")
  expect(where("autocomplete-valid").join()).toContain("no-such-word")
  expect(where("target-size")).toHaveLength(2)
  expect(where("sideways-scroll").join()).toContain("200vw")
  const words = (rule: string) => where(rule).map((html) => />([^<]+)<\/\w+>$/.exec(html)?.[1])
  expect(words("forced-colours-edge")).toEqual([
    "Only a background",
    "Only a shadow",
    "Only a border that goes",
  ])
  expect(words("forced-colours-focus")).toEqual([
    "No line",
    "No line, open me",
    "No line, scroll me",
  ])
  expect(found).toHaveLength(7)
})

// The template's header has faults on every page. One of the same kind in the page itself is new.
test("a fault in the header is told from the same fault in the page's main part", async ({
  page,
}) => {
  const button = `<button style="border: 0; background: navy; padding: 1rem"></button>`
  const inBoth = pageOf(`<p>Words</p>${button}`).replace(
    "<main>",
    `<header>${button}</header><main>`
  )
  await page.setContent(inBoth)
  expect((await faultsOf(page)).map(({ rule }) => rule).sort()).toEqual([
    "button-name",
    "forced-colours-edge",
    "frame: button-name",
    "frame: forced-colours-edge",
  ])
})

// axe names such a place by two addresses: the frame's, or the element's that holds the shadow, and
// then the place in it. A payment's fields stand in a frame.
test("a fault inside a frame, or a shadow root, is the page's when that stands in its main part", async ({
  page,
}) => {
  const nameless = `<button style="${ROOMY}"></button>`
  const inFrame = `<iframe title="Card" srcdoc='<!doctype html><html lang="en"><title>Card</title>${nameless}</html>'></iframe>`
  const inShadow = `<div><template shadowrootmode="open">${nameless}</template></div>`
  for (const inside of [inFrame, inShadow]) {
    const header = `<header><button style="border: 1px solid; ${ROOMY}">Menu</button></header>`
    // setContent() would leave a shadow root out, which only a page's own parser makes.
    await page.route("**/a-page", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: pageOf(inside).replace("<main>", `${header}<main>`),
      })
    )
    await page.goto("/a-page")
    expect((await faultsOf(page)).map(({ rule }) => rule)).toEqual(["button-name"])
    await page.unroute("**/a-page")
  }
})

test("a page without a fault has none", async ({ page }) => {
  // The last two have their edge, and the line around the focus, in forced colours alone.
  await page.setContent(
    pageOf(
      `<h1>Fine</h1>
      <p><a href="#fine">A plain link</a></p>
      <button style="border: 1px solid; ${ROOMY}">Press</button>
      <button class="edge" style="border: 0; background: navy; color: white; ${ROOMY}">Send</button>
      <button class="line" style="border: 1px solid; ${ROOMY}">Close</button>`,
      styled(`
        .line { outline: none }
        @media (forced-colors: active) {
          .edge { border: 1px solid !important }
          .line:focus { outline: 2px solid }
        }`)
    )
  )
  expect(await faultsOf(page)).toEqual([])
})

test("the checks wait until nothing fades in any more", async ({ page }) => {
  await page.setContent(
    pageOf(
      `<p style="animation: fade 1.5s">Words that fade in</p>`,
      styled("@keyframes fade { from { opacity: 0.1 } }")
    )
  )
  expect(await faultsOf(page)).toEqual([])
})

test("the checks wait for what stands in the page and is about to fade in", async ({ page }) => {
  await page.setContent(
    pageOf(
      `<p data-starting-style>Words that fade in</p>
      <script>
        setTimeout(() => document.querySelector("p").removeAttribute("data-starting-style"), 1000)
      </script>`,
      styled("p { transition: opacity 1s } p[data-starting-style] { opacity: 0.1 }")
    )
  )
  expect(await faultsOf(page)).toEqual([])
})

// React sends a late section in a hidden element, behind a marker, and shows it a moment after the page
// has loaded. Until then the page is its loader, where a fault of the section can't be found.
test("the checks wait for a section that streams in late", async ({ page }) => {
  await page.setContent(
    pageOf(`<div><template id="B:0"></template><p>Loading</p></div>
      <div hidden id="S:0"><img src="data:," /></div>
      <script>
        setTimeout(() => {
          const late = document.getElementById("S:0")
          document.getElementById("B:0").parentElement.replaceChildren(...late.childNodes)
          late.remove()
        }, 1000)
      </script>`)
  )
  expect((await faultsOf(page)).map(({ rule }) => rule)).toEqual(["image-alt"])
})

test("a word, a count, a date and an order number on two lines are found, and one that no line has room for isn't", async ({
  page,
}) => {
  const lines = (width: number, words: string) =>
    `<p style="width: ${width}ch; font: 1rem monospace; overflow-wrap: break-word">${words}</p>`
  await page.setContent(
    pageOf(
      [
        lines(12, "We hold 24 pieces."),
        lines(16, "Open from 1 to 5 January."),
        lines(9, "From 1 to 5 January."),
        lines(6, "Embroidered"),
        lines(10, "Order AK-1042 came."),
        lines(12, "Sent in 5–7 days."),
        lines(20, "Open on 15 September 2026."),
        lines(12, "We hold <strong>36</strong> pieces."),
        lines(14, "A box of <b><i>48</i> pieces</b>."),
      ].join("")
    )
  )
  expect(await storeFaultsOf(page)).toEqual(
    [100, 200].map((percent) => ({
      rule: `broken-word at ${percent}%`,
      where: [
        "Embroidered",
        "24 pieces",
        "1 to 5 January",
        "AK-1042",
        "5–7 days",
        "15 September 2026",
        "36 pieces",
        "48 pieces",
      ],
    }))
  )
})

test("a line that runs out of what is open over the page is found, though it would scroll there", async ({
  page,
}) => {
  const menu = (words: string) =>
    `<div role="dialog" aria-label="Menu" style="width: 320px; overflow-y: auto; background: white">
      <div style="overflow-y: auto; font: 1rem monospace">
        <a href="#here" style="display: flex; align-items: center; min-height: 48px">${words}</a>
      </div>
    </div>`
  await page.setContent(pageOf(menu("All pieces")))
  expect(await storeFaultsOf(page)).toEqual([])
  // 25 letters of a fixed width are 240 px, and twice that with the text at 200%.
  await page.setContent(pageOf(menu("Handembroideredtablecloth")))
  expect((await storeFaultsOf(page)).map(({ rule }) => rule)).toEqual(["escaped-line at 200%"])
})

// Each browser of the tests starts with the same switch, the speed budget's too (DEV-13).
test("the browser finds no other site", async ({ page }) => {
  await expect(page.goto("http://example.com/")).rejects.toThrow("ERR_NAME_NOT_RESOLVED")
})
