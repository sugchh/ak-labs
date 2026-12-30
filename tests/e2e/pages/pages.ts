import { expect, type Page } from "@playwright/test"

import { faultsOf } from "./checks"

// Every page that a shopper can open, and the rules that the template's pages break today. A page that
// breaks a rule its row doesn't name fails, and so does one that no longer breaks a rule it names, so the
// lists only get shorter. The step of docs/spec that replaces a page takes its `faults` away, and
// tests/lhci/budgets.mjs says which step that is.

/** What the template's header and footer break around every page, until step 1 replaces both. */
const FRAME = ["button-name", "color-contrast", "forced-colours-edge", "target-size"].map(
  (rule) => `frame: ${rule}`
)

type Width = "phone" | "laptop"
type Row = {
  path: string
  /** Who opens it: a visitor, unless it is a page of a shopper's own. */
  as?: "shopper"
  /** The rules that the page itself breaks, at both widths or at the one named. */
  faults?: string[] | Record<Width, string[]>
}

export const PAGES: Row[] = [
  { path: "/", faults: { phone: ["sideways-scroll"], laptop: [] } },
  { path: "/shop", faults: { phone: ["color-contrast", "list"], laptop: ["color-contrast"] } },
  { path: "/products/sky-blue-floral-diary", faults: ["color-contrast"] },
  { path: "/about" },
  { path: "/login", faults: ["color-contrast", "forced-colours-edge"] },
  { path: "/create-account", faults: ["color-contrast", "forced-colours-edge"] },
  { path: "/logout" },
  { path: "/forgot-password", faults: ["color-contrast", "forced-colours-edge"] },
  { path: "/account", as: "shopper", faults: ["color-contrast", "forced-colours-edge"] },
  { path: "/account/addresses", as: "shopper", faults: { phone: [], laptop: ["color-contrast"] } },
  { path: "/checkout" },
  { path: "/checkout/confirm-order" },
  { path: "/find-order", faults: ["color-contrast", "forced-colours-edge"] },
  { path: "/orders", as: "shopper", faults: ["color-contrast"] },
  { path: "/orders/<theirs>", as: "shopper", faults: ["color-contrast"] },
]

/** Holds an open page to the faults that are known: the frame's, and those its row names. */
export async function expectKnownFaults(page: Page, width: string, faults: Row["faults"] = []) {
  const found = await faultsOf(page)
  const known = Array.isArray(faults) ? faults : faults[width as Width]
  const rules = found.map(({ rule }) => rule).sort()
  expect(rules, JSON.stringify(found, null, 2)).toEqual([...FRAME, ...known].sort())
}
