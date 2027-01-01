import type { RequiredDataFromCollectionSlug } from "payload"

type ProductData = RequiredDataFromCollectionSlug<"products">

/**
 * A product that a shopper can buy, as every test saves one, so that a field that each product must have is
 * written here alone. `more` is what a case needs to be otherwise.
 */
export const productCalled = (title: string, more: Partial<ProductData> = {}): ProductData => ({
  title,
  slug: title.toLowerCase().replaceAll(" ", "-"),
  _status: "published",
  inventory: 9,
  priceInUSDEnabled: true,
  priceInUSD: 1000,
  layout: [],
  ...more,
})
