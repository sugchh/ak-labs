import type { SerializedLinkNode } from "@payloadcms/richtext-lexical"

import type { Category, Page } from "@/payload-types"

import { safeAddress } from "./address"

// Where a link of the admin panel leads, or null when it leads nowhere and is left out. A page that isn't
// published, or that is gone, is nowhere. Payload gives a bare number for one that the reader may not see.

/** The path of a page that the store owner wrote. */
const pathOfPage = ({ slug, _status }: Page) => {
  if (_status !== "published") return null
  return slug === "home" ? "/" : `/${slug}`
}

/** A link's field: a page or a category that was chosen, or an address typed by hand. */
export type LinkField = Readonly<{
  type?: "reference" | "custom" | null
  reference?:
    | { relationTo: "pages"; value: number | Page }
    | { relationTo: "categories"; value: number | Category }
    | null
    | undefined
  url?: string | null
}>

export function addressOfLink({ type, reference, url }: LinkField): string | null {
  if (type === "custom") return safeAddress(url)
  if (typeof reference?.value !== "object" || !reference.value) return null
  // With no default, TypeScript refuses a list that links may lead to and that has no case here.
  switch (reference.relationTo) {
    case "pages":
      return pathOfPage(reference.value)
    case "categories":
      // Step 4 gives each category a page of its own, and this address with it.
      return `/shop?category=${reference.value.id}`
  }
}

/** A link in the words of a page. What was chosen is held to the same rule as in a link's field. */
export function addressOfTextLink(fields: SerializedLinkNode["fields"]): string | null {
  if (fields.linkType !== "internal") return safeAddress(fields.url)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- a list that links may not lead to has no case above, so its link leads nowhere
  const reference = fields.doc as LinkField["reference"]
  return addressOfLink({ type: "reference", reference })
}
