import type { UrlObject } from "node:url"

// The words of the frame's links are the store owner's, in the Header and Footer settings
// (lib/data/frame.ts). Here are what a link is, and the few that the frame itself places.
export type NavItem = Readonly<{
  label: string
  /** A page of this store in its parts, so the frame can tell which page is shown, or another address. */
  href: UrlObject | string
  newTab?: boolean
  /** A path prefix, ending in "/", whose pages are the item's too: "/crafts/" for the crafts. */
  section?: string
}>

/** Help, in the same place in the header on every page (WCAG 3.2.6). */
export const HELP = { label: "Help", href: "/help" } as const

/** A step of a page's trail: the page's name, and its path. */
export type Crumb = Readonly<{ name: string; path: string }>

/** The trails' fixed steps. A page's own step comes from the page. */
export const CRUMBS = { home: { name: "Home", path: "/" } } as const satisfies Record<string, Crumb>
