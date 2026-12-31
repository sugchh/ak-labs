import type { UrlObject } from "node:url"

// The words of the frame's links are the store owner's, in the Header and Footer settings
// (lib/data/frame.ts). Here are what a link is, and the one that the frame itself names.
export type NavItem = Readonly<{
  label: string
  /** A page of this store in its parts, so the frame can tell which page is shown, or another address. */
  href: UrlObject | string
  newTab?: boolean
  /**
   * A path prefix, ending in "/", whose pages are the item's too: "/crafts/" for the crafts, once step 6
   * builds their pages.
   */
  section?: string
}>

/** What a link takes from its item. */
export const linkOf = ({ href, newTab }: NavItem) =>
  newTab ? { href, target: "_blank", rel: "noopener noreferrer" } : { href }

/** Help, in the same place in the header on every page (WCAG 3.2.6). */
export const HELP = { label: "Help", href: "/help" } as const

/** A step of a page's trail: the page's name, and its path. */
export type Crumb = Readonly<{ name: string; path: string }>

/** The trails' first step. A page's own step comes from the page. */
export const HOME_CRUMB: Crumb = { name: "Home", path: "/" }
