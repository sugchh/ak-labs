/**
 * Whether the focus has gone on to the page while something over it closes: a page change put it on the main
 * part (page-change.tsx), or a press gave it to what was pressed. It stays there then, in place of going back
 * to what opened the part that closes.
 */
export function isFocusOnPage(closing: Element | null) {
  const { activeElement, body } = document
  return activeElement !== body && !closing?.contains(activeElement)
}

/**
 * Gives the focus to what a shopper must read next, and brings all of `shown` onto the screen with it. What
 * has the focus already loses it first, or a screen reader would say nothing.
 */
export function takeFocus(element: HTMLElement, shown: Element = element) {
  element.blur()
  element.focus({ preventScroll: true })
  shown.scrollIntoView({ block: "nearest" })
}
