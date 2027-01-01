import type { Locator } from "@playwright/test"

import { expect, test, type Page } from "../fixtures"
import { enlargeText, openAbout } from "./checks"

// About as the drawings AboutLaptop and AboutPhone have it, with their words (tests/stack/seed.ts). The
// numbers are the drawings' own. How it holds fewer and more things is a case of admin.e2e.spec.ts, which
// writes a draft of the page.
const main = (page: Page) => page.getByRole("main")
const box = async (part: Locator) => {
  const { x, y, width, height } = (await part.boundingBox())!
  return { x, y, width, height, right: x + width, bottom: y + height }
}
/** The parts of the page: the band of cloth and the neem one, and the photographs of the opening. */
const partsOf = (page: Page) => {
  const band = main(page).locator("section").filter({ hasText: "Who runs the stall" })
  const statements = main(page).locator("section").filter({ hasText: "How the stall works" })
  return {
    band,
    panel: statements.locator(":scope > div"),
    prints: main(page).getByRole("img").locator(".."),
    title: main(page).getByRole("heading", { level: 1 }),
    footer: page.getByRole("contentinfo"),
  }
}
const lefts = async (all: Locator) =>
  Promise.all((await all.all()).map(async (each) => (await box(each)).x))

const DRAWN = {
  AboutLaptop: {
    size: { width: 1440, height: 900 },
    title: { x: 64, size: "56px" },
    greeting: "22px",
    // Each print's left and top, the top from the field's.
    prints: [
      [697, 0],
      [697, 284.56],
      [930.14, 61.7],
      [930.14, 346.28],
      [1163.28, 0],
      [1163.28, 284.56],
    ],
    printWidth: 205.7,
    band: { above: 80, height: 335, heading: 64, words: 509.33, width: 736 },
    panel: { above: 72, x: 64, width: 1312, height: 265, statements: [422.5, 737.33, 1052.16] },
  },
  AboutPhone: {
    size: { width: 390, height: 844 },
    title: { x: 20, size: "36px" },
    greeting: "20px",
    prints: [
      [25, 0],
      [25, 219.62],
      [25, 439.25],
      [204.5, 42.79],
      [204.5, 262.42],
      [204.5, 482.04],
    ],
    printWidth: 160.48,
    band: { above: 56, height: 412.5, heading: 20, words: 20, width: 350 },
    panel: { above: 48, x: 20, width: 350, height: 661.81, statements: [53, 53, 53] },
  },
} as const

async function expectDrawn(page: Page, drawn: (typeof DRAWN)[keyof typeof DRAWN]) {
  await page.setViewportSize(drawn.size)
  await openAbout(page)
  await page.evaluate(() => document.fonts.ready)
  const { band, panel, prints, title } = partsOf(page)

  await expect(main(page).getByText("Namaskar!")).toHaveCSS("font-size", drawn.greeting)
  await expect(main(page).getByText("Namaskar!")).toHaveCSS("font-family", /^chalk, /)
  await expect(title).toHaveCSS("font-size", drawn.title.size)
  expect((await box(title)).x).toBe(drawn.title.x)

  await expect(prints).toHaveCount(6)
  const places = await Promise.all((await prints.all()).map(box))
  const top = Math.min(...places.map(({ y }) => y))
  for (const [at, { x, y, width, height }] of places.entries()) {
    const [left, down] = drawn.prints[at]!
    for (const [found, value] of [
      [x, left],
      [y - top, down],
      [width, drawn.printWidth],
      [height, drawn.printWidth * 1.25],
    ] as const) {
      expect(Math.abs(found - value), `print ${at}: ${found}, not ${value}`).toBeLessThan(0.5)
    }
  }

  const cloth = await box(band)
  const last = Math.max(...places.map(({ bottom }) => bottom))
  expect(cloth.y - last).toBeCloseTo(drawn.band.above, 0)
  expect([cloth.x, cloth.width]).toEqual([0, drawn.size.width])
  expect(cloth.height).toBeCloseTo(drawn.band.height, 0)
  await expect(band).toHaveCSS("background-color", "rgb(249, 242, 229)")
  expect((await box(band.getByRole("heading"))).x).toBe(drawn.band.heading)
  const words = await box(band.getByRole("paragraph").first())
  expect(words.x).toBeCloseTo(drawn.band.words, 1)
  expect(words.width).toBeCloseTo(drawn.band.width, 0)

  const neem = await box(panel)
  expect(neem.y - cloth.bottom).toBeCloseTo(drawn.panel.above, 0)
  expect([neem.x, neem.width]).toEqual([drawn.panel.x, drawn.panel.width])
  expect(neem.height).toBeCloseTo(drawn.panel.height, 0)
  const statements = await lefts(panel.getByRole("listitem"))
  expect(statements).toHaveLength(3)
  for (const [at, x] of statements.entries()) {
    expect(x).toBeCloseTo(drawn.panel.statements[at]!, 1)
  }
}

test("stands on a laptop as AboutLaptop draws it", async ({ page, isMobile }) => {
  test.skip(isMobile, "a phone has a drawing of its own")
  await expectDrawn(page, DRAWN.AboutLaptop)
})

test("stands on a phone as AboutPhone draws it", async ({ page, isMobile }) => {
  test.skip(!isMobile, "a laptop has a drawing of its own")
  await expectDrawn(page, DRAWN.AboutPhone)
})

// The page ends as far over the footer as it is drawn, whatever its last part is.
test("ends 72 px over the footer, and 48 px below 1,024 px", async ({ page, isMobile }) => {
  await openAbout(page)
  const last = await box(main(page).getByRole("note"))
  expect((await box(partsOf(page).footer)).y - last.bottom).toBeCloseTo(isMobile ? 48 : 72, 0)
})

// FRM-62. A print's border stands outside its photograph: 5 px, and 7 px from 768 px.
test("has one pair of edges from the photographs to the statements, below 1,024 px", async ({
  page,
  isMobile,
}) => {
  for (const width of isMobile ? [640, 740] : [768, 834, 1023]) {
    await page.setViewportSize({ width, height: 900 })
    await openAbout(page)
    const { prints, panel } = partsOf(page)
    const places = await Promise.all((await prints.all()).map(box))
    const border = width < 768 ? 5 : 7
    const { x, right } = await box(panel)
    expect(Math.min(...places.map((each) => each.x)) - border, `${width} px`).toBeCloseTo(x, 0)
    expect(Math.max(...places.map((each) => each.right)) + border, `${width} px`).toBeCloseTo(
      right,
      0
    )
  }
})

const SIZES = [
  [360, 740],
  [390, 844],
  [640, 900],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
] as const
for (const percent of [100, 200]) {
  test(`keeps the words, each print with its border and the screen's edge apart at ${percent}%`, async ({
    page,
    isMobile,
  }) => {
    for (const [width, height] of SIZES) {
      if (isMobile !== (width <= 640 || height < 400)) continue
      const at = `${width} x ${height} px`
      await page.setViewportSize({ width, height })
      await openAbout(page)
      if (percent > 100) await enlargeText(page, percent)
      const { prints, title } = partsOf(page)
      const border = width < 768 ? 5 : 7
      const framed = (await Promise.all((await prints.all()).map(box))).map((each) => ({
        x: each.x - border,
        y: each.y - border,
        right: each.right + border,
        bottom: each.bottom + border,
      }))
      const words = await box(title.locator("xpath=ancestor::div[.//a and .//h1][1]"))
      const all = [words, ...framed]
      for (const [one, first] of all.entries()) {
        expect(first.x, at).toBeGreaterThanOrEqual(0)
        expect(first.right, at).toBeLessThanOrEqual(width)
        for (const second of all.slice(one + 1)) {
          const isApart =
            first.right <= second.x ||
            second.right <= first.x ||
            first.bottom <= second.y ||
            second.bottom <= first.y
          expect(isApart, `${at}: ${JSON.stringify([first, second])}`).toBe(true)
        }
      }
    }
  })
}

// FRM-57: forced colours take the cloth, the neem and each shadow away.
test("keeps an edge round the band and round the statements in forced colours", async ({
  page,
}) => {
  await openAbout(page)
  await page.emulateMedia({ forcedColors: "active" })
  const { band, panel } = partsOf(page)
  for (const [part, sides] of [
    [band, ["Top", "Bottom"]],
    [panel, ["Top", "Right", "Bottom", "Left"]],
  ] as const) {
    const edges = await part.evaluate((each, names) => {
      const style = getComputedStyle(each)
      return names.map((name) => {
        const [width, look, colour] = (["Width", "Style", "Color"] as const).map(
          (what) => style[`border${name as "Top"}${what}`]
        )
        return parseFloat(width!) > 0 && look === "solid" && !/^rgba\(.*, 0\)$/.test(colour!)
      })
    }, sides)
    expect(edges).toEqual(sides.map(() => true))
  }
})

test("a photograph that doesn't load shows its words in its place", async ({ page }) => {
  await page.route("**/_next/image?*", (route) => route.abort("connectionreset"))
  await openAbout(page)
  const print = page.getByRole("main").getByRole("img", { name: "A necklace of red beads" })
  await expect
    .poll(() => print.evaluate((each: HTMLImageElement) => each.complete && !each.naturalWidth))
    .toBe(true)
  await expect(print).toHaveCSS("color", "rgb(34, 28, 22)")
})
