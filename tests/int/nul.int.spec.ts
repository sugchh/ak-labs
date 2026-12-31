import config from "@payload-config"
import { getPayload, type Payload } from "payload"
import { beforeAll, describe, expect, it } from "vitest"

import { sendOrderAccessEmail } from "@/components/forms/FindOrderForm/sendOrderAccessEmail"
import { GET, PATCH, POST } from "@/app/(payload)/api/[...slug]/route"

import { STORE } from "../stack/settings.mjs"

// A NUL character in a form or a search (FRM-40). Postgres refuses one in any text, and nobody types one,
// so the store takes it out. An address with one is src/lib/nul-address.test.ts.
const password = "not-for-production"
const NUL = "\0"
let payload: Payload

const call = async (
  handler: typeof POST,
  route: string,
  { body, token }: { body?: object; token?: string } = {}
) => {
  const url = new URL(`${STORE}/api/${route}`)
  const request = new Request(url, {
    method: handler === GET ? "GET" : handler === PATCH ? "PATCH" : "POST",
    headers: {
      "content-type": "application/json",
      ...(token && { authorization: `JWT ${token}` }),
    },
    body: body && JSON.stringify(body),
  })
  const slug = url.pathname.split("/").slice(2)
  const answer = await handler(request, { params: Promise.resolve({ slug }) })
  return { status: answer.status, body: await answer.json() }
}

describe("a NUL character that is sent to the store", () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
    // The first user of a store is its admin.
    const owner = { email: "owner@artisankatha.test", password }
    await payload.create({ collection: "users", data: owner })
    await payload.create({
      collection: "products",
      data: {
        title: "Kantha runner",
        slug: "kantha-runner",
        _status: "published",
        inventory: 1,
        layout: [],
      },
      // No page is drawn here, so there is none to draw again.
      context: { disableRevalidate: true },
    })
  })

  it("is taken out of what a form saves: an account, its details and an address", async () => {
    const made = await call(POST, "users", {
      body: { email: `asha${NUL}@artisankatha.test`, name: `As${NUL}ha`, password },
    })
    expect(made.status).toBe(201)
    expect(made.body.doc).toMatchObject({ email: "asha@artisankatha.test", name: "Asha" })

    const signedIn = await call(POST, "users/login", {
      body: { email: `asha@artisankatha.test${NUL}`, password },
    })
    expect(signedIn.status).toBe(200)
    const { token } = signedIn.body

    const saved = await call(PATCH, `users/${made.body.doc.id}`, {
      token,
      body: { name: `Asha ${NUL}Sen` },
    })
    expect(saved.status).toBe(200)
    expect(saved.body.doc.name).toBe("Asha Sen")

    const address = await call(POST, "addresses", {
      token,
      body: {
        firstName: "Asha",
        addressLine1: `12 Lake${NUL} Road`,
        city: "Kolkata",
        country: "GB",
      },
    })
    expect(address.status).toBe(201)
    expect(address.body.doc.addressLine1).toBe("12 Lake Road")
  })

  it("is refused in plain words by the form for a password link, and finds no link and no order", async () => {
    const forgot = await call(POST, "users/forgot-password", {
      body: { email: `nobody${NUL}@artisankatha.test` },
    })
    expect(forgot.status).toBe(400)
    expect(forgot.body.errors[0].message).toBe("Take out the hidden character, such as a tab.")
    const reset = await call(POST, "users/reset-password", {
      body: { token: `no-such-link${NUL}`, password },
    })
    expect(reset.status).toBe(403)
    const order = await sendOrderAccessEmail({ email: `asha${NUL}@example.com`, orderID: NUL })
    expect(order).toEqual({ success: true })
  })

  it("is left out of a search, and of a filter in a list", async () => {
    const search = (like: string, key = "title") =>
      payload.find({ collection: "products", where: { or: [{ [key]: { like } }] } })
    expect((await search(`Kan${NUL}tha`)).docs.map(({ title }) => title)).toEqual(["Kantha runner"])
    const { docs } = await payload.find({
      collection: "products",
      where: { slug: { in: [`kantha-runner${NUL}`, NUL] } },
    })
    expect(docs).toHaveLength(1)
    const listed = await call(GET, "products?where[title][equals]=%00")
    expect(listed.status).toBe(200)
    expect(listed.body.docs).toEqual([])
  })
})
