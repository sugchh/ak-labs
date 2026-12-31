import config from "@payload-config"
import { getPayload, type Payload } from "payload"
import { beforeAll, describe, expect, it } from "vitest"

import { POST } from "@/app/(payload)/api/[...slug]/route"
import type { Cart, Product } from "@/payload-types"

import { KEYS, STORE } from "../stack/settings.mjs"

// A payment by the calls that the checkout makes, against the fake Stripe that the browser tests pay at
// too (DEV-30). It goes with Stripe, at step 11.
const customerEmail = "guest@artisankatha.test"
let payload: Payload

async function post(route: string, body: object) {
  const request = new Request(`${STORE}/api/${route}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  })
  const answer = await POST(request, { params: Promise.resolve({ slug: route.split("/") }) })
  return { status: answer.status, body: await answer.json() }
}

/** A press of Pay in the browser, which Stripe.js sends to Stripe by itself. */
async function payAtStripe({ clientSecret, paymentIntentID }: Record<string, string>) {
  const answer = await fetch(
    `${process.env.FAKES}/stripe/v1/payment_intents/${paymentIntentID}/confirm`,
    {
      method: "POST",
      body: new URLSearchParams({
        key: KEYS.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
        client_secret: clientSecret!,
        "payment_method_data[card][number]": "4242 4242 4242 4242",
      }),
    }
  )
  expect(answer.status).toBe(200)
}

/** No page is drawn here, so there is none to draw again. */
const context = { disableRevalidate: true }

const newProduct = (title: string): Promise<Product> =>
  payload.create({
    collection: "products",
    data: {
      title,
      slug: title.toLowerCase().replaceAll(" ", "-"),
      _status: "published",
      inventory: 5,
      priceInUSDEnabled: true,
      priceInUSD: 1250,
      layout: [],
    },
    context,
  })

/** What a guest's checkout sends for a new cart that holds that many of each product. */
async function guestWith(products: Product[], quantity: number) {
  const items = products.map(({ id }) => ({ product: id, quantity }))
  const cart: Cart = await payload.create({
    collection: "carts",
    data: { items, currency: "USD" },
  })
  return { cartID: cart.id, secret: cart.secret, customerEmail }
}

/** A guest's cart that holds that many of a new product. */
async function cartOf(quantity: number, title: string) {
  const product = await newProduct(title)
  return { product, guest: await guestWith([product], quantity) }
}

/** Every order of the store, the oldest first. A payment names one order, whatever else was made. */
const allOrders = async () => {
  const { docs } = await payload.find({ collection: "orders", sort: "id", pagination: false })
  return docs
}

describe("paying for a cart", () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })

  it("makes one order, of what the guest paid for, however often it is confirmed", async () => {
    const { product, guest } = await cartOf(2, "Dokra owl")
    const before = await allOrders()
    const started = await post("payments/stripe/initiate", guest)
    expect(started.status).toBe(200)
    await payAtStripe(started.body)

    const { paymentIntentID } = started.body
    const placed = await post("payments/stripe/confirm-order", { ...guest, paymentIntentID })
    expect(placed.status).toBe(200)
    const again = await post("payments/stripe/confirm-order", { ...guest, paymentIntentID })
    expect(again.body.orderID).toBe(placed.body.orderID)

    const made = (await allOrders()).slice(before.length)
    expect(made).toHaveLength(1)
    expect(made[0]).toMatchObject({
      id: placed.body.orderID,
      amount: 2500,
      currency: "USD",
      customerEmail,
      items: [{ product: expect.objectContaining({ id: product.id }), quantity: 2 }],
    })
  })

  it("makes no order while the payment waits for its card", async () => {
    const { guest } = await cartOf(1, "Kantha runner")
    const before = await allOrders()
    const started = await post("payments/stripe/initiate", guest)
    expect(started.status).toBe(200)
    const { paymentIntentID } = started.body
    const placed = await post("payments/stripe/confirm-order", { ...guest, paymentIntentID })
    expect(placed.status).toBeGreaterThanOrEqual(400)
    expect(await allOrders()).toHaveLength(before.length)
  })

  it("starts no payment once a product in the cart has sold out", async () => {
    const { product, guest } = await cartOf(1, "Sabai basket")
    const sold = { inventory: 0 }
    await payload.update({ collection: "products", id: product.id, data: sold, context })
    const started = await post("payments/stripe/initiate", guest)
    expect(started.status).toBe(400)
    expect(started.body.cause.code).toBe("OutOfStock")
  })

  // A fault of the shop plugin (github.com/payloadcms/payload/issues/19017): it hands the whole cart to
  // Stripe as one value of the payment's metadata, which holds 500 characters. It goes at step 11.
  it("starts a payment for a cart of eight products, and none for nine", async () => {
    const products = await Promise.all(
      Array.from({ length: 9 }, (_, i) => newProduct(`Terracotta tile ${i + 1}`))
    )
    const statusFor = async (cart: Product[]) =>
      (await post("payments/stripe/initiate", await guestWith(cart, 1))).status
    expect(await statusFor(products.slice(0, 8))).toBe(200)
    expect(await statusFor(products)).toBe(500)
  })
})
