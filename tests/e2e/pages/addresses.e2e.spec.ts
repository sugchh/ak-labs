import { expect, type Page, test } from "../fixtures"

// How the store answers an address that a shopper types or keeps: one that names nothing, one of a page
// that needs an account, and one with a character that no page can hold.

/** The first answer to an address, before any redirect of it is followed. */
const answerTo = (page: Page, address: string) => page.request.get(address, { maxRedirects: 0 })

const signIn = async (page: Page, { email, password }: { email: string; password: string }) =>
  expect(await page.request.post("/api/users/login", { data: { email, password } })).toBeOK()

// FRM-31
test("an address that names nothing answers 404", async ({ page, shopper }) => {
  for (const address of [
    "/no-such-page",
    "/products/no-such-piece",
    "/shop/no-such-kind",
    "/a/b",
  ]) {
    expect((await answerTo(page, address)).status(), address).toBe(404)
  }
  await signIn(page, shopper)
  expect((await answerTo(page, "/orders/999999")).status()).toBe(404)
})

// FRM-31
test("the server sends a signed-out shopper from the account or an order to Sign in, and back after it", async ({
  page,
  shopper,
}) => {
  const order = `/orders/${shopper.order}`
  for (const address of ["/account", "/account/addresses", "/orders", order]) {
    const answer = await answerTo(page, address)
    expect(answer.status(), address).toBe(307)
    const { pathname, searchParams } = new URL(answer.headers().location!, "http://localhost")
    expect([pathname, searchParams.get("redirect")]).toEqual(["/login", address])
  }

  await page.goto(order)
  await expect(page.getByText("Please login to access your order.")).toBeVisible()
  await page.getByLabel("Email").fill(shopper.email)
  await page.getByLabel("Password").fill(shopper.password)
  await page.getByLabel("Password").press("Enter")
  await expect(page).toHaveURL(order)
  await expect(page.getByRole("heading", { name: `Order #${shopper.order}` })).toBeVisible()
})

// FRM-40. Postgres refuses the character in any text. nul.int.spec.ts sends it in the forms.
test("a NUL character in an address or a search is no server error", async ({ page }) => {
  for (const address of [
    "/%00",
    "/about%00",
    "/About%00",
    "/products/sky%00",
    "/orders/1%00",
    "/a/%00",
  ]) {
    expect((await answerTo(page, address)).status(), address).toBe(404)
  }
  await page.goto("/no%00such-page")
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible()

  // A list that streams in stands twice in the page for a moment, and once in its main part.
  const main = page.getByRole("main")
  await page.goto("/shop?q=apr%00on")
  await expect(main.getByText('Showing 1 result for "apron"')).toBeVisible()
  await expect(main.getByRole("link", { name: /Apron/ })).toBeVisible()
  await page.goto("/shop?q=%00&category=%00&sort=%00")
  await expect(main.getByRole("link", { name: /Apron/ })).toBeVisible()
})
