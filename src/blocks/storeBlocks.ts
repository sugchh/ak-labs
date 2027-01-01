/**
 * The blocks that the store's own design draws (components/information/written-page.tsx). Of the other
 * blocks, those that show products or a form come with steps 2 and 8.
 */
export const STORE_BLOCKS = [
  "band",
  "statements",
  "content",
  "cta",
  "banner",
  "mediaBlock",
] as const

/** Those of them that the template's pages can't draw. */
export const STORE_ONLY_BLOCKS: readonly string[] = [
  "band",
  "statements",
] satisfies (typeof STORE_BLOCKS)[number][]
