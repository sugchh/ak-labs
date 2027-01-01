import { getPayload, type Payload } from "payload"
import config from "@/payload.config"

import { describe, it, beforeAll, expect } from "vitest"

let payload: Payload

const password = "not-for-production"

describe("API", () => {
  beforeAll(async () => {
    const payloadConfig = await config
    payload = await getPayload({ config: payloadConfig })
    // The first user of a store is its admin, whatever else it asks for.
    for (const name of ["owner", "asha", "bina"]) {
      const data = { email: `${name}@artisankatha.test`, password }
      await payload.create({ collection: "users", data })
    }
  })

  it("fetches users", async () => {
    const users = await payload.find({ collection: "users", sort: "createdAt" })
    expect(users.docs.map(({ email, roles }) => [email, roles])).toEqual([
      ["owner@artisankatha.test", ["customer", "admin"]],
      ["asha@artisankatha.test", ["customer"]],
      ["bina@artisankatha.test", ["customer"]],
    ])
  })

  it("shows a shopper their own account and nobody else's", async () => {
    const asha = { email: "asha@artisankatha.test", password }
    const { user } = await payload.login({ collection: "users", data: asha })
    const seen = await payload.find({ collection: "users", overrideAccess: false, user })
    expect(seen.docs.map(({ email }) => email)).toEqual([asha.email])
  })

  it("shows a stranger no account at all", async () => {
    await expect(payload.find({ collection: "users", overrideAccess: false })).rejects.toThrow(
      "You are not allowed to perform this action."
    )
  })
})
