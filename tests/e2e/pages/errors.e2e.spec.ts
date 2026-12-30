import { expect, test } from "../fixtures"
import { faultsOf } from "./checks"
import { knownFaults } from "./pages"

// The store's own error pages (DEV-29), which no link leads to.

test("an address that names nothing shows the page not found, once", async ({ page }, info) => {
  let loads = 0
  page.on("load", () => (loads += 1))
  const answer = await page.goto("/no-such-page")
  expect(answer?.status()).toBe(404)
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible()
  // The template's page loaded itself again for ever, several times a second.
  await page.waitForTimeout(1_000)
  expect(loads).toBe(1)

  const found = await faultsOf(page)
  const rules = found.map(({ rule }) => rule).sort()
  expect(rules, JSON.stringify(found, null, 2)).toEqual(knownFaults(info.project.name))

  await page.getByRole("link", { name: "Go home" }).click()
  await expect(page).toHaveURL("/")
})

test("a page whose products can't be read says so, in the store's own frame", async ({
  page,
}, info) => {
  // Postgres refuses a NUL character. Step 1 gives such a search an ordinary answer (FRM-40), and
  // needs another way to make the page fail here.
  await page.goto("/shop?q=%00")
  await expect(page.getByRole("heading", { name: "Oh no!" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Try Again" })).toBeVisible()
  await expect(page.getByRole("link", { name: "Find my order" })).toBeVisible()

  const found = await faultsOf(page)
  const rules = found.map(({ rule }) => rule).sort()
  expect(rules, JSON.stringify(found, null, 2)).toEqual(knownFaults(info.project.name))
})
