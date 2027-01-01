"use client"
// Who is signed in is known in the browser alone (lib/header-account.ts).

import type { ReactNode } from "react"

import { StoreLink as Link } from "@/components/layout/store-link"

import { useHeaderAccount, type HeaderAccount } from "@/lib/header-account"
import { headerIcon, headerIconPlace, headerWord } from "@/lib/layout"
import type { OwnLink } from "@/lib/own-pages"

// The header's account link (DESIGN.md, Header icons): the person outline over "Sign in". Signed in, the
// neem disc with the first name's initial over "Account"; for an account with no first name, the outline
// with a neem tick at its shoulder, which leaves the head in view. The mark sits over the icon, so nothing
// in the header moves. Until the store has answered, the place is empty and never the
// outline, so a signed-in shopper is never told they are signed out.
//
// Every page loads this island, so the server draws its icons.
type Icons = Readonly<{ person: ReactNode; tick: ReactNode }>

/**
 * The tick at the outline's shoulder: a 16 px disc in a cotton rim, with a transparent edge that forced
 * colours paint.
 */
const TICK =
  "absolute -right-1.5 -bottom-1 inline-flex size-4 items-center justify-center rounded-pill border border-transparent bg-neem text-cotton ring-2 ring-cotton"
const DISC =
  "inline-flex shrink-0 items-center justify-center rounded-pill border border-transparent bg-neem leading-none font-bold text-cotton"

/** The account's mark: the person outline signed out; signed in, the initial on its disc, or a tick. */
export function AccountMark({
  account,
  disc,
  icons,
}: {
  account: HeaderAccount | null
  /** How large the disc and its letter are where it stands. */
  disc: string
  icons: Icons
}) {
  return account?.initial ? (
    <span aria-hidden="true" className={`${DISC} ${disc}`}>
      {account.initial}
    </span>
  ) : (
    <span className="relative inline-flex shrink-0">
      {icons.person}
      {account ? (
        <span aria-hidden="true" data-slot="account-tick" className={TICK}>
          {icons.tick}
        </span>
      ) : null}
    </span>
  )
}

/** Where the account's link leads: the account signed in, and Sign in signed out. */
export const pathFor = (account: HeaderAccount | null) => (account ? "/account" : "/login")

/** The header's account icon. */
export function AccountLink({ ownLinks, icons }: { ownLinks: readonly OwnLink[]; icons: Icons }) {
  const account = useHeaderAccount()
  if (account === undefined) return <span aria-hidden="true" className={headerIconPlace} />
  if (!ownLinks.includes(pathFor(account))) return null
  const name = account ? "Account" : "Sign in"
  return (
    <Link href={{ pathname: pathFor(account) }} aria-label={name} className={headerIcon}>
      <AccountMark account={account} disc="size-6 text-small" icons={icons} />
      <span aria-hidden="true" className={headerWord}>
        {name}
      </span>
    </Link>
  )
}
