/** The pages in the store's own frame, src/app/(store). own-pages.test.ts holds the list to that folder. */
const STORE_PAGES: readonly string[] = ["/about"]

/** Whether a path of this store opens in the store's own frame, and not yet in the template's. */
export const isInStoreFrame = (path: string | null | undefined) =>
  STORE_PAGES.includes(path?.split(/[?#]/)[0] ?? "")
