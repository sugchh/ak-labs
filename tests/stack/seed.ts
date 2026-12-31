// What the browser tests' store holds (tests/stack/store.mjs): the users that a test signs in as, and
// products of the template's own kind. The store's own seed takes its place at step 2. Payload pushes
// its tables into the empty database as it starts here, which it never does in production.
import config from "@payload-config"
import { getPayload } from "payload"

import type { Product } from "@/payload-types"

import { photograph } from "./photograph.mjs"
import { adminOf, shopperOf, SLOTS } from "./users.mjs"

const payload = await getPayload({ config })
// No store runs yet, so there is no page to draw again.
const context = { disableRevalidate: true }

async function savePhotograph(hue: number, alt: string) {
  const data = await photograph(hue)
  const file = { name: `${hue}.webp`, data, mimetype: "image/webp", size: data.length }
  return payload.create({ collection: "media", data: { alt }, file, context })
}

/** A part of rich text, as the editor saves it. */
type Part = { type: string; version: number; [name: string]: unknown }

/** Words in a line, in bold when they ask for it. */
const say = (text: string, format: 0 | 1 = 0): Part => ({ type: "text", text, format, version: 1 })
const line = (...children: Part[]): Part => ({ type: "paragraph", children, version: 1 })
const heading = (tag: "h1" | "h2", text: string): Part => ({
  type: "heading",
  tag,
  children: [say(text)],
  version: 1,
})
const linkTo = (text: string, url: string): Part => ({
  type: "link",
  fields: { linkType: "custom", newTab: false, url },
  children: [say(text)],
  version: 3,
})
const list = (...rows: string[]): Part => ({
  type: "list",
  tag: "ul",
  listType: "bullet",
  start: 1,
  version: 1,
  children: rows.map((row, at) => ({
    type: "listitem",
    value: at + 1,
    children: [say(row)],
    version: 1,
  })),
})

/** Rich text, as the editor saves it. */
const richText = (...children: Part[]) => ({
  root: {
    type: "root",
    children,
    direction: "ltr" as const,
    format: "" as const,
    indent: 0,
    version: 1,
  },
})

const image = await savePhotograph(28, "Test Image")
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

const categories = new Map<string, number>()
for (const title of ["Textiles", "Home and living", "Art", "Jewellery"]) {
  const slug = title.toLowerCase().replaceAll(" ", "-")
  const { id } = await payload.create({ collection: "categories", data: { title, slug }, context })
  categories.set(title, id)
}

// Two pages of the kind that the store owner writes in the admin panel: one in the template's design, and
// About in the store's own, with a part of each kind that its design draws.
const careNotes = await payload.create({
  collection: "pages",
  data: {
    title: "Care notes",
    slug: "care-notes",
    _status: "published",
    hero: { type: "lowImpact", richText: richText(heading("h1", "Care notes")) },
    layout: [
      {
        blockType: "content",
        columns: [{ size: "full", richText: richText(line(say("Wash by hand"))) }],
      },
    ],
  },
  context,
})
// A page with a form, which only the admin panel's preview shows whole so far: a visitor may not read what a
// form asks for.
const messageForm = await payload.create({
  collection: "forms",
  data: {
    title: "Write to the store",
    submitButtonLabel: "Send",
    confirmationType: "message",
    confirmationMessage: richText(heading("h2", "Your message is with us.")),
    fields: [
      { blockType: "email", name: "email", label: "Your email", required: true },
      { blockType: "textarea", name: "message", label: "Your message", required: true },
    ],
  },
})
await payload.create({
  collection: "pages",
  data: {
    title: "Contact",
    slug: "contact",
    _status: "published",
    hero: { type: "lowImpact", richText: richText(heading("h1", "Contact")) },
    layout: [{ blockType: "formBlock", form: messageForm.id }],
  },
  context,
})
// A page and a category that a case of admin.e2e.spec.ts takes away, with the links to them, and no other
// case reads.
const fairDates = await payload.create({
  collection: "pages",
  data: {
    title: "Fair dates",
    slug: "fair-dates",
    _status: "published",
    hero: { type: "lowImpact", richText: richText(heading("h1", "Fair dates")) },
    layout: [{ blockType: "content" }],
  },
  context,
})
const fairFinds = await payload.create({
  collection: "categories",
  data: { title: "Fair finds", slug: "fair-finds" },
  context,
})
const interior = await savePhotograph(20, "A loom by a window")
const about = await payload.create({
  collection: "pages",
  data: {
    title: "About",
    slug: "about",
    _status: "published",
    hero: {
      type: "mediumImpact",
      richText: richText(
        heading("h1", "About the store"),
        line(say("A stall of Indian craft, bought from the people who make each piece."))
      ),
      links: [{ link: { type: "custom", label: "See all pieces", url: "/shop" } }],
      media: interior.id,
    },
    layout: [
      {
        blockType: "content",
        columns: [
          {
            size: "full",
            richText: richText(
              heading("h2", "Made by hand"),
              line(
                say("Each piece comes from a workshop that we know by name. We pay when we buy, "),
                say("never once it has sold", 1),
                say(", and we write down who made it, where, and with what. Read our "),
                linkTo("care notes", "/care-notes"),
                say(" before you wash a saree.")
              ),
              line(
                say(
                  "Write to asha.of.the.stall@example.com, or call us on +91 98765 43210. You can "
                ),
                linkTo("send an email", "mailto:asha@example.com"),
                say(" from here, or ring "),
                linkTo("+91 98765 43210", "tel:+919876543210"),
                say(".")
              ),
              list("Cotton and silk", "Brass and bell metal", "Clay, wood and grass")
            ),
          },
        ],
      },
      {
        blockType: "content",
        columns: [
          {
            size: "half",
            richText: richText(
              heading("h2", "Handembroidered tablecloths"),
              line(say("Kantha is a running stitch over old cloth.")),
              line(
                say("We hold 24 pieces for the fair, which is open from 1 to 5 January this year.")
              )
            ),
          },
          {
            size: "half",
            richText: richText(
              heading("h2", "Cast metal"),
              line(say("Dokra is cast from wax, so no two are alike."))
            ),
          },
        ],
      },
      {
        blockType: "banner",
        style: "info",
        content: richText(line(say("We answer every message ourselves, in the order they come."))),
      },
      {
        blockType: "cta",
        richText: richText(heading("h2", "Looking for something?"), line(say("Ask us."))),
        links: [
          {
            link: {
              type: "custom",
              label: "Find my order",
              url: "/find-order",
              appearance: "outline",
            },
          },
        ],
      },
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

const typed = (label: string, url: string) => ({ link: { type: "custom" as const, label, url } })
const chosen = (label: string, relationTo: "pages" | "categories", value: number) => ({
  link: { type: "reference" as const, label, reference: { relationTo, value } },
})
const shopLinks = [
  typed("All pieces", "/shop"),
  ...[...categories].map(([title, id]) => chosen(title, "categories", id)),
  chosen("About us", "pages", about.id),
]
await payload.updateGlobal({
  slug: "header",
  data: {
    announcement: [
      { sentence: "Cash on delivery on orders up to ₹5,000" },
      { sentence: "Free delivery from ₹1,500" },
    ],
    links: shopLinks,
    menuLinks: shopLinks,
    helpLinks: [
      { ...typed("Where's my order?", "/find-order"), icon: "order" },
      // No page answers it yet, so it shows nowhere.
      { ...typed("Delivery and returns", "/policies/delivery-and-returns"), icon: "delivery" },
    ],
    navItems: [typed("Home", "/"), typed("Shop", "/shop"), typed("Account", "/account")],
  },
  context,
})
await payload.updateGlobal({
  slug: "footer",
  data: {
    columns: [
      { heading: "Help", links: [typed("Where's my order?", "/find-order")] },
      // A case of admin.e2e.spec.ts changes the last of these, and no other case reads it.
      {
        heading: "The stall",
        links: [
          chosen("About us", "pages", about.id),
          typed("New this week", "/shop?sort=-createdAt"),
        ],
      },
      {
        heading: "The fair",
        links: [
          chosen("Fair dates", "pages", fairDates.id),
          chosen("Fair finds", "categories", fairFinds.id),
        ],
      },
    ],
    legalLinks: [chosen("Care notes", "pages", careNotes.id)],
    navItems: [typed("Admin", "/admin"), typed("Find my order", "/find-order")],
  },
  context,
})

await payload.destroy()
process.exit(0)
