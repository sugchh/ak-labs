// The fake Stripe, asked by Stripe's own package as the shop plugin asks it, and paid at as Stripe.js
// pays from a browser. What it answers comes from Stripe's API reference: docs.stripe.com/api.
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import Stripe from "stripe"

import { KEYS } from "../../stack/settings.mjs"
import { startFakes } from "../server.mjs"

let server
let base
/** Stripe's package, on the fake. Its own setting names a host, and the fake's path stands before /v1. */
const stripeWith = (key) =>
  new Stripe(key, {
    maxNetworkRetries: 0,
    httpClient: Stripe.createFetchHttpClient((url, init) => {
      const { pathname, search } = new URL(url)
      return fetch(`${base}/stripe${pathname}${search}`, init)
    }),
  })
const stripe = stripeWith(KEYS.STRIPE_SECRET_KEY)
before(async () => {
  server = await startFakes(0)
  base = `http://127.0.0.1:${server.address().port}`
})
after(() => server.close())

const newPayment = async (cartItemsSnapshot = '[{"product":1,"quantity":2}]') => {
  const customer = await stripe.customers.create({ email: "buyer@artisankatha.test" })
  return stripe.paymentIntents.create({
    amount: 1000,
    currency: "USD",
    customer: customer.id,
    automatic_payment_methods: { enabled: true },
    metadata: { cartID: 7, cartItemsSnapshot },
  })
}
/** A press of Pay, as Stripe.js sends it: the public key, and the secret of this one payment. */
const CARD = "4242 4242 4242 4242"
const pay = (payment, card = CARD, secret = payment.client_secret) =>
  fetch(`${base}/stripe/v1/payment_intents/${payment.id}/confirm`, {
    method: "POST",
    body: new URLSearchParams({
      key: KEYS.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
      client_secret: secret,
      ...(card === null ? {} : { "payment_method_data[card][number]": card }),
    }),
  })

test("a customer is found again by the email", async () => {
  const email = "found@artisankatha.test"
  assert.deepEqual((await stripe.customers.list({ email })).data, [])
  const { id } = await stripe.customers.create({ email })
  assert.match(id, /^cus_/)
  const { data } = await stripe.customers.list({ email })
  assert.deepEqual(
    data.map((customer) => customer.id),
    [id]
  )
})

test("a payment waits for its card, holds what it was made with, and is paid once a card passes", async () => {
  const payment = await newPayment()
  assert.match(payment.id, /^pi_/)
  assert.ok(payment.client_secret.startsWith(`${payment.id}_secret_`))
  assert.equal(payment.status, "requires_payment_method")
  assert.equal(payment.currency, "usd")
  assert.deepEqual(payment.metadata, {
    cartID: "7",
    cartItemsSnapshot: '[{"product":1,"quantity":2}]',
  })

  const answer = await pay(payment)
  assert.equal(answer.status, 200)
  assert.equal(answer.headers.get("access-control-allow-origin"), "*")
  assert.equal((await answer.json()).status, "succeeded")

  const paid = await stripe.paymentIntents.retrieve(payment.id)
  assert.equal(paid.status, "succeeded")
  assert.equal(paid.amount_received, 1000)
})

test("Stripe's declined card is declined, and the payment still waits", async () => {
  const payment = await newPayment()
  const answer = await pay(payment, "4000 0000 0000 0002")
  assert.equal(answer.status, 402)
  const { error } = await answer.json()
  assert.equal(error.code, "card_declined")
  assert.equal(error.message, "Your card was declined.")
  assert.equal((await stripe.paymentIntents.retrieve(payment.id)).status, "requires_payment_method")
})

test("a payment without a card, and one that is paid already, can't be paid", async () => {
  const payment = await newPayment()
  for (const [card, status] of [
    [null, "requires_payment_method"],
    [CARD, "succeeded"],
    [CARD, "succeeded"],
  ]) {
    const wasPaid = (await stripe.paymentIntents.retrieve(payment.id)).status === "succeeded"
    const answer = await pay(payment, card)
    const { error } = await answer.json()
    const isRefused = card === null || wasPaid
    assert.equal(answer.status, isRefused ? 400 : 200)
    assert.equal(error?.code, isRefused ? "payment_intent_unexpected_state" : undefined)
    assert.equal((await stripe.paymentIntents.retrieve(payment.id)).status, status)
  }
})

test("another payment's secret pays nothing", async () => {
  const [one, other] = [await newPayment(), await newPayment()]
  assert.equal((await pay(one, undefined, other.client_secret)).status, 400)
  assert.equal((await stripe.paymentIntents.retrieve(one.id)).status, "requires_payment_method")
})

// docs.stripe.com/api/metadata: "values up to 500 characters long". The words are the real API's, as
// github.com/payloadcms/payload/issues/19017 gives them.
test("a payment whose metadata holds a value of more than 500 characters is refused", async () => {
  assert.equal((await newPayment("x".repeat(500))).metadata.cartItemsSnapshot.length, 500)
  await assert.rejects(newPayment("x".repeat(501)), {
    statusCode: 400,
    type: "StripeInvalidRequestError",
    message:
      /^Metadata values can have up to 500 characters, but you passed in a value that is 501/,
  })
})

test("a key that isn't the tests' own is refused, so a real one never seems to work", async () => {
  await assert.rejects(stripeWith("sk_test_another").customers.list(), { statusCode: 401 })
})

test("a payment that was never made is missing", async () => {
  await assert.rejects(stripe.paymentIntents.retrieve("pi_none"), { code: "resource_missing" })
})
