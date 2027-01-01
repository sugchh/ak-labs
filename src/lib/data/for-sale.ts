import type { Payload, Where } from "payload"

/**
 * What "for sale" means, wherever the store asks it of its products: a published product with one left to
 * buy, and of a product with options, a published option with one left. What a product had in stock before
 * it got its options counts for nothing.
 */
export const IS_FOR_SALE: Where = {
  and: [
    { _status: { equals: "published" } },
    {
      or: [
        {
          and: [{ enableVariants: { not_equals: true } }, { inventory: { greater_than: 0 } }],
        },
        {
          and: [
            { enableVariants: { equals: true } },
            { "variants._status": { equals: "published" } },
            { "variants.inventory": { greater_than: 0 } },
            { "variants.deletedAt": { exists: false } },
          ],
        },
      ],
    },
  ],
}

/** The categories with a product for sale: no link, menu or list shows another (FRM-3). */
export async function categoriesForSale(payload: Payload): Promise<Set<number>> {
  const { values } = await payload.findDistinct({
    collection: "products",
    depth: 0,
    field: "categories",
    overrideAccess: false,
    where: IS_FOR_SALE,
  })
  // Payload gives each category by itself, though its types say that it gives the whole list.
  const ids = values.map(({ categories }): unknown => categories)
  return new Set(ids.filter((id) => typeof id === "number"))
}
