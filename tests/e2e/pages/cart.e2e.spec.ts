import { expect, test } from "../fixtures"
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
