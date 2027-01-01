import config from "@payload-config"
import { drizzle } from "@payloadcms/db-postgres/drizzle/node-postgres"
import { getPayload, type Payload } from "payload"
import { beforeAll, describe, expect, it } from "vitest"

import { GET, PATCH, POST } from "@/app/(payload)/api/[...slug]/route"

import { call } from "./call"

// What the store lets a browser do with a cart, by the requests that the shop plugin and
// providers/Auth/useShopOf.ts send.
const context = { disableRevalidate: true }
let payload: Payload

type Person = { id: number; token: string }
/** Makes an account, and signs it in. The first one of a store is its admin. */
async function person(name: string): Promise<Person> {
  const data = { email: `${name}@artisankatha.test`, password: "not-for-production" }
  const { id } = await payload.create({ collection: "users", data })
  return { id, token: (await call(POST, "users/login", { body: data })).body.token }
}
let owner: Person
let asha: Person
let bina: Person

let made = 0
const product = async (more: object = {}) => {
  made += 1
  const data = {
    title: `Product ${made}`,
    slug: `product-${made}`,
    _status: "published" as const,
    inventory: 9,
    priceInUSDEnabled: true,
    priceInUSD: 100,
    layout: [],
    ...more,
  }
  return (await payload.create({ collection: "products", data, context })).id
}

type Line = { product: number; variant?: number; quantity: number }
const one = (id: number): Line => ({ product: id, quantity: 1 })
const save = (items: Line[], more: object = {}, token?: string) =>
  call(POST, "carts", { body: { currency: "USD", items, ...more }, token })
/** A cart of somebody who isn't signed in, and the secret that opens it. */
async function guests(items: Line[]) {
  const { status, body } = await save(items)
  expect(status).toBe(201)
  const { id, secret } = body.doc as { id: number; secret: string }
  return { id, secret, address: `carts/${id}?secret=${secret}` }
}
const inCart = async (id: number) => {
  const { items, subtotal } = await payload.findByID({ collection: "carts", id, depth: 0 })
  return { products: items?.map((line) => line.product), subtotal }
}

beforeAll(async () => {
  payload = await getPayload({ config })
  owner = await person("owner")
  asha = await person("asha")
  bina = await person("bina")
})

// The newest cart of an account is the one that it opens, so whoever could name another's account on a cart
// of theirs would choose what that shopper buys.
describe("the owner of a cart", () => {
  it("is never an account that whoever saves it isn't signed in to", async () => {
    const theirs = { customer: asha.id }
    const guest = await guests([one(await product())])
    const { body } = await save([], { customer: bina.id }, bina.token)
    const answers = [
      await save([], theirs),
      await save([], theirs, bina.token),
      await save([], { customer: String(asha.id) }, bina.token),
      await save([], { customer: { id: asha.id } }, bina.token),
      await save([], { customer: [asha.id] }, bina.token),
      await save([], { customer: { value: asha.id } }),
      await call(PATCH, guest.address, { body: theirs }),
      await call(PATCH, guest.address, { body: theirs, token: bina.token }),
      await call(PATCH, `carts/${body.doc.id}`, { body: theirs, token: bina.token }),
      await call(PATCH, "carts?where[id][exists]=true", { body: theirs, token: bina.token }),
    ]
    expect(answers.map(({ status }) => status)).toEqual(answers.map(() => 403))
    const { totalDocs } = await payload.count({
      collection: "carts",
      where: { customer: { equals: asha.id } },
    })
    expect(totalDocs).toBe(0)
  })

  it("isn't asked for a cart that no address names", async () => {
    for (const id of ["none", "1%27"]) {
      const answer = await call(PATCH, `carts/${id}`, { body: {}, token: bina.token })
      expect(answer.status, id).toBeLessThan(500)
    }
  })

  it("is the account that somebody is signed in to, for a new cart and for the one from before the sign-in", async () => {
    const guest = await guests([one(await product())])
    const given = await call(PATCH, guest.address, {
      body: { customer: asha.id },
      token: asha.token,
    })
    expect(given.status).toBe(200)
    expect(given.body.doc.customer.id).toBe(asha.id)
    expect((await save([], { customer: asha.id }, asha.token)).status).toBe(201)
    // The secret opens it for nobody any more.
    expect((await call(GET, guest.address)).status).toBe(404)
  })

  // BAG-18: a page gives the cart to the account as soon as it knows who is signed in, whatever is pressed then.
  it("is the account, and the cart holds every product, where one is added as it is given", async () => {
    const [product1, customer] = [await product(), asha.id]
    for (let round = 0; round < 10; round += 1) {
      const guest = await guests([one(product1)])
      const item = { item: { product: product1 }, secret: guest.secret }
      const [added, given] = await Promise.all([
        call(POST, `carts/${guest.id}/add-item`, { body: item, token: asha.token }),
        call(PATCH, guest.address, { body: { customer }, token: asha.token }),
      ])
      expect([added.status, given.status]).toEqual([200, 200])
      const cart = await payload.findByID({ collection: "carts", id: guest.id, depth: 0 })
      expect([cart.customer, cart.items?.[0]?.quantity]).toEqual([customer, 2])
    }
  })

  it("is whoever the store owner says", async () => {
    const { status, body } = await save([], { customer: bina.id }, owner.token)
    expect(status).toBe(201)
    const moved = { customer: asha.id }
    expect(
      (await call(PATCH, `carts/${body.doc.id}`, { body: moved, token: owner.token })).status
    ).toBe(200)
  })
})

// BAG-13 and BAG-18: the plugin looks each product up as it saves a cart, and refused the whole of it for one
// that is gone.
describe("a product that the store owner took away", () => {
  const trash = (collection: "products" | "variants", id: number) =>
    payload.update({ collection, id, data: { deletedAt: new Date().toISOString() }, context })
  const remove = (collection: "products" | "variants", id: number) =>
    payload.delete({ collection, id, context })
  const WAYS = { "is in the trash": trash, "is deleted for good": remove }

  /** A product that is sold as options, and one of them. */
  async function withOption() {
    const kind = await payload.create({
      collection: "variantTypes",
      data: { name: `size-${made}`, label: "Size" },
    })
    const choice = await payload.create({
      collection: "variantOptions",
      data: { label: "Large", value: `large-${made}`, variantType: kind.id },
    })
    const id = await product({ enableVariants: true, variantTypes: [kind.id] })
    const data = {
      product: id,
      options: [choice.id],
      _status: "published" as const,
      inventory: 9,
      priceInUSDEnabled: true,
      priceInUSD: 300,
    }
    const option = await payload.create({ collection: "variants", data, context })
    return { product: id, variant: option.id, quantity: 1 }
  }

  for (const [how, takeAway] of Object.entries(WAYS)) {
    it(`leaves a guest's cart as it goes to an account, when it ${how}`, async () => {
      const [stays, goes] = [await product(), await product()]
      const guest = await guests([one(stays), one(goes)])
      await takeAway("products", goes)
      const { id, token } = await person(`first-${made}`)
      const given = await call(PATCH, guest.address, { body: { customer: id }, token })
      expect(given.status).toBe(200)
      expect(await inCart(guest.id)).toEqual({ products: [stays], subtotal: 100 })
    })

    it(`leaves both carts as they become one, when it ${how}`, async () => {
      const [mine, theirs, gone, lost] = [
        await product(),
        await product(),
        await product(),
        await product(),
      ]
      const { id, token } = await person(`second-${made}`)
      const own = await save([one(mine), one(gone)], { customer: id }, token)
      const guest = await guests([one(theirs), one(lost)])
      await takeAway("products", gone)
      await takeAway("products", lost)
      const merged = await call(POST, `carts/${own.body.doc.id}/merge`, {
        body: { sourceCartID: guest.id, sourceSecret: guest.secret },
        token,
      })
      expect([merged.status, merged.body.success]).toEqual([200, true])
      expect(await inCart(own.body.doc.id)).toEqual({ products: [mine, theirs], subtotal: 200 })
    })

    it(`leaves a cart with its option, when that ${how}`, async () => {
      const [stays, sized] = [await product(), await withOption()]
      const guest = await guests([one(stays), sized])
      expect(await inCart(guest.id)).toEqual({
        products: [stays, sized.product],
        subtotal: 400,
      })
      await takeAway("variants", sized.variant)
      // Any save does it, as a press on the cart is one.
      expect((await call(PATCH, guest.address, { body: { currency: "USD" } })).status).toBe(200)
      expect(await inCart(guest.id)).toEqual({ products: [stays], subtotal: 100 })
    })

    // A page that stood open from before still offers it, and has to hear that it can't be had.
    it(`is refused to whoever puts it in a cart, or asks for more of it, when it ${how}`, async () => {
      const [stays, goes, held] = [await product(), await product(), await product()]
      const guest = await guests([one(stays), one(held)])
      await takeAway("products", goes)
      const add = (item: object) =>
        call(POST, `carts/${guest.id}/add-item`, { body: { item, secret: guest.secret } })
      expect((await add({ product: goes })).status).toBe(404)
      expect((await save([one(goes)])).status).toBe(404)
      expect(await inCart(guest.id)).toEqual({ products: [stays, held], subtotal: 200 })
      // A page that holds the cart from before.
      const { items } = await payload.findByID({ collection: "carts", id: guest.id, depth: 0 })
      await takeAway("products", held)
      const more = { itemID: items!.at(-1)!.id, quantity: { $inc: 1 }, secret: guest.secret }
      expect((await call(POST, `carts/${guest.id}/update-item`, { body: more })).status).toBe(404)
      // What the cart holds besides can still be changed, and the line goes with that.
      expect((await add({ product: stays })).status).toBe(200)
      expect(await inCart(guest.id)).toEqual({ products: [stays], subtotal: 200 })
    })
  }
})

// A change that waits for ever keeps its connection to the database, and once all ten are kept, every page that
// reads the database waits too.
describe("many changes to one cart", () => {
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
  /** Sends that many, and gives the status of each answer. */
  const press = async (guest: { id: number; secret: string }, times: number, apart = 0) => {
    const item = { item: { product: await product() }, secret: guest.secret }
    const answers = Array.from({ length: times }, async (_, at) => {
      await wait(at * apart)
      return (await call(POST, `carts/${guest.id}/add-item`, { body: item })).status
    })
    return Promise.all(answers)
  }

  it.each([
    [20, "at one moment", 0],
    [20, "5 ms apart", 5],
    // More than wait for the cart at once, and for a connection.
    [60, "at one moment", 0],
  ])("are all saved: %i %s", { timeout: 20_000 }, async (times, _, apart) => {
    const guest = await guests([one(await product())])
    const answers = await press(guest, times, apart)
    expect(answers).toEqual(answers.map(() => 200))
  })

  it("make as many carts, each with a product", { timeout: 20_000 }, async () => {
    const items = [one(await product())]
    const answers = await Promise.all(Array.from({ length: 20 }, () => save(items)))
    expect(answers.map(({ status }) => status)).toEqual(answers.map(() => 201))
  })

  it("are refused in time while one before them doesn't end, and the store goes on", async () => {
    const guest = await guests([one(await product())])
    const { $client: other } = drizzle(process.env.DATABASE_URL!)
    const endless = await other.connect()
    try {
      await endless.query("begin")
      await endless.query("select id from carts where id = $1 for update", [guest.id])
      const asked = Date.now()
      // Ten keep a connection and wait for the cart. Ten take theirs after them, and the rest get none in time.
      const answers = await press(guest, 40)
      expect(answers).toEqual(answers.map(() => 500))
      // A shopper's page gives up after ten seconds, and couldn't say why then.
      expect(Date.now() - asked).toBeLessThan(10_000)
      // Each has given its connection back, though the cart is still held.
      const reads = await Promise.all(Array.from({ length: 20 }, () => call(GET, guest.address)))
      expect(reads.map(({ status }) => status)).toEqual(reads.map(() => 200))
    } finally {
      await endless.query("rollback")
      endless.release()
      await other.end()
    }
    expect(await press(guest, 1)).toEqual([200])
  })
})
