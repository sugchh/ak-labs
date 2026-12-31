import { expect, test, type Page } from "../fixtures"
import { waitForStillPage } from "./checks"
import type { Locator } from "@playwright/test"

// The header's top row leaves on the way down the page and comes back alone on the way up. The whole
// header stands at the page's top.
//
// Chrome and Edge hide the row in CSS, and Safari and Firefox with a script. Chromium runs both
// here: `asSafari` takes the CSS answer away before the page loads, so the script takes over.
const headerRow = (page: Page) => page.locator("body > header > div > div").first()

const nav = (page: Page) =>
  page.getByRole("banner").getByRole("navigation", { name: "Primary", includeHidden: true })

/** The box's top, once it has stopped moving. */
async function expectTop(box: Locator, top: number) {
  await expect.poll(async () => Math.round((await box.boundingBox())!.y)).toBe(top)
}

const height = async (box: Locator) => (await box.boundingBox())!.height

/** The page as Safari and Firefox read it: no answer in CSS to which way it scrolled. */
async function asSafari(page: Page) {
  await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS)
    CSS.supports = (...query: [string, string?]) =>
      query[0] === "container-type" && query[1] === "scroll-state"
        ? false
        : (supports as (...query: unknown[]) => boolean)(...query)
    document.addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style")
      style.textContent = "html { container-type: normal !important }"
      document.head.append(style)
    })
  })
}

async function openAbout(page: Page) {
  await page.goto("/about")
  await waitForStillPage(page)
  await page.mouse.move(200, 400)
}

for (const [browser, prepare] of [
  ["in CSS", async () => {}],
  ["with the script, as in Safari", asSafari],
] as const) {
  test(`the header's row leaves on the way down, comes back alone on the way up, and the page's top has the whole header, ${browser}`, async ({
    page,
    isMobile,
  }) => {
    await prepare(page)
    await openAbout(page)
    const row = headerRow(page)
    const main = page.getByRole("main")
    const rowHeight = await height(row)
    const top = (await row.boundingBox())!.y
    const headerEnd = (await main.boundingBox())!.y

    // The row holds the top of the screen until the whole header has scrolled by, so nothing is
    // ever left open between the announcement and the navigation.
    await page.mouse.wheel(0, top + 10)
    await expectTop(row, 0)
    await page.mouse.wheel(0, headerEnd - top - 20)
    await expectTop(main, 10)
    await expectTop(row, 0)

    // Then it leaves, and stays away all the way down.
    await page.mouse.wheel(0, 200)
    await expectTop(row, -rowHeight)
    await page.mouse.wheel(0, 600)
    await expectTop(row, -rowHeight)

    // A little way up brings the row alone. The navigation stays off the screen.
    await page.mouse.wheel(0, -40)
    await expectTop(row, 0)
    if (!isMobile) {
      const strip = (await nav(page).boundingBox())!
      expect(strip.y + strip.height).toBeLessThanOrEqual(0)
    }
    await page.mouse.wheel(0, 100)
    await expectTop(row, -rowHeight)

    // At the page's top everything is where it was, by a jump from below or scrolled there.
    await page.evaluate(() => window.scrollTo(0, 0))
    await expectTop(row, top)
    await page.mouse.wheel(0, 900)
    await expectTop(row, -rowHeight)
    await page.mouse.wheel(0, -5000)
    await expectTop(row, top)
    await expectTop(main, headerEnd)
  })

  test(`the header's row comes back for the keyboard, and stays while a control in it has the focus, ${browser}`, async ({
    page,
  }) => {
    await prepare(page)
    await openAbout(page)
    const row = headerRow(page)
    const rowHeight = await height(row)
    await page.mouse.wheel(0, 900)
    await expectTop(row, -rowHeight)
    const account = page.getByRole("banner").getByRole("link", { name: "Sign in" })
    await page.keyboard.press("Tab")
    await account.focus()
    await expectTop(row, 0)
    // Where the focus went back in by a press of the mouse, the row doesn't stay for it.
    await page.mouse.wheel(0, 200)
    await expectTop(row, 0)
    await page.keyboard.press("Tab")
    await page.mouse.wheel(0, 200)
    await expectTop(row, -rowHeight)
  })
}

// The checkout says what it is by a mark of its own (step 10), and its ways to Help and back to the bag
// never leave a shopper who is paying.
test("the checkout's row stays on the way down", async ({ page }) => {
  await openAbout(page)
  await page.getByRole("main").evaluate((main) => main.setAttribute("data-checkout", ""))
  const row = headerRow(page)
  await page.mouse.wheel(0, 700)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300)
  await expectTop(row, 0)
})

test("under reduced motion the header's row fades where it stands, and lets a press through to the page", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openAbout(page)
  const row = headerRow(page)
  await page.mouse.wheel(0, 900)
  await expect(row).toHaveCSS("opacity", "0")
  await expectTop(row, 0)
  expect(
    await page.evaluate(() => Boolean(document.elementFromPoint(200, 20)?.closest("header")))
  ).toBe(false)
  await page.mouse.wheel(0, -40)
  await expect(row).toHaveCSS("opacity", "1")
})

test("the page under the header's row takes every press, at the page's top and scrolled", async ({
  page,
}) => {
  await openAbout(page)
  // The row sticks inside a taller box whose foot lies over the page (shell-islands.tsx).
  const covered = () =>
    page.evaluate(() => {
      const [row] = document.querySelectorAll("body > header > div > div")
      const under = row!.getBoundingClientRect().bottom
      const pin = row!.parentElement!
      return [2, 40, 80, 120].filter((down) => {
        const hit = document.elementFromPoint(200, under + down)
        return hit === pin || hit === row
      })
    })
  expect(await covered()).toEqual([])
  await page.mouse.wheel(0, 700)
  await page.mouse.wheel(0, -40)
  await expectTop(headerRow(page), 0)
  expect(await covered()).toEqual([])
})
