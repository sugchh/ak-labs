import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { CMSLink } from "."

// The template's link keeps to the rule of the store's own (FRM-30) until its last page is replaced.
describe("the template's link", () => {
  it("leads to an address typed by hand", () => {
    const markup = renderToStaticMarkup(<CMSLink type="custom" label="Shop" url="/shop" />)
    expect(markup).toContain('href="/shop"')
  })

  it.each(["javascript:alert(1)", "//example.com", "shop"])("is dropped when it is %s", (url) => {
    expect(renderToStaticMarkup(<CMSLink type="custom" label="Shop" url={url} />)).toBe("")
  })
})
