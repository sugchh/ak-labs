// What the browser tests' store holds (tests/stack/store.mjs): the users that a test signs in as, and
// products of the template's own kind. The store's own seed stays apart from it: that one makes no customer and
// no order (CAT-41), and these tests need both. Payload pushes its tables into the empty database as it starts
// here, which it never does in production.
import config from "@payload-config"
import { getPayload } from "payload"

import type { Product } from "@/payload-types"

import { photograph } from "./photograph.mjs"
import { productCalled } from "./product"
import { heading, line, linkTo, list, richText, say } from "./rich-text"
import { adminOf, shopperOf, SLOTS } from "./users.mjs"

const payload = await getPayload({ config })
// No store runs yet, so there is no page to draw again.
const context = { disableRevalidate: true }

async function savePhotograph(hue: number, alt: string) {
  const data = await photograph(hue)
  const file = { name: `${hue}.webp`, data, mimetype: "image/webp", size: data.length }
  return payload.create({ collection: "media", data: { alt }, file, context })
}

const image = await savePhotograph(28, "Test Image")
const gallery = [{ image: image.id }]

// Art has nothing for sale, so its link shows nowhere.
const categories = new Map<string, number>()
for (const title of ["Textiles", "Home and living", "Art", "Jewellery", "Fair finds"]) {
  const slug = title.toLowerCase().replaceAll(" ", "-")
  const { id } = await payload.create({ collection: "categories", data: { title, slug }, context })
  categories.set(title, id)
}
const of = (title: string) => [categories.get(title)!]

const products: Product[] = []
for (const [title, inventory, priceInUSD, category] of [
  ["Apron", 100, 3000, "Textiles"],
  ["Hoodie", 100, 500, "Textiles"],
  ["Sky Blue Floral Diary", 100, 1000, "Home and living"],
  ["Test Product", 100, 1000, "Jewellery"],
  ["No Inventory Product", 0, 1000, "Art"],
  // A test sells it out while a shopper has it in the cart.
  ["Last One Product", 1, 1000, "Home and living"],
] as const) {
  const data = productCalled(title, { gallery, inventory, priceInUSD, categories: of(category) })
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

// A page of the kind that the store owner writes in the admin panel, in the template's design.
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
// A page, a category (above) and a product (below) that two cases of admin.e2e.spec.ts take away, with the
// links to them, and no other case reads.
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
// About as AboutLaptop and AboutPhone draw it, then a block of words and a notice of the kinds that a page may
// also hold: older cases read their long words, their addresses and their link.
const prints: number[] = []
for (const [hue, alt] of [
  [10, "A necklace of red beads"],
  [60, "A brass pendant"],
  [110, "An embroidered case"],
  [160, "A brass elephant"],
  [210, "A cream saree"],
  [260, "A pen holder"],
] as const) {
  prints.push((await savePhotograph(hue, alt)).id)
}
const about = await payload.create({
  collection: "pages",
  data: {
    title: "About the stall",
    slug: "about",
    _status: "published",
    hero: {
      type: "photographs",
      greeting: "Namaskar!",
      richText: richText(
        line(
          say(
            "We sell pieces from the crafts of India, starting with West Bengal, and send them almost everywhere in the country."
          )
        )
      ),
      links: [{ link: { type: "custom", label: "See what’s new", url: "/shop" } }],
      photographs: prints,
    },
    layout: [
      {
        blockType: "band",
        heading: "Who runs the stall",
        richText: richText(
          line(
            say(
              "ArtisanKatha is a project of Nanritam. It helps artisans from different regions of India earn a decent livelihood by selling their crafts."
            )
          ),
          line(
            say(
              "Nanritam is an NGO founded in 2002. It began with weekend eye camps in a remote part of West Bengal, and today it runs an eye hospital and a school there."
            )
          ),
          line(say("SPECTRA, under Nanritam, sells you the pieces and writes your invoice."))
        ),
      },
      {
        blockType: "statements",
        heading: "How the stall works",
        statements: [
          {
            icon: "hand",
            title: "Bought from the makers",
            text: "We buy every piece from the people who make it, or from those who work with them.",
          },
          {
            icon: "camera",
            title: "Photographed as it is",
            text: "We take every photograph ourselves. Each one shows the piece, or the batch it comes from.",
          },
          {
            icon: "box",
            title: "Wrapped and boxed",
            text: "Each piece goes out wrapped in paper, packed in a card box.",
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
              line(
                say("Each piece comes from a workshop that we know by name. We pay when we buy, "),
                say("never once it has sold", 1),
                say(", and we write down who made it, where, and with what. Read our "),
                linkTo("care notes", "/care-notes"),
                say(" before you wash a saree.")
              ),
              line(
                say("We hold "),
                say("24", 1),
                say(
                  " pieces for the fair, which is open from 1 to 5 January 2027. What you buy there and can't carry comes to you in 5–7 days."
                )
              )
            ),
          },
          {
            size: "half",
            richText: richText(
              heading("h2", "Cast metal"),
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
        blockType: "banner",
        style: "info",
        content: richText(line(say("We answer every message ourselves, in the order they come."))),
      },
    ],
  },
  context,
})

const brand = await payload.create({
  collection: "variantTypes",
  data: { name: "brand", label: "Brand" },
})
const brands = new Map<string, number>()
for (const label of ["Payload", "Figma"]) {
  const { id } = await payload.create({
    collection: "variantOptions",
    data: { label, value: label.toLowerCase(), variantType: brand.id },
  })
  brands.set(label, id)
}
// Two products that are sold as options, each with stock of its own.
for (const { title, options, inventory, ...product } of [
  {
    title: "Test Product With Variants",
    slug: "test-product-variants",
    categories: of("Jewellery"),
    options: ["Payload", "Figma"],
    inventory: 50,
  },
  {
    title: "Fair lamp",
    slug: "fair-lamp",
    categories: of("Fair finds"),
    options: ["Payload"],
    inventory: 1,
  },
]) {
  const { id } = await payload.create({
    collection: "products",
    // What is left of it is counted for each option, and not here.
    data: productCalled(title, {
      ...product,
      gallery,
      inventory: 0,
      enableVariants: true,
      variantTypes: [brand.id],
    }),
    context,
  })
  for (const option of options) {
    await payload.create({
      collection: "variants",
      data: {
        product: id,
        options: [brands.get(option)!],
        inventory,
        priceInUSDEnabled: true,
        priceInUSD: 1000,
        _status: "published",
      },
      context,
    })
  }
}

const typed = (label: string, url: string) => ({ link: { type: "custom" as const, label, url } })
const chosen = (label: string, relationTo: "pages" | "categories", value: number) => ({
  link: { type: "reference" as const, label, reference: { relationTo, value } },
})
const shopLinks = [
  typed("All pieces", "/shop"),
  ...["Textiles", "Home and living", "Art", "Jewellery"].map((title) =>
    chosen(title, "categories", categories.get(title)!)
  ),
  chosen("About the stall", "pages", about.id),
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
          chosen("About the stall", "pages", about.id),
          typed("New this week", "/shop?sort=-createdAt"),
        ],
      },
      {
        heading: "The fair",
        links: [
          chosen("Fair dates", "pages", fairDates.id),
          chosen("Fair finds", "categories", categories.get("Fair finds")!),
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
