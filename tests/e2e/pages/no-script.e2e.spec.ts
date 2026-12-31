import { expect, type Page, test } from "../fixtures"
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
    if (as === "shopper") {
      const { email, password } = shopper
      expect(await page.request.post("/api/users/login", { data: { email, password } })).toBeOK()
    }
    await page.goto(path.replace("<theirs>", String(shopper.order)))
    // Playwright finds no words and no role inside a noscript, so these go by the elements.
    const words = page.locator("main noscript p")
    await expect(words).toHaveText(
      /^This store needs JavaScript\. Turn it on, or WhatsApp us on \+91\s74777\s93196\.$/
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
    await expect(page.getByRole("note").first()).toContainText("This store needs JavaScript.")
    expect([...(await faultsOf(page)), ...(await storeFaultsOf(page))]).toEqual([])
  })
})
