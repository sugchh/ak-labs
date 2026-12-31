import type { Config } from "src/payload-types"

import configPromise from "@payload-config"
import { getPayload } from "payload"
import { unstable_cache } from "next/cache"

type Global = keyof Config["globals"]

async function getGlobal<T extends Global>(slug: T, depth = 0) {
  const payload = await getPayload({ config: configPromise })

  // It is kept for every visitor, so it is read as a visitor may read it.
  const global = await payload.findGlobal({
    slug,
    depth,
    overrideAccess: false,
  })

  return global
}

/**
 * Returns a unstable_cache function mapped with the cache tag for the slug
 */
export const getCachedGlobal = <T extends Global>(slug: T, depth = 0) =>
  unstable_cache(async () => getGlobal<T>(slug, depth), [slug], {
    tags: [`global_${slug}`],
  })
