import { sql, type PostgresAdapter } from "@payloadcms/db-postgres"
import type { CollectionOverride } from "@payloadcms/plugin-ecommerce/types"
import {
  NotFound,
  type Access,
  type CollectionBeforeChangeHook,
  type CollectionBeforeOperationHook,
  type Endpoint,
  type Payload,
} from "payload"

import { checkRole } from "@/access/utilities"
import type { Cart, Product, User, Variant } from "@/payload-types"

const idOf = (thing: number | User | Product | Variant | null | undefined) =>
  typeof thing === "object" ? thing?.id : thing

/**
 * Lets nobody name another's account as the owner of a cart, but for an admin. The newest cart of an account
 * is the one that it opens, so a stranger would choose what that shopper buys.
 */
const ofOwnAccount =
  (access: Access<Cart> | undefined): Access<Cart> =>
  (args) => {
    const { user } = args.req
    const customer = args.data?.customer
    // Whatever isn't the account's own number names another's, or nobody's that the store knows.
    const isOwn = user != null && String(idOf(customer)) === String(user.id)
    return customer == null || isOwn || checkRole(["admin"], user)
      ? (access?.(args) ?? false)
      : false
  }

/**
 * Has a change to a cart wait until the one before it is saved. Payload reads a cart, and then writes the whole
 * of it back. So a product that was added just as the cart went to an account was lost, or took the cart from
 * the account again. Payload opens the transaction before this, and its end frees the cart.
 *
 * A change that waits keeps one of the store's ten connections to the database. So it is refused after a while,
 * which ends its transaction, or changes sent one upon the other could keep them all.
 */
const oneAtATime: CollectionBeforeOperationHook = async ({ args, req }) => {
  // A change to one cart names it, and what to save.
  if (!("id" in args && "data" in args)) return
  // Postgres counts its carts with such a number. What any other address names is for Payload to answer.
  if (!/^\d{1,9}$/.test(String(args.id))) return
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- payload.config.ts gives Postgres
  const { sessions } = req.payload.db as unknown as PostgresAdapter
  const transaction = sessions[String(await req.transactionID)]?.db
  await transaction?.execute(sql`set local lock_timeout = '3s'`)
  await transaction?.execute(sql`select id from carts where id = ${args.id} for update`)
}

/** The same thing, but for what it gives of its own. The thing itself stays as it is. */
function withOwn<Thing extends object>(thing: Thing, own: Partial<Thing>): Thing {
  const names = Object.entries(own).map(([name, value]) => [name, { value }] as const)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- what Object.create gives has all that the thing has
  return Object.create(thing, Object.fromEntries(names)) as Thing
}

/**
 * Has one of the plugin's hooks look up a product in the change's own transaction. By itself it looks for the
 * price by a second connection to the database, while the change keeps its first. Ten changes at one moment
 * took all ten that way, and waited for an eleventh for ever, as did each page of the store.
 */
const byOneConnection =
  (hook: CollectionBeforeChangeHook<Cart>): CollectionBeforeChangeHook<Cart> =>
  (args): unknown => {
    const { payload } = args.req
    const findByID: Payload["findByID"] = (asked) => payload.findByID({ ...asked, req: args.req })
    const inTransaction = withOwn(payload, { findByID })
    return hook({ ...args, req: withOwn(args.req, { payload: inTransaction }) })
  }

/** Marks the request that puts a guest's cart into an account's, for the hook that saves the two as one. */
const marked = (endpoint: Endpoint): Endpoint => ({
  ...endpoint,
  handler: (req) => {
    req.context["isMerge"] = true
    return endpoint.handler(req)
  },
})

/**
 * Takes out of a cart each product and option that the store owner deleted or put in the trash. The plugin
 * looks each one up for the sum, and would refuse the whole cart for one that it doesn't find. A shopper who
 * puts one in, or asks for more of it, is refused, or the page would say that it is in the cart.
 */
const withoutGone: CollectionBeforeChangeHook<Cart> = async ({ data, originalDoc, req }) => {
  const { items } = data
  if (!items?.length) return data
  const idsIn = (field: "product" | "variant") =>
    items.map((line) => idOf(line[field])).filter((id) => id != null)
  const asked = { depth: 0, pagination: false, req } as const
  const [products, options] = [
    await req.payload.find({
      collection: "products",
      where: { id: { in: idsIn("product") } },
      select: { enableVariants: true },
      ...asked,
    }),
    await req.payload.find({
      collection: "variants",
      where: { id: { in: idsIn("variant") } },
      select: {},
      ...asked,
    }),
  ]
  const isLeft = ({ product, variant }: NonNullable<Cart["items"]>[number]) => {
    const found = products.docs.find(({ id }) => id === idOf(product))
    if (!found) return false
    const option = idOf(variant)
    // Postgres empties the place of an option that is deleted for good, and no such product is sold without one.
    return option == null ? !found.enableVariants : options.docs.some(({ id }) => id === option)
  }
  const isAskedFor = ({ id, quantity }: NonNullable<Cart["items"]>[number]) =>
    quantity > (originalDoc?.items?.find((line) => line.id === id)?.quantity ?? 0)
  const gone = items.filter((line) => !isLeft(line))
  if (!req.context["isMerge"] && gone.some(isAskedFor)) throw new NotFound(req.t)
  return { ...data, items: items.filter(isLeft) }
}

/**
 * A guest's secret opens the cart to whoever holds it, so it goes once an account has the cart. The plugin's
 * page asks for that too, and the plugin's own field access drops what it asks.
 */
const withoutSecretOfAccounts: CollectionBeforeChangeHook<Cart> = ({ data }) =>
  data.customer ? { ...data, secret: null } : data

/** The shop plugin's carts, with what the store asks of one besides. */
export const CartsCollection: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  access: {
    ...defaultCollection.access,
    create: ofOwnAccount(defaultCollection.access?.create),
    update: ofOwnAccount(defaultCollection.access?.update),
  },
  endpoints: (defaultCollection.endpoints || []).map((endpoint) =>
    endpoint.path === "/:id/merge" ? marked(endpoint) : endpoint
  ),
  hooks: {
    ...defaultCollection.hooks,
    beforeOperation: [...(defaultCollection.hooks?.beforeOperation ?? []), oneAtATime],
    beforeChange: [
      withoutGone,
      ...(defaultCollection.hooks?.beforeChange ?? []).map(byOneConnection),
      withoutSecretOfAccounts,
    ],
  },
})
