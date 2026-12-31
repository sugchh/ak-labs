import config from "@payload-config"
import { getPayload } from "payload"
import { expect, it } from "vitest"

// Every name in an address is kept in small letters, since the store opens any other address there
// (FRM-9). One that the store owner typed with capitals would never open.
const context = { disableRevalidate: true }

it("a name typed with capital letters is saved in small letters, for a page, a product and a category", async () => {
  const payload = await getPayload({ config })
  const saved = async (
    collection: "pages" | "products" | "categories",
    data: Record<string, unknown>
  ) => {
    const made = await payload.create({ collection, data: data as never, context })
    // The panel lets the store owner unlock the name, and type another.
    const typed = await payload.update({
      collection,
      id: made.id,
      data: { slug: "Festive-Edit", generateSlug: false },
      context,
    })
    return [made.slug, typed.slug]
  }
  const layout = [{ blockType: "content" }]
  const page = { title: "Care Notes", _status: "published", hero: { type: "none" }, layout }
  expect(await saved("pages", page)).toEqual(["care-notes", "festive-edit"])
  expect(await saved("products", { title: "Apron", _status: "published" })).toEqual([
    "apron",
    "festive-edit",
  ])
  expect(await saved("categories", { title: "Art" })).toEqual(["art", "festive-edit"])
})
