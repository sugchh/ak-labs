import configPromise from "@payload-config"
import { draftMode } from "next/headers"
import { getPayload, type Payload } from "payload"
import { cache } from "react"

import type { Page } from "@/payload-types"

/**
 * A draft with its links as a visitor would have them. Payload gives each page that a draft leads to by that
 * page's own newest draft. So one that is published, and that the store owner has begun to change, looked as if
 * no visitor could open it, and its link was left out.
 */
async function withPublishedLinks(payload: Payload, page: Page): Promise<Page> {
  const { docs } = await payload.find({
    collection: "pages",
    depth: 0,
    overrideAccess: false,
    pagination: false,
    select: { slug: true, _status: true },
  })
  const published = new Map(docs.map((doc) => [doc.id, doc]))
  // A link of a field and one of the editor's each say what they lead to alike.
  return JSON.parse(JSON.stringify(page), (_, field) =>
    field?.relationTo === "pages" && field.value?.id
      ? { ...field, value: { ...field.value, ...published.get(field.value.id) } }
      : field
  )
}

/**
 * The page that the store owner wrote under this name, or null. A visitor gets the published one, and the
 * admin panel's preview the draft.
 */
export const readPage = cache(async (slug: string) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: "pages",
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      and: [{ slug: { equals: slug } }, ...(draft ? [] : [{ _status: { equals: "published" } }])],
    },
  })
  const page = docs[0] ?? null
  return draft && page ? withPublishedLinks(payload, page) : page
})
