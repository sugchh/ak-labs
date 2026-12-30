// What the browser tests' store holds (tests/stack/store.mjs): the users that a test signs in as, and
// products of the template's own kind. The store's own seed takes its place at step 2. Payload pushes
// its tables into the empty database as it starts here, which it never does in production.
import config from "@payload-config"
import { getPayload } from "payload"
import sharp from "sharp"

import type { Product } from "@/payload-types"

import { adminOf, shopperOf, SLOTS } from "./users.mjs"

const payload = await getPayload({ config })
// No store runs yet, so there is no page to draw again.
const context = { disableRevalidate: true }

/** A photograph's worth of light and grain, so that a page weighs about what a real one does. */
async function photograph(hue: number, alt: string) {
  const size = { width: 1200, height: 1200 }
  const grain = { type: "gaussian", mean: 128, sigma: 24 } as const
  const noise = await sharp({ create: { ...size, channels: 3, background: "white", noise: grain } })
    .png()
    .toBuffer()
  const data = await sharp({
    create: { ...size, channels: 3, background: `hsl(${hue}, 45%, 60%)` },
  })
    .composite([{ input: noise, blend: "soft-light" }])
    .webp({ quality: 80 })
    .toBuffer()
  const file = { name: `${hue}.webp`, data, mimetype: "image/webp", size: data.length }
  return payload.create({ collection: "media", data: { alt }, file, context })
}

/** Rich text of one line, as the editor saves it. */
function words(text: string, tag?: "h1") {
  const line = { type: "text", text, version: 1 }
  const block = { type: tag ? "heading" : "paragraph", tag, children: [line], version: 1 }
  return {
    root: {
      type: "root",
      children: [block],
      direction: "ltr" as const,
      format: "" as const,
      indent: 0,
      version: 1,
    },
  }
}

const image = await photograph(28, "Test Image")
const shared = {
  _status: "published" as const,
  gallery: [{ image: image.id }],
  layout: [],
  priceInUSDEnabled: true,
}

const products: Product[] = []
for (const [title, inventory, priceInUSD] of [
  ["Apron", 100, 3000],
  ["Hoodie", 100, 500],
  ["Sky Blue Floral Diary", 100, 1000],
  ["Test Product", 100, 1000],
  ["No Inventory Product", 0, 1000],
  // A test sells it out while a shopper has it in the cart.
  ["Last One Product", 1, 1000],
] as const) {
  const slug = title.toLowerCase().replaceAll(" ", "-")
  const data = { ...shared, title, slug, inventory, priceInUSD }
  products.push(await payload.create({ collection: "products", data, context }))
}

for (let slot = 0; slot < SLOTS; slot += 1) {
  // The first user of a store is its admin, whoever it is.
  await payload.create({ collection: "users", data: { ...adminOf(slot), roles: ["admin"] } })
  const { order, ...shopper } = shopperOf(slot)
  const customer = await payload.create({
    collection: "users",
    data: { ...shopper, roles: ["customer"] },
  })
  const { id } = await payload.create({
    collection: "orders",
    data: {
      customer: customer.id,
      amount: 3000,
      currency: "USD",
      status: "processing",
      items: [{ product: products[0]!.id, quantity: 1 }],
    },
  })
  if (id !== order) throw new Error(`The order of ${shopper.email} is ${id}, not ${order}`)
}

// One page of the kind that the store owner writes in the admin panel.
await payload.create({
  collection: "pages",
  data: {
    title: "About",
    slug: "about",
    _status: "published",
    hero: { type: "lowImpact", richText: words("About the store", "h1") },
    layout: [
      { blockType: "content", columns: [{ size: "full", richText: words("Made by hand") }] },
    ],
  },
  context,
})

const brand = await payload.create({
  collection: "variantTypes",
  data: { name: "brand", label: "Brand" },
})
const withVariants = await payload.create({
  collection: "products",
  data: {
    ...shared,
    title: "Test Product With Variants",
    slug: "test-product-variants",
    enableVariants: true,
    variantTypes: [brand.id],
    priceInUSD: 1000,
  },
  context,
})
for (const label of ["Payload", "Figma"]) {
  const option = await payload.create({
    collection: "variantOptions",
    data: { label, value: label.toLowerCase(), variantType: brand.id },
  })
  await payload.create({
    collection: "variants",
    data: {
      product: withVariants.id,
      options: [option.id],
      inventory: 50,
      priceInUSDEnabled: true,
      priceInUSD: 1000,
      _status: "published",
    },
  })
}

const linksTo = (links: [label: string, url: string][]) => ({
  navItems: links.map(([label, url]) => ({ link: { type: "custom" as const, label, url } })),
})
await payload.updateGlobal({
  slug: "header",
  data: linksTo([
    ["Home", "/"],
    ["Shop", "/shop"],
    ["Account", "/account"],
  ]),
})
await payload.updateGlobal({
  slug: "footer",
  data: linksTo([
    ["Admin", "/admin"],
    ["Find my order", "/find-order"],
  ]),
})

await payload.destroy()
process.exit(0)
