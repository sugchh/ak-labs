import Link from "next/link"
import type { ComponentProps } from "react"

import { isInStoreFrame } from "@/lib/store-pages"

/**
 * A link of the store's own pages. Next.js fetches the page ahead when the link comes into view. A page
 * that still has the template's frame loads whole on a press, so nothing fetched ahead for it would be
 * used, and the template's typefaces would come along (FRM-41 and FRM-44). Once no page has that frame,
 * this gives way to Next.js's own link.
 */
export function StoreLink({ href, ...props }: ComponentProps<typeof Link>) {
  const path = typeof href === "string" ? href : href.pathname
  return <Link href={href} {...(!isInStoreFrame(path) && { prefetch: false })} {...props} />
}
