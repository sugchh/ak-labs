/**
 * The blocks that the store's own design draws (components/information/written-page.tsx). Of the others, rows of
 * products come at step 3 (HOM-28), and the form goes with its builder at step 16 (FIN-3).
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
