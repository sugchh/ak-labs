"use client"
// Who is signed in is known in the browser alone (lib/header-account.ts).

import { CheckIcon, UserRoundIcon } from "lucide-react"
import { StoreLink as Link } from "@/components/layout/store-link"

import { useHeaderAccount, type HeaderAccount } from "@/lib/header-account"
import { headerGlyph, headerIcon, headerIconPlace, headerWord } from "@/lib/layout"
import type { OwnLink } from "@/lib/own-pages"

// The header's account link (DESIGN.md, Header icons): the person outline over "Sign in". Signed in, the
// neem disc with the first name's initial over "Account"; for an account with no first name, the outline
// with a neem tick at its shoulder, which leaves the head in view. The mark sits over the icon, so nothing
// in the header moves. Until the store has answered, the place is empty and never the
// outline, so a signed-in shopper is never told they are signed out.

/**
 * The tick at the outline's shoulder: a 16 px disc in a cotton rim, with a transparent edge that forced
 * colours paint.
 */
const TICK =
  "absolute -right-1.5 -bottom-1 inline-flex size-4 items-center justify-center rounded-pill border border-transparent bg-neem text-cotton ring-2 ring-cotton"
const DISC =
  "inline-flex shrink-0 items-center justify-center rounded-pill border border-transparent bg-neem leading-none font-bold text-cotton"
/** The disc and the outline, by where they stand. */
const MARKS = {
  header: { disc: "size-6 text-small", outline: headerGlyph },
  menu: { disc: "size-8 text-body", outline: "size-6" },
} as const

/** The account's mark: the person outline signed out; signed in, the initial or a tick. */
function AccountMark({
  account,
  place,
}: {
  account: HeaderAccount | null
  place: keyof typeof MARKS
}) {
  return account?.initial ? (
    <span aria-hidden="true" className={`${DISC} ${MARKS[place].disc}`}>
      {account.initial}
    </span>
  ) : (
    <span className="relative inline-flex shrink-0">
      <UserRoundIcon size={24} className={MARKS[place].outline} focusable="false" />
      {account ? (
        <span aria-hidden="true" data-slot="account-tick" className={TICK}>
          <CheckIcon size={10} className="size-2.5" focusable="false" />
        </span>
      ) : null}
    </span>
  )
}

/** Where the account's link leads: the account signed in, and Sign in signed out. */
const pathFor = (account: HeaderAccount | null) => (account ? "/account" : "/login")

/** The header's account icon. */
export function AccountLink({ ownLinks }: { ownLinks: readonly OwnLink[] }) {
  const account = useHeaderAccount()
  if (account === undefined) return <span aria-hidden="true" className={headerIconPlace} />
  if (!ownLinks.includes(pathFor(account))) return null
  const name = account ? "Account" : "Sign in"
  return (
    <Link href={{ pathname: pathFor(account) }} aria-label={name} className={headerIcon}>
      <AccountMark account={account} place="header" />
      <span aria-hidden="true" className={headerWord}>
        {name}
      </span>
    </Link>
  )
}

/** 48 px, cloth under a pointer and khadi under a press, its focus line inside. */
const ROW =
  "focus-inset flex min-h-12 items-center px-[20px] text-body text-kajal no-underline transition-colors over:bg-cloth pressed:bg-khadi"

/**
 * The menu's first row, over a 1 px jute rule above the navigation: 4 px under the top row and 12 px over
 * the rule, with the navigation 8 px under it. Signed out, "Sign in" with the person icon. Signed in, the
 * header's mark beside the first name over "Your account", or for an account with none beside "Your account"
 * over what the account holds. Until the store has answered it is empty at its height.
 */
export function MenuAccount({ ownLinks }: { ownLinks: readonly OwnLink[] }) {
  const account = useHeaderAccount()
  if (account !== undefined && !ownLinks.includes(pathFor(account))) return null
  return (
    <div className="mt-1 mb-2 border-b-1 border-jute pb-3">
      {account === undefined ? <div className="min-h-12" /> : <AccountRow account={account} />}
    </div>
  )
}

function AccountRow({ account }: { account: HeaderAccount | null }) {
  return account ? (
    <Link
      href={{ pathname: pathFor(account) }}
      className={`${ROW} ${account.firstName ? "gap-3" : "gap-3.5"}`}
    >
      <AccountMark account={account} place="menu" />
      <span className="flex min-w-0 flex-col">
        <span className="font-bold">{account.firstName ?? "Your account"}</span>
        <span className="text-small font-medium text-dust">
          {account.firstName ? "Your account" : "Your orders, addresses and details"}
        </span>
      </span>
    </Link>
  ) : (
    <Link href={{ pathname: pathFor(account) }} className={`${ROW} gap-3 font-medium`}>
      <UserRoundIcon size={20} className="size-5 shrink-0" focusable="false" />
      Sign in
    </Link>
  )
}
