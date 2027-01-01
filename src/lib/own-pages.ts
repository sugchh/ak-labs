/**
 * The pages that the code draws whatever the admin panel holds. A step that builds such a page adds it
 * here, and the frame's links to it show: the search, for one, or the bag. own-pages.test.ts holds the
 * list to the files of src/app.
 */
export const OWN_PAGES: ReadonlySet<string> = new Set([
  "/",
  "/account",
  "/account/addresses",
  "/admin",
  "/checkout",
  "/checkout/confirm-order",
  "/create-account",
  "/find-order",
  "/forgot-password",
  "/login",
  "/logout",
  "/orders",
  "/shop",
])

/** The links that the frame places by itself, each once its page exists: a step builds it, or the owner does. */
export const OWN_LINKS = ["/search", "/login", "/account", "/help", "/bag"] as const
export type OwnLink = (typeof OWN_LINKS)[number]
