/**
 * Whether the focus is on the page's main part, where a page change puts it (page-change.tsx). What closes
 * over the page meanwhile leaves it there, in place of giving it back to what opened it.
 */
export const isFocusOnPage = () => document.activeElement?.localName === "main"
