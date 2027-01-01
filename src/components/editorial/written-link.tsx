import { StoreLink as Link } from "@/components/layout/store-link"
import type { ReactNode } from "react"

import { NEW_TAB } from "@/lib/address"

/**
 * A link that someone wrote in the admin panel: one to a page of this store changes the page in place, and
 * any other is a plain link.
 */
export function WrittenLink({
  address,
  newTab,
  className,
  children,
}: Readonly<{
  address: string
  newTab?: boolean | null | undefined
  className: string
  children: ReactNode
}>) {
  const props = { className, ...(newTab && NEW_TAB) }
  if (address.startsWith("/")) {
    return (
      <Link href={address} {...props}>
        {children}
      </Link>
    )
  }
  return (
    <a href={address} {...props}>
      {children}
    </a>
  )
}
