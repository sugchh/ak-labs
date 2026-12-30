// The fake Stripe: the calls that the template's shop plugin and its checkout make, and no more. What
// it answers follows Stripe's API reference (docs.stripe.com/api) for customers and payment intents,
// docs.stripe.com/error-codes for a payment that can't be paid now, and docs.stripe.com/testing for the
// card that is declined. It goes with Stripe, at step 11.
import { randomBytes } from "node:crypto"
import { readFileSync } from "node:fs"
import { text } from "node:stream/consumers"

import { KEYS } from "../../stack/settings.mjs"

const DECLINED = "4000000000000002"
/** The most characters that one value of the metadata holds: docs.stripe.com/api/metadata. */
const LONGEST_VALUE = 500
const STRIPE_JS = readFileSync(new URL("stripe-js.js", import.meta.url), "utf8")

const customers = new Map()
const payments = new Map()
const idOf = (kind) => `${kind}_fake${randomBytes(9).toString("hex")}`
const now = () => Math.floor(Date.now() / 1000)

/** The entries of a form's group, as in metadata[cartID]=7. */
const groupOf = (form, name) =>
  Object.fromEntries(
    [...form]
      .filter(([key]) => key.startsWith(`${name}[`))
      .map(([key, value]) => [key.slice(name.length + 1, -1), value])
  )

/** An answer of Stripe's own form for what it refuses. */
const refusal = (status, error) => [status, { error: { type: "invalid_request_error", ...error } }]

function createCustomer(form) {
  const customer = { id: idOf("cus"), object: "customer", email: form.get("email"), created: now() }
  customers.set(customer.id, customer)
  return [200, customer]
}

function listCustomers(query) {
  const email = query.get("email")
  const data = [...customers.values()].filter((each) => !email || each.email === email).reverse()
  return [200, { object: "list", url: "/v1/customers", has_more: false, data }]
}

function createPayment(form) {
  const metadata = groupOf(form, "metadata")
  const long = Object.values(metadata).find((value) => value.length > LONGEST_VALUE)
  if (long) {
    const message = `Metadata values can have up to ${LONGEST_VALUE} characters, but you passed in a value that is ${long.length} characters. Invalid value: ${long}`
    return refusal(400, { message })
  }
  const id = idOf("pi")
  const payment = {
    id,
    object: "payment_intent",
    amount: Number(form.get("amount")),
    amount_received: 0,
    client_secret: `${id}_secret_${randomBytes(9).toString("hex")}`,
    created: now(),
    currency: form.get("currency").toLowerCase(),
    customer: form.get("customer"),
    livemode: false,
    metadata,
    status: "requires_payment_method",
  }
  payments.set(id, payment)
  return [200, payment]
}

/** A press of Pay in a browser, which holds the public key and this one payment's secret. */
function confirmPayment(payment, form) {
  if (form.get("client_secret") !== payment.client_secret) {
    return refusal(400, {
      code: "payment_intent_invalid_parameter",
      message: "The client_secret provided does not match the client_secret of this PaymentIntent.",
    })
  }
  const card = form.get("payment_method_data[card][number]")?.replaceAll(" ", "")
  if (!card || payment.status === "succeeded") {
    const why = card ? "it has already succeeded" : "it's missing a payment method"
    const message = `You cannot confirm this PaymentIntent because ${why}.`
    return refusal(400, { code: "payment_intent_unexpected_state", message })
  }
  if (card === DECLINED) {
    const error = { type: "card_error", code: "card_declined", message: "Your card was declined." }
    return refusal(402, { ...error, decline_code: "generic_decline" })
  }
  payment.status = "succeeded"
  payment.amount_received = payment.amount
  return [200, payment]
}

function answerCall(method, route, form, query) {
  if (route === "customers") return method === "POST" ? createCustomer(form) : listCustomers(query)
  if (route === "payment_intents" && method === "POST") return createPayment(form)
  const [, id, confirm] = /^payment_intents\/(\w+)(\/confirm)?$/.exec(route) ?? []
  if (!id) return refusal(404, { message: `Unrecognized request URL (${method}: /v1/${route}).` })
  const payment = payments.get(id)
  if (!payment) {
    const message = `No such payment_intent: '${id}'`
    return refusal(404, { code: "resource_missing", param: "intent", message })
  }
  return confirm ? confirmPayment(payment, form) : [200, payment]
}

export async function stripe(request, response, url) {
  if (url.pathname === "/stripe/v3") {
    response.writeHead(200, { "content-type": "text/javascript; charset=utf-8" })
    return response.end(STRIPE_JS.replaceAll("__FAKE__", `http://${request.headers.host}/stripe`))
  }
  const form = new URLSearchParams(await text(request))
  const route = url.pathname.slice("/stripe/v1/".length)
  // The store's server sends the secret key as a header, and Stripe.js the public one in its form.
  const isKnown = route.endsWith("/confirm")
    ? form.get("key") === KEYS.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
    : request.headers.authorization === `Bearer ${KEYS.STRIPE_SECRET_KEY}`
  const [status, body] = isKnown
    ? answerCall(request.method, route, form, url.searchParams)
    : refusal(401, { message: "Invalid API Key provided." })
  response.writeHead(status, {
    "content-type": "application/json",
    "access-control-allow-origin": "*",
  })
  response.end(JSON.stringify(body))
}
