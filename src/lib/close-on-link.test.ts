import type { MouseEvent } from "react"
import { describe, expect, it, vi } from "vitest"

import { closeOnLink } from "./close-on-link"

// A press in an overlay that holds links: on a link, or on anything inside one, it closes the
// overlay; anywhere else it doesn't.

/** Presses the first element a selector finds in an overlay, and says what the overlay was told. */
function press(selector: string) {
  const [overlay, words, link, label] = ["div", "p", "a", "span"].map((tag) =>
    document.createElement(tag)
  ) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement]
  link.append(label)
  overlay.append(words, link)
  document.body.replaceChildren(overlay)
  const onOpenChange = vi.fn()
  const target = document.querySelector(selector)
  closeOnLink(onOpenChange)({ target } as unknown as MouseEvent<HTMLElement>)
  return onOpenChange.mock.calls
}

describe("closeOnLink", () => {
  it("closes the overlay on a link, and on what a link holds", () => {
    expect(press("a")).toEqual([[false]])
    expect(press("a span")).toEqual([[false]])
  })

  it("leaves it open on anything else", () => {
    expect(press("p")).toEqual([])
    expect(press("div")).toEqual([])
  })
})
