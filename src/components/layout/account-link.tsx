"use client"
// Who is signed in is known in the browser alone (lib/header-account.ts).

import { CheckIcon, UserRoundIcon } from "lucide-react"
import { StoreLink as Link } from "@/components/layout/store-link"

import { useHeaderAccount, type HeaderAccount } from "@/lib/header-account"
import { headerIcon, headerIconPlace } from "@/lib/layout"

// The header's account link (DESIGN.md, Header icons): the person outline, named "Sign in". Signed in,
// the neem disc with the first name's initial, named "Account"; for an account with no first name, the
// outline with a neem tick at its shoulder, which leaves the head in view. The mark sits over the icon,
// so nothing in the header moves. Until the store has answered, the place is empty and never the
// outline, so a signed-in shopper is never told they are signed out.

/** The tick at the outline's shoulder: a 16 px disc with a transparent edge that forced colours paint. */
const TICK =
  "absolute -right-1 -bottom-1 inline-flex size-4 items-center justify-center rounded-pill border border-transparent bg-neem text-cotton"

/** The account's mark: the person outline signed out; signed in, the initial or a tick. */
export function AccountMark({ account }: { account: HeaderAccount | null }) {
  return account?.initial ? (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-pill border border-transparent bg-neem text-body leading-none font-bold text-cotton"
    >
      {account.initial}
    </span>
  ) : (
    <span className="relative inline-flex shrink-0">
      <UserRoundIcon size={24} className="size-6" focusable="false" />
      {account ? (
        <span aria-hidden="true" data-slot="account-tick" className={TICK}>
          <CheckIcon size={10} strokeWidth={4} className="size-2.5" focusable="false" />
        </span>
      ) : null}
    </span>
  )
}

/** Where the account's link leads: the account signed in, and Sign in signed out. */
const pathFor = (account: HeaderAccount | null) => (account ? "/account" : "/login")

/** The header's account icon. */
export function AccountLink({ pages }: { pages: readonly string[] }) {
  const account = useHeaderAccount()
  if (account === undefined) return <span aria-hidden="true" className={headerIconPlace} />
  if (!pages.includes(pathFor(account))) return null
  return (
    <Link
      href={{ pathname: pathFor(account) }}
      aria-label={account ? "Account" : "Sign in"}
      className={headerIcon}
    >
      <AccountMark account={account} />
    </Link>
  )
}

/** 48 px, khadi under the pointer, its focus line inside. */
const ROW =
  "focus-inset flex min-h-12 items-center gap-3 px-5 text-body text-kajal no-underline hover:bg-khadi"

/**
 * The menu's first row, over a 1 px jute rule above the navigation: 4 px under the top row and 12 px over
 * the rule, with the navigation 8 px under it. Signed out, "Sign in" with the person icon. Signed in, the
 * header's mark beside the first name, or "Your account" for an account with none, over what the account
 * holds. Until the store has answered it is empty at its height.
 */
export function MenuAccount({ pages }: { pages: readonly string[] }) {
  const account = useHeaderAccount()
  if (account !== undefined && !pages.includes(pathFor(account))) return null
  return (
    <div className="mt-1 mb-2 border-b-1 border-jute pb-3">
      {account === undefined ? <div className="min-h-12" /> : <AccountRow account={account} />}
    </div>
  )
}

/** The menu's row of the account. Exported for the test, which draws each of its states. */
export function AccountRow({ account }: { account: HeaderAccount | null }) {
  return account ? (
    <Link href={{ pathname: pathFor(account) }} className={ROW}>
      <AccountMark account={account} />
      <span className="flex min-w-0 flex-col">
        <span className="font-bold">{account.firstName ?? "Your account"}</span>
        <span className="text-small text-dust">Your orders, addresses and details</span>
      </span>
    </Link>
  ) : (
    <Link href={{ pathname: pathFor(account) }} className={`${ROW} font-medium`}>
      <UserRoundIcon size={20} className="size-5 shrink-0" focusable="false" />
      Sign in
    </Link>
  )
}
