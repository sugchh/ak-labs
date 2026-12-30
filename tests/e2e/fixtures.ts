import { randomUUID } from "node:crypto"

import { test as base } from "@playwright/test"

import { FAKES } from "../stack/settings.mjs"
import { adminOf, shopperOf } from "../stack/users.mjs"

export { expect, type Page } from "@playwright/test"

type Users = {
  /** A store owner whom no other case signs in as meanwhile. */
  admin: ReturnType<typeof adminOf>
  /** A shopper with one order, whom no other case signs in as meanwhile. */
  shopper: ReturnType<typeof shopperOf>
  /** A shopper who has just made an account, with no cart, address or order yet. */
  newShopper: { email: string; password: string }
}

/** Playwright's test, with users to sign in as and the fake Stripe.js in place of Stripe's own. */
export const test = base.extend<Users>({
  context: async ({ context }, give) => {
    await context.route("https://js.stripe.com/**", async (route) => {
      const script = await fetch(`${FAKES}/stripe/v3`)
      await route.fulfill({ contentType: "text/javascript", body: await script.text() })
    })
    await give(context)
  },
  // Playwright asks for the braces, even of a fixture that needs no other.
  admin: async ({}, give, { parallelIndex }) => give(adminOf(parallelIndex)),
  shopper: async ({}, give, { parallelIndex }) => give(shopperOf(parallelIndex)),
  newShopper: async ({ request }, give) => {
    const account = { email: `${randomUUID()}@test.com`, password: "not-for-production" }
    const answer = await request.post("/api/users", { data: account })
    if (!answer.ok()) throw new Error(`No account was made: ${answer.status()}`)
    await give(account)
  },
})
