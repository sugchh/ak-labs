import type { Cart, User } from "@/payload-types"

import { checkRole } from "@/access/utilities"
import { answerOf, Refused } from "@/lib/answers"
import { send } from "@/lib/send"
import { untilAnswered } from "@/lib/until-answered"
import { useEcommerce } from "@payloadcms/plugin-ecommerce/client/react"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react"

/** A guest's cart, which no account has yet: whoever holds its secret may open it. */
type GuestCart = Readonly<{ id: string; secret: string }>

/** The guest's cart that this browser keeps for the shop plugin. An account's cart has no secret there. */
function storedCart(): GuestCart | null {
  const [id, secret] = [localStorage.getItem("cart"), localStorage.getItem("cart_secret")]
  return id && secret ? { id, secret } : null
}

/** The account that a cart or an address belongs to, by its number. A guest's cart has none. */
function ownerOf(thing?: { customer?: number | User | null }) {
  const customer = thing?.customer
  return (typeof customer === "object" ? customer?.id : customer) ?? undefined
}

/** Whether a cart is there and nobody's yet. An account has one that isn't, or has taken its products. */
async function isStillGuests({ id, secret }: GuestCart) {
  const asked = new URLSearchParams({ "where[id][equals]": id, depth: "0", secret })
  const { body } = await send<{ docs: Cart[] }>(`carts?${asked}`, { method: "GET" })
  // An answer that is no list says nothing of it.
  return !body?.docs || body.docs.some(({ customer }) => !customer)
}

/** Gives guest's carts to an account, as the plugin does: whole, or into the cart that the account has. */
async function give(carts: GuestCart[], { id: customer, cart }: User) {
  const [first] = cart?.docs ?? []
  let own = first && String(typeof first === "object" ? first.id : first)
  for (const { id, secret } of carts) {
    if (id === own) continue
    const { ok } = await (own
      ? send(`carts/${own}/merge`, { data: { sourceCartID: id, sourceSecret: secret } })
      : send(`carts/${id}?secret=${secret}`, { method: "PATCH", data: { customer } }))
    if (ok) own ??= id
    else if (await isStillGuests({ id, secret })) throw new Refused("The cart is still a guest's")
  }
}

/**
 * Keeps what the shop plugin holds, a cart and addresses, those of whoever is signed in, in whatever order
 * the store answers.
 *
 * The plugin reads them as the page loads, and takes each answer whenever it comes, though somebody has
 * signed in or out since. Its own `onLogin` hands over only a guest's cart that it has read, and forgets the
 * cart's secret before the account has the cart. So the cart is given from here, and the browser keeps it
 * until then.
 */
export function useShopOf(
  user: User | null | undefined,
  setUser: Dispatch<SetStateAction<User | null | undefined>>
) {
  const { addresses, cart, isLoading, onLogin, onLogout, user: shopUser } = useEcommerce()
  // The plugin's `onLogin` from before it had read a cart. It reads the account and the account's cart, and
  // drops the secret. Any later one would hand the cart over by itself.
  const [readAccount] = useState(() => onLogin)
  const [asked, readAgain] = useReducer((times: number) => times + 1, 0)
  const answered = useRef(0)
  const userID = user?.id

  // The one that this browser kept as the page loaded, since the plugin forgets a cart whose read is lost.
  const held = useRef<GuestCart | null>(null)
  useEffect(() => {
    held.current = storedCart()
  }, [])
  const guestCarts = useCallback(() => {
    const [first, stored] = [held.current, storedCart()]
    return [first, stored?.id !== first?.id && stored].filter((each) => !!each)
  }, [])

  // One after the other, since two that give the same cart would put its products in twice.
  const giving = useRef<Promise<unknown>>(Promise.resolve())
  /** Gives the guest's cart, if there is one, to whoever is signed in, and says who that is. */
  const handOver = useCallback(() => {
    const given = giving.current.then(async () => {
      const { body } = await send<{ user: User | null }>("users/me?depth=0", { method: "GET" })
      const me = body?.user ?? null
      if (me) {
        await give(guestCarts(), me)
        held.current = null
      }
      return me
    })
    giving.current = given.catch(() => {})
    return given
  }, [guestCarts])

  /** Makes a guest's cart the account's, and the account's what the plugin holds. */
  const settle = useCallback(async () => {
    const me = await handOver()
    // Another tab may have signed in or out. A sign-in or a sign-out here meanwhile knows better.
    setUser((known) => (known?.id === userID && known?.id !== me?.id ? me : known))
    if (me) await answerOf(readAccount())
  }, [userID, handOver, readAccount, setUser])

  const isGuests = cart !== undefined && ownerOf(cart) === undefined
  useEffect(() => {
    // A press on the cart that is on its way goes first: the cart it is for may be gone after this.
    if (!userID || isLoading) return
    if (asked === answered.current && !isGuests && !held.current) return
    return untilAnswered(settle, () => (answered.current = asked))
  }, [userID, isLoading, asked, isGuests, settle])

  // An answer that was on its way as somebody signed out. It goes before the page shows it.
  const isAnothers = (id?: number) => user !== undefined && id !== undefined && id !== userID
  const holdsAnothers =
    isAnothers(ownerOf(cart)) ||
    // The store gives an admin everybody's addresses, so one of another's says nothing there.
    (!checkRole(["admin"], user) && isAnothers(ownerOf(addresses?.[0]))) ||
    // Not while a guest's cart shows: the plugin would forget that too. The next sign-in mends this.
    (!isGuests && isAnothers(shopUser?.id))
  useLayoutEffect(() => {
    if (!holdsAnothers) return
    held.current ??= storedCart()
    onLogout()
    readAgain()
  }, [holdsAnothers, onLogout])

  // The plugin's read of a cart that is lost last takes the account's cart from the page.
  const hadCart = useRef(false)
  useEffect(() => {
    if (hadCart.current && !cart) readAgain()
    hadCart.current = cart !== undefined
  }, [cart])

  /** Forgets everything of a shopper who has signed out. */
  const forget = useCallback(() => {
    held.current = null
    onLogout()
  }, [onLogout])

  /** Before a sign-out: a cart that the account doesn't have yet goes to it, since nobody can give it after. */
  const settleLast = useCallback(async () => {
    if (guestCarts().length > 0 && (await handOver().catch(() => null))) forget()
  }, [guestCarts, handOver, forget])

  return { readAgain, settle, settleLast, forget }
}
