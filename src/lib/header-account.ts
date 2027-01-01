import { useEffect, useState } from "react"

import { untilAnswered } from "@/lib/until-answered"
import { WHO_IS_SIGNED_IN } from "@/lib/who-is-signed-in"

// Who is signed in, for the header and the menu of every page. A page is drawn once for everybody and
// kept, so it can't hold a shopper's name: the browser asks for it as the page starts to load, and this
// takes the answer once its scripts run. Step 8 builds the accounts, and gives them a first name of its own.

/** What the frame shows of the signed-in shopper: the first name and its initial, or neither. */
export type HeaderAccount = Readonly<{ initial: string | null; firstName: string | null }>

/** The first letter of a name as a reader sees it, a whole grapheme, capitalised; null for none. */
function initialOf(name: string): string | null {
  const [first] = new Intl.Segmenter("en-IN", { granularity: "grapheme" }).segment(name)
  return first ? first.segment.toLocaleUpperCase("en-IN") : null
}

/** The account that Payload's own answer names: null signed out. */
export function accountOf(user: { name?: string | null } | null | undefined): HeaderAccount | null {
  if (!user) return null
  const [firstName = ""] = user.name?.trim().split(/\s+/) ?? []
  return { initial: initialOf(firstName), firstName: firstName || null }
}

let asked: Promise<HeaderAccount | null> | undefined

/** Asks once a page, whichever part asks first, and once more after a question that got no answer. */
const readAccount = () =>
  (asked ??= fetch(WHO_IS_SIGNED_IN, { credentials: "same-origin" })
    .then(async (answer) => {
      if (!answer.ok) throw new Error("The store couldn't say who is signed in")
      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Payload's own answer about whoever is signed in
      const { user } = (await answer.json()) as { user: { name?: string | null } | null }
      return accountOf(user)
    })
    .catch((error: unknown) => {
      asked = undefined
      throw error
    }))

// A browser can bring the page back from memory as it was left, its scripts and all, and somebody may have signed
// out or in since. This forgets the answer before any part hears of it and asks again.
if (typeof window !== "undefined")
  addEventListener("pageshow", ({ persisted }) => {
    if (persisted) asked = undefined
  })

/** The signed-in shopper, null when nobody is, and undefined until the store has answered. */
export function useHeaderAccount(): HeaderAccount | null | undefined {
  const [account, setAccount] = useState<HeaderAccount | null>()
  useEffect(() => {
    let stop = untilAnswered(readAccount, setAccount)
    const onShow = ({ persisted }: PageTransitionEvent) => {
      if (!persisted) return
      stop()
      setAccount(undefined)
      stop = untilAnswered(readAccount, setAccount)
    }
    addEventListener("pageshow", onShow)
    return () => {
      stop()
      removeEventListener("pageshow", onShow)
    }
  }, [])
  return account
}
