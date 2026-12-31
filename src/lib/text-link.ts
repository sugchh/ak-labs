import type { SerializedLinkNode } from "@payloadcms/richtext-lexical"

import type { Page } from "@/payload-types"

import { safeAddress } from "./address"

/** The path of a page that the store owner wrote. */
export const pathOfPage = (slug: string) => (slug === "home" ? "/" : `/${slug}`)

/** Where a link in the words of a page leads, or null when it leads nowhere: its words then stand alone. */
export function addressOfTextLink(fields: SerializedLinkNode["fields"]): string | null {
  if (fields.linkType !== "internal") return safeAddress(fields.url)
  // The editor lets a link lead to a page alone (payload.config.ts).
  const page = fields.doc?.value as Page | number | undefined
  if (typeof page !== "object" || page._status !== "published") return null
  return pathOfPage(page.slug)
}
