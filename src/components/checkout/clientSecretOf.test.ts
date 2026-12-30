import { expect, test } from "vitest"

import { clientSecretOf } from "./clientSecretOf"

test("Stripe's form gets the secret that the payment came with", () => {
  expect(clientSecretOf({ clientSecret: "pi_1_secret_2", message: "ok" })).toBe("pi_1_secret_2")
})

test("a payment that came with no secret shows no form", () => {
  // What the shop plugin answers when Stripe gave it none.
  expect(clientSecretOf({ clientSecret: "", message: "ok" })).toBeUndefined()
  expect(clientSecretOf({ message: "ok" })).toBeUndefined()
  expect(clientSecretOf(null)).toBeUndefined()
})
