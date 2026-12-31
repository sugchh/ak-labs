import { CheckIcon, UserRoundIcon } from "lucide-react"

import { AccountMark, pathFor } from "@/components/layout/account-link"
import { StoreLink as Link } from "@/components/layout/store-link"
import { useHeaderAccount, type HeaderAccount } from "@/lib/header-account"
import type { OwnLink } from "@/lib/own-pages"

// The menu's code comes at a press (menu-drawer.tsx), so its icons may weigh on it.
const ICONS = {
  person: <UserRoundIcon size={24} className="size-6" focusable="false" />,
  tick: <CheckIcon size={10} className="size-2.5" focusable="false" />,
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
      <AccountMark account={account} disc="size-8 text-body" icons={ICONS} />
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
