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

/** A guest's cart that holds that many of a new product. */
async function cartOf(quantity: number, title: string) {
  const product: Product = await payload.create({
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
  })
  const cart: Cart = await payload.create({
    collection: "carts",
    data: { items: [{ product: product.id, quantity }], currency: "USD" },
  })
  return { product, guest: { cartID: cart.id, secret: cart.secret, customerEmail } }
}

const ordersOf = async (cart: { cartID: number }) => {
  const paid = await payload.find({
    collection: "transactions",
    where: { cart: { equals: cart.cartID }, order: { exists: true } },
  })
  return paid.docs.map(({ order }) => order)
}

describe("paying for a cart", () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })

  it("makes one order, of what the guest paid for", async () => {
    const { product, guest } = await cartOf(2, "Dokra owl")
    const started = await post("payments/stripe/initiate", guest)
    expect(started.status).toBe(200)
    await payAtStripe(started.body)

    const { paymentIntentID } = started.body
    const placed = await post("payments/stripe/confirm-order", { ...guest, paymentIntentID })
    expect(placed.status).toBe(200)

    const orders = await ordersOf(guest)
    expect(orders).toHaveLength(1)
    expect(orders[0]).toMatchObject({
      id: placed.body.orderID,
      amount: 2500,
      currency: "USD",
      customerEmail,
      items: [{ product: expect.objectContaining({ id: product.id }), quantity: 2 }],
    })
  })

  it("makes no order while the payment waits for its card", async () => {
    const { guest } = await cartOf(1, "Kantha runner")
    const started = await post("payments/stripe/initiate", guest)
    const { paymentIntentID } = started.body
    const placed = await post("payments/stripe/confirm-order", { ...guest, paymentIntentID })
    expect(placed.status).toBeGreaterThanOrEqual(400)
    expect(await ordersOf(guest)).toEqual([])
  })

  it("starts no payment once a product in the cart has sold out", async () => {
    const { product, guest } = await cartOf(1, "Sabai basket")
    await payload.update({ collection: "products", id: product.id, data: { inventory: 0 } })
    const started = await post("payments/stripe/initiate", guest)
    expect(started.status).toBe(400)
    expect(started.body.cause.code).toBe("OutOfStock")
  })
})
