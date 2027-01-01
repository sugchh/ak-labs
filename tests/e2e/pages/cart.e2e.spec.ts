import type { Locator } from "@playwright/test"

import { expect, type Page, signIn, test } from "../fixtures"
import { waitForStillPage } from "./checks"

// A phone turned on its side while the cart drawer is open (DEV-29), which shoppers read as the bag.
test("the cart drawer stays open and in reach when a phone is turned", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "nobody turns a laptop")
  await page.goto("/products/sky-blue-floral-diary")
  await page.getByRole("button", { name: "Add to cart" }).click()
  await page.getByRole("button", { name: /^Cart/ }).click()
  const drawer = page.getByRole("dialog", { name: "My Cart" })
  await expect(drawer.getByText("Sky Blue Floral Diary")).toBeVisible()

  const { width, height } = page.viewportSize()!
  await page.setViewportSize({ width: height, height: width })
  await expect(drawer.getByText("Sky Blue Floral Diary")).toBeVisible()
  await waitForStillPage(page)
  const box = (await drawer.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(height)
  await drawer.getByRole("link", { name: "Proceed to Checkout" }).scrollIntoViewIfNeeded()
  await expect(drawer.getByRole("link", { name: "Proceed to Checkout" })).toBeInViewport()

  await drawer.getByRole("button", { name: "Close" }).click()
  await expect(drawer).toBeHidden()
})

// FRM-13, 16 and 36 on the template's cart and checkout, which steps 5, 10 and 11 replace. The shop plugin
// ends every press alike, so what a shopper reads is held here.
const NO_ANSWER = "Check your connection and try again."

/** Holds back the store's answer to what a press asks, or loses it, until it is told to stop. */
async function answerLate(page: Page, path: RegExp, how: "hold" | "lose") {
  let asked = 0
  const { promise: isTime, resolve: answer } = Promise.withResolvers<void>()
  await page.route(
    (url) => path.test(url.pathname),
    async (route) => {
      if (route.request().method() !== "POST") return route.continue()
      asked += 1
      if (how === "lose") return route.abort("connectionreset")
      await isTime
      return route.continue()
    }
  )
  return { times: () => asked, answer, stop: () => page.unrouteAll({ behavior: "ignoreErrors" }) }
}

/** Presses a button twice and once more by the keyboard, while its answer is on the way. */
async function expectOnePress(
  page: Page,
  button: Locator,
  path: RegExp,
  { doing }: { doing?: string } = {}
) {
  const held = await answerLate(page, path, "hold")
  await button.dblclick()
  const pressed = page.locator("[aria-busy=true]")
  await expect(pressed.locator('[data-slot="spinner"]')).toBeVisible()
  if (doing) await expect(pressed).toHaveAccessibleName(doing)
  await expect(pressed).toHaveAttribute("aria-disabled", "true")
  await expect(pressed).not.toHaveAttribute("disabled")
  await expect(pressed).toBeFocused()
  await page.keyboard.press("Enter")
  await expect.poll(held.times).toBe(1)
  held.answer()
  await expect(pressed).toHaveCount(0)
  expect(held.times()).toBe(1)
  await held.stop()
}

async function expectLostPress(page: Page, button: Locator, path: RegExp) {
  const lost = await answerLate(page, path, "lose")
  const words = page.getByText(NO_ANSWER)
  // The words for a press before it go first, so that these are for this one.
  await expect(words).toHaveCount(0)
  await button.click()
  await expect(words.first()).toBeVisible()
  await expect(button).toBeFocused()
  await expect(button).not.toHaveAttribute("aria-disabled")
  await expect.poll(lost.times).toBe(1)
  await lost.stop()
}

test("Add to cart, plus, minus and remove say when a press is lost, show that they work, and take one press", async ({
  page,
}) => {
  await page.goto("/products/apron")
  const cart = page.getByRole("button", { name: /^Cart/ })
  const add = page.getByRole("button", { name: "Add to cart" })
  await expectLostPress(page, add, /^\/api\/carts$/)
  await expect(page.getByText("Item added to cart.")).toBeHidden()
  await expect(cart).toHaveText("Cart")

  await expectOnePress(page, add, /^\/api\/carts$/, { doing: "Adding to cart" })
  await expect(page.getByText("Item added to cart.")).toBeVisible()
  await expect(cart).toHaveText("Cart•1")
  // The next piece goes into the cart that is there.
  await expectOnePress(page, add, /\/add-item$/)
  await expect(cart).toHaveText("Cart•2")

  await cart.click()
  const drawer = page.getByRole("dialog", { name: "My Cart" })
  const [plus, minus, remove] = ["Increase item quantity", "Reduce item quantity", "Remove"].map(
    (name) => drawer.getByRole("button", { name })
  ) as [Locator, Locator, Locator]
  for (const [button, path, then] of [
    [plus, /\/update-item$/, "3"],
    [minus, /\/update-item$/, "2"],
    [remove, /\/remove-item$/, null],
  ] as const) {
    const before = await drawer.locator("li p.w-6").textContent()
    await expectLostPress(page, button, path)
    await expect(drawer.locator("li p.w-6")).toHaveText(before!)
    await expectOnePress(page, button, path)
    if (then) await expect(drawer.locator("li p.w-6")).toHaveText(then)
    else await expect(drawer.getByText("Your cart is empty.")).toBeVisible()
  }
})

/** Signs in a shopper who has an address to send to. */
async function signInWithAddress(page: Page, shopper: Parameters<typeof signIn>[1]) {
  await signIn(page, shopper)
  const address = {
    firstName: "Asha",
    lastName: "Sen",
    addressLine1: "12 Lake Road",
    city: "London",
    postalCode: "WS11 1DB",
    country: "GB",
  }
  await expect(await page.request.post("/api/addresses", { data: address })).toBeOK()
}

/**
 * Opens the checkout once it has read the cart for the last time. It reads it again for whoever is signed in, and
 * takes its words away with each cart that comes, a changed one or not.
 */
async function openCheckout(page: Page) {
  await page.goto("/checkout")
  await expect(page.getByRole("button", { name: "Go to payment" })).toBeVisible()
  await page.waitForLoadState("networkidle")
}

// FRM-70 and FRM-64: the cart opens over the checkout, so a shopper can mend there what the words are about.
test("what the checkout says of a refused payment goes as the cart changes, and no button says more than it does", async ({
  page,
  newShopper,
}) => {
  await signInWithAddress(page, newShopper)
  await page.goto("/products/apron")
  const cart = page.getByRole("button", { name: /^Cart/ })
  await page.getByRole("button", { name: "Add to cart" }).click()
  await expect(cart).toHaveText("Cart•1")
  await page.getByRole("button", { name: "Add to cart" }).click()
  await expect(cart).toHaveText("Cart•2")

  await openCheckout(page)
  await page.route(/\/payments\/stripe\/initiate$/, (route) =>
    route.fulfill({
      status: 400,
      json: { message: "Out of stock", cause: { code: "OutOfStock" } },
    })
  )
  const go = page.getByRole("button", { name: "Go to payment" })
  const words = page.getByText("One or more items in your cart are out of stock.")
  await go.click()
  await expect(words).toBeFocused()
  // "Go to payment" stands over the words, and asks for the payment again.
  await expect(page.getByRole("main").getByRole("button", { name: "Try again" })).toHaveCount(0)
  await cart.click()
  await expect(words).toBeVisible()
  await page.getByRole("button", { name: "Reduce item quantity" }).click()
  await expect(words).toHaveCount(0)
  await page.keyboard.press("Escape")
  await expect(cart).toHaveText("Cart•1")
  await go.click()
  await expect(words).toBeFocused()
})

test("the checkout pays once, whatever is pressed twice or lost on the way", async ({
  page,
  newShopper,
}) => {
  await signInWithAddress(page, newShopper)
  await page.goto("/products/apron")
  await page.getByRole("button", { name: "Add to cart" }).click()
  await expect(page.getByRole("button", { name: /^Cart/ })).toHaveText("Cart•1")

  await openCheckout(page)
  const go = page.getByRole("button", { name: "Go to payment" })
  await expectLostPress(page, go, /\/payments\/stripe\/initiate$/)
  await expectOnePress(page, go, /\/payments\/stripe\/initiate$/, { doing: "Going to payment" })

  const card = page.frameLocator('iframe[title="Secure payment input frame"]')
  await card.locator("#Field-numberInput").fill("5454 5454 5454 5454")
  await card.locator("#Field-expiryInput").fill("0330")
  await card.locator("#Field-cvcInput").fill("737")
  await card.locator("#Field-postalCodeInput").fill("WS11 1DB")

  // The payment goes through at Stripe, and the store's answer about its order is lost.
  let payments = 0
  page.on("request", (request) => {
    if (/\/payment_intents\/\w+\/confirm$/.test(request.url())) payments += 1
  })
  const pay = page.getByRole("button", { name: "Pay now" })
  await expectLostPress(page, pay, /\/payments\/stripe\/confirm-order$/)
  await pay.click()
  await expect(page).toHaveURL(/\/orders\/\d+/)
  await expect(page.getByRole("heading", { name: /^Order #/ })).toBeVisible()
  expect(payments).toBe(1)
  const orders = await page.request.get("/api/orders?depth=0")
  expect((await orders.json()).totalDocs).toBe(1)
})
