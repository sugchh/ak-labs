import { expect, type Page, signIn, test } from "../fixtures"
import { isInStoreFrame } from "@/lib/store-pages"

import { faultsOf, storeFaultsOf } from "./checks"
import { PAGES } from "./pages"

// FRM-15: every page in a browser that runs no JavaScript.
test.use({ javaScriptEnabled: false })

/** The store's loader, and each grey shape that the template draws in the place of what is coming. */
const loaders = (page: Page) => page.locator("[data-loader], .animate-pulse")

for (const { path, as } of PAGES) {
  test(`${path} says that the store needs JavaScript, with the number to write to`, async ({
    page,
    shopper,
  }) => {
    if (as === "shopper") await signIn(page, shopper)
    await page.goto(path.replace("<theirs>", String(shopper.order)))
    // Playwright finds no words and no role inside a noscript, so these go by the elements. The store's own
    // frame has the same words on a sheet, as NoScriptPhone draws them.
    const words = page.locator(`main noscript ${isInStoreFrame(path) ? "section" : "p"}`)
    await expect(words).toHaveText(
      isInStoreFrame(path)
        ? /^This store needs JavaScript\.Turn it on, or WhatsApp us\.\+91\s74777\s93196We answer from 8 am to 8 pm IST, every day\.$/
        : /^This store needs JavaScript\. Turn it on, or WhatsApp us on \+91\s74777\s93196\.$/
    )
    await expect(words).toBeInViewport()
    await expect(words.locator("a")).toHaveAttribute("href", "https://wa.me/917477793196")
    // The template's stylesheet hides its pages until its script runs.
    await expect(page.locator("html")).toHaveCSS("opacity", "1")
    await expect(loaders(page).filter({ visible: true })).toHaveCount(0)
  })
}

test("a listing that loads in parts shows the words in place of its loader", async ({ page }) => {
  await page.goto("/shop")
  expect(await loaders(page).count()).toBeGreaterThan(0)
  await expect(loaders(page).filter({ visible: true })).toHaveCount(0)
})

test("the sheet fills what About's screen has left, in its middle, and the page's own words follow it", async ({
  page,
  isMobile,
}) => {
  const { width, height } = isMobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  await page.setViewportSize({ width, height })
  await page.goto("/about")
  await expect(page.locator("main h1")).toHaveText(["About the stall"])
  const box = async (place: string) => (await page.locator(place).boundingBox())!
  const [main, ground, sheet, title] = await Promise.all(
    ["main", "main noscript > div", "main noscript section", "main > :not(noscript) h1"].map(box)
  )
  expect([sheet!.x, sheet!.width]).toEqual(isMobile ? [20, 350] : [360, 720])
  expect(ground!.y).toBe(main!.y)
  // The footer's top would show under it on a page without words of its own.
  expect(height - ground!.y - ground!.height).toBeCloseTo(64, -1)
  expect(sheet!.y + sheet!.height / 2).toBeCloseTo(ground!.y + ground!.height / 2, 0)
  expect(title!.y).toBeGreaterThan(ground!.y + ground!.height)
})

test.describe("in the store's own frame", () => {
  // The checks are scripts themselves, so here the browser runs them and none of the page's own, and the
  // words stand as they do for one that runs none.
  test.use({ javaScriptEnabled: true })
  test("the words fit the page, and hold no fault", async ({ page }) => {
    await page.route("**/*.js", (route) => route.abort())
    await page.route("/about", async (route) => {
      const answer = await route.fetch()
      const body = (await answer.text()).replaceAll(/(<\/?)noscript>/g, "$1div>")
      await route.fulfill({ response: answer, body })
    })
    await page.goto("/about")
    await expect(page.getByRole("heading", { name: "This store needs JavaScript." })).toBeVisible()
    expect([...(await faultsOf(page)), ...(await storeFaultsOf(page))]).toEqual([])
  })
})
