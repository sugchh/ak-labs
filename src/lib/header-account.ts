import { useEffect, useState } from "react"

// Who is signed in, for the header and the menu of every page. A page is drawn once for everybody and
// kept, so it can't hold a shopper's name: the browser asks for it once the page is there. Step 8 builds
// the accounts, and gives them a first name of its own.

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

/** Asks once a page, whichever part asks first. A read that fails shows Sign in, as signed out does. */
const readAccount = () =>
  (asked ??= fetch("/api/users/me?depth=0", { credentials: "same-origin" })
    .then(async (answer) => accountOf(answer.ok ? (await answer.json()).user : null))
    .catch(() => null))

/** The signed-in shopper, null when nobody is, and undefined until the store has answered. */
export function useHeaderAccount(): HeaderAccount | null | undefined {
  const [account, setAccount] = useState<HeaderAccount | null>()
  useEffect(() => {
    let isShown = true
    void readAccount().then((read) => {
      if (isShown) setAccount(read)
    })
    return () => {
      isShown = false
    }
  }, [])
  return account
}
