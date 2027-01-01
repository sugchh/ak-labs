import { useCart } from "@payloadcms/plugin-ecommerce/client/react"
import { useEffect, useEffectEvent, useState } from "react"
import { toast } from "sonner"

import { NO_ANSWER } from "@/lib/patience"

type Cart = ReturnType<typeof useCart>["cart"]

/**
 * A press that changes the cart. The shop plugin ends each one alike, whether the store did it, refused it or
 * never heard of it, and only one that worked leaves a new cart behind. So this looks for the new cart, and
 * says that a press came to nothing. It can't tell a refusal from a lost line, so both have the same words.
 */
export function useCartPress(change: () => Promise<void>, done?: () => void) {
  const { cart, isLoading } = useCart()
  const [isWaiting, setIsWaiting] = useState(false)
  /** A press that has ended, by the cart as it was before it. */
  const [ended, setEnded] = useState<{ before: Cart }>()

  const press = async () => {
    setIsWaiting(true)
    await change()
    // React draws these with what the plugin has just made of its cart, so the effect below sees both.
    setIsWaiting(false)
    setEnded({ before: cart })
  }

  const tell = useEffectEvent((before: Cart) => {
    if (cart && cart !== before) done?.()
    else toast.error(NO_ANSWER, { id: "cart" })
  })
  useEffect(() => {
    if (ended) tell(ended.before)
  }, [ended])

  /** `isOff` while another button's press is on its way, since the cart takes one at a time. */
  return { press, isWaiting, isOff: isLoading && !isWaiting }
}
