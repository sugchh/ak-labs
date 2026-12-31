import { describe, expect, it } from "vitest"

import { safeAddress } from "./address"

// A link that someone types leads to a path of this store, or to an http, https, mailto or tel address
// (FRM-30). Anything else is no link.
describe("a typed address", () => {
  it.each([
    "/",
    "/shop",
    "/shop?price=under-1000",
    "/help#wheres-my-order",
    "https://www.example.com/a?b=c#d",
    "http://example.com",
    "HTTPS://example.com",
    "mailto:asha@example.com",
    "tel:+911234567890",
  ])("is kept as it was typed: %s", (typed) => {
    expect(safeAddress(typed)).toBe(typed)
  })

  it("loses the spaces around it, which a paste brings along", () => {
    expect(safeAddress("  /shop\n")).toBe("/shop")
  })

  it.each([
    ["a script", "javascript:alert(1)"],
    ["a script in capitals", "JavaScript:alert(1)"],
    ["a script that a tab hides", "java\tscript:alert(1)"],
    ["a script after a control character", "\u0001javascript:alert(1)"],
    ["a page of its own", "data:text/html,<p>a</p>"],
    ["another scheme", "ftp://example.com/a"],
    ["another site with no scheme", "//example.com"],
    ["another site by a backslash", "/\\example.com"],
    ["another site that a tab hides", "/\t/example.com"],
    ["a relative word", "shop"],
    ["a site with no scheme", "www.example.com"],
    ["a part of a page alone", "#returns"],
    ["a scheme alone", "https://"],
    ["a scheme that a browser reads as a path", "https:example"],
    ["an email link with no address", "mailto:"],
    ["a phone link with no number", "tel:"],
    ["nothing", ""],
    ["spaces", "   "],
  ])("is no link when it is %s", (_, typed) => {
    expect(safeAddress(typed)).toBeNull()
  })

  it("is no link when there is none", () => {
    expect(safeAddress(null)).toBeNull()
    expect(safeAddress(undefined)).toBeNull()
  })
})
