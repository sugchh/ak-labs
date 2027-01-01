import type { ComponentProps } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { CartLink } from "./cart-link"

// The header's link to the cart (DESIGN.md, Header icons): an outline over its word, with no fill and no edge; while it holds
// pieces a haldi badge counts them, and the link's name says the count ("Bag, 2 pieces"), never a live
// region.
vi.mock("@/components/icons/drawn", () => ({
  ShoppingBagIcon: (props: ComponentProps<"svg">) => <svg data-icon="bag" {...props} />,
}))
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: Omit<ComponentProps<"a">, "href"> & { href: { pathname: string } }) => (
    <a href={href.pathname} {...rest}>
      {children}
    </a>
  ),
}))

const cartLink = (count: number) => renderToStaticMarkup(<CartLink count={count} />)
/** What the eye reads: a badge's number, and the word. */
const seen = (markup: string) => markup.split(/<[^>]+>/).filter(Boolean)
const classOf = (markup: string) => markup.match(/^<\w+ [^>]*class="([^"]*)"/)?.[1]

describe("the header's link to the cart", () => {
  it("is the bag outline over its word, named Bag, for an empty one", () => {
    const link = cartLink(0)
    expect(link).toMatch(/^<a href="\/bag"[^>]* aria-label="Bag"/)
    expect(link).toContain('data-icon="bag"')
    expect(link).not.toMatch(/bg-haldi|border-sutli/)
    expect(seen(link)).toEqual(["Bag"])
    expect(link).toMatch(/<span aria-hidden="true" class="[^"]+">Bag<\/span><\/a>$/)
  })

  // The number and its word stay on one line wherever they show, so the space between them is a
  // no-break one.
  it("counts every piece in a haldi badge on the outline, named Bag, 2 pieces", () => {
    const link = cartLink(2)
    expect(link).toMatch(/^<a href="\/bag"[^>]* aria-label="Bag, 2\u00a0pieces"/)
    expect(classOf(link)).not.toMatch(/bg-haldi|border-sutli/)
    expect(link).toMatch(
      /<span aria-hidden="true" class="[^"]*\bbg-haldi\b[^"]*\btext-kajal\b[^"]*">2<\/span>/
    )
    expect(seen(link)).toEqual(["2", "Bag"])
  })

  it("names one piece in the singular", () => {
    expect(cartLink(1)).toContain('aria-label="Bag, 1\u00a0piece"')
  })

  it("is never a live region, so no bare number is read out", () => {
    expect(cartLink(2)).not.toMatch(/aria-live|role="status"/)
  })
})
