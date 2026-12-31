import { randomUUID } from "node:crypto"

import { expect, test as base, type Page } from "@playwright/test"

import { FAKES } from "../stack/settings.mjs"
import { adminOf, shopperOf } from "../stack/users.mjs"

export { expect, type Page }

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

/** Signs in without the form, for a case that isn't about it. The page has to load after it. */
export const signIn = async (
  page: Page,
  { email, password }: { email: string; password: string }
) => expect(await page.request.post("/api/users/login", { data: { email, password } })).toBeOK()

/**
 * The two ways in which a phone's Back closes what is open (lib/close-on-back.ts), and what makes the browser
 * one that goes this way: Chrome has a CloseWatcher, and Safari on an iPhone has only its history.
 */
export const WAYS_BACK = {
  "a history step": (page: Page) =>
    page.addInitScript(() => delete (window as { CloseWatcher?: unknown }).CloseWatcher),
  "a CloseWatcher": () => Promise.resolve(),
}
