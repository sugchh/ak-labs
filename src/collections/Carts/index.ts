import type { CollectionOverride } from "@payloadcms/plugin-ecommerce/types"
import type { Access, CollectionBeforeChangeHook } from "payload"

import { checkRole } from "@/access/utilities"
import type { Cart, Product, User, Variant } from "@/payload-types"

const idOf = (thing: number | User | Product | Variant | null | undefined) =>
  typeof thing === "object" ? thing?.id : thing

/**
 * Lets nobody name another's account as the owner of a cart, but for an admin. The newest cart of an account
 * is the one that it opens, so a stranger would choose what that shopper buys.
 */
const ofOwnAccount =
  (access: Access<Cart>): Access<Cart> =>
  (args) => {
    const { user } = args.req
    const customer = args.data?.customer
    // Whatever isn't the account's own number names another's, or nobody's that the store knows.
    const isOwn = user != null && String(idOf(customer)) === String(user.id)
    return customer == null || isOwn || checkRole(["admin"], user) ? access(args) : false
  }

/**
 * Takes out of a cart each product and option that the store owner deleted or put in the trash. The plugin
 * looks each one up for the sum, and would refuse the whole cart for one that it doesn't find.
 */
const withoutGone: CollectionBeforeChangeHook<Cart> = async ({ data, req }) => {
  if (!data.items?.length) return data
  const idsIn = (field: "product" | "variant") =>
    data.items!.map((line) => idOf(line[field])).filter((id) => id != null)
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
  return { ...data, items: data.items.filter(isLeft) }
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
    create: ofOwnAccount(defaultCollection.access!.create!),
    update: ofOwnAccount(defaultCollection.access!.update!),
  },
  hooks: {
    ...defaultCollection.hooks,
    beforeChange: [
      withoutGone,
      ...(defaultCollection.hooks?.beforeChange ?? []),
      withoutSecretOfAccounts,
    ],
  },
})
