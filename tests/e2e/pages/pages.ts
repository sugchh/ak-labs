// Every page that a shopper can open, and the faults that the automatic checks find on it today. The
// store's own pages have none. These are the template's, and `step` is the step of docs/spec that
// replaces the page: it takes the row's faults away. A fault that isn't listed fails the page, and so
// does a listed one that is gone, so the lists only get shorter.

/** What the template's header and footer bring to every page, until step 1 replaces both. */
const FRAME = ["button-name", "color-contrast", "forced-colours-edge", "target-size"]

type Width = "phone" | "laptop"
type Row = {
  path: string
  step: number
  /** Who opens it: a visitor, unless it is a page of a shopper's own. */
  as?: "shopper"
  faults?: Partial<Record<Width, string[]>>
}

export const PAGES: Row[] = [
  { path: "/", step: 3, faults: { phone: ["sideways-scroll"] } },
  { path: "/shop", step: 4, faults: { phone: ["list"] } },
  { path: "/products/sky-blue-floral-diary", step: 5 },
  { path: "/about", step: 7 },
  { path: "/login", step: 8 },
  { path: "/create-account", step: 8 },
  { path: "/logout", step: 8 },
  { path: "/forgot-password", step: 8 },
  { path: "/account", step: 8, as: "shopper" },
  { path: "/account/addresses", step: 8, as: "shopper" },
  { path: "/checkout", step: 10 },
  { path: "/checkout/confirm-order", step: 11 },
  { path: "/find-order", step: 12 },
  { path: "/orders", step: 12, as: "shopper" },
  { path: "/orders/<theirs>", step: 12, as: "shopper" },
]

/** The rules that a page breaks at that width today. */
export const knownFaults = (width: string, faults: Row["faults"] = {}) =>
  [...FRAME, ...(faults[width as Width] ?? [])].sort()
