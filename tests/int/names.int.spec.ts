import config from "@payload-config"
import { getPayload } from "payload"
import { expect, it } from "vitest"

import { readFrame } from "@/lib/data/frame"

import { productCalled } from "../stack/product"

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
  // Payload makes each name from the title, so none is sent.
  const product = { ...productCalled("Apron"), slug: undefined }
  expect(await saved("products", product)).toEqual(["apron", "festive-edit"])
  expect(await saved("categories", { title: "Art" })).toEqual(["art", "festive-edit"])
})

it("a link typed with capital letters shows, and leads to the page in small letters", async () => {
  const payload = await getPayload({ config })
  const link = (label: string, url: string) => ({
    link: { type: "custom" as const, label, url },
  })
  const links = [
    link("Sign in", "/Login"),
    link("The list", "/Shop?Craft=Kantha"),
    link("Nowhere", "/No-Such-Page"),
  ]
  await payload.updateGlobal({ slug: "header", data: { links }, context })
  expect((await readFrame()).header).toEqual([
    { label: "Sign in", href: { pathname: "/login" } },
    { label: "The list", href: { pathname: "/shop", query: { Craft: "Kantha" } } },
  ])
})
