/** What says that a press came too soon to count (second-press.ts), once something has opened on the page. */
export const pressGuard: { isTooSoon?: (press: MouseEvent) => boolean } = {}

/**
 * The link by which a press leaves the page in this tab, or null. One that opens a tab or a window of its
 * own, gives a file to keep, or leads to no page, such as a phone number, leaves the page where it is.
 */
export function linkPressed(event: MouseEvent): HTMLAnchorElement | null {
  const link = event.target instanceof Element ? event.target.closest("a") : null
  const { button, metaKey, ctrlKey, shiftKey, altKey } = event
  if (!link || button || metaKey || ctrlKey || shiftKey || altKey) return null
  if (pressGuard.isTooSoon?.(event)) return null
  if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return null
  return /^https?:/.test(link.href) ? link : null
}
