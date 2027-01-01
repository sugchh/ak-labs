import type { SerializedLinkNode } from "@payloadcms/richtext-lexical"
import { describe, expect, it } from "vitest"

import { addressOfLink, addressOfTextLink, type LinkField } from "./link-address"

type Fields = Partial<SerializedLinkNode["fields"]>
const at = (fields: Fields) => addressOfTextLink(fields as SerializedLinkNode["fields"])

// A link in the words of a page, as the admin panel's editor saves it.
describe("a link in a page's words", () => {
  it("leads to an address typed by hand, and nowhere when that is none a page may lead to", () => {
    expect(at({ linkType: "custom", url: "/shop" })).toBe("/shop")
    expect(at({ linkType: "custom", url: "https://example.com" })).toBe("https://example.com")
    expect(at({ linkType: "custom", url: "javascript:alert(1)" })).toBeNull()
    expect(at({ linkType: "custom", url: "//example.com" })).toBeNull()
  })

  // The editor makes a link of an address in the words by itself, and gives it no kind.
  it("holds an address that the editor found to the same rule", () => {
    expect(at({ url: "https://example.com" })).toBe("https://example.com")
    expect(at({ url: "javascript:alert(1)" })).toBeNull()
  })

  it("leads to the page that was chosen, and nowhere while a visitor can't open it", () => {
    const chosen = (value: unknown, relationTo = "pages") =>
      at({ linkType: "internal", url: "", doc: { relationTo, value } } as Fields)
    expect(chosen({ id: 1, slug: "care", _status: "published" })).toBe("/care")
    expect(chosen({ id: 2, slug: "home", _status: "published" })).toBe("/")
    expect(chosen({ id: 3, slug: "care", _status: "draft" })).toBeNull()
    expect(chosen(4)).toBeNull()
    expect(at({ linkType: "internal", doc: null })).toBeNull()
    const kantha = { id: 5, slug: "kantha", _status: "published" }
    expect(chosen(kantha, "a-list-without-pages")).toBeFalsy()
  })
})

// A link of a setting or of a page's own fields, to something that was chosen in the admin panel.
describe("a link to what was chosen", () => {
  const chosen = (relationTo: string, value: unknown) =>
    addressOfLink({ type: "reference", reference: { relationTo, value } } as LinkField)

  it("leads to a page while a visitor can open it, and to the shop's list of a category", () => {
    expect(chosen("pages", { id: 1, slug: "care", _status: "published" })).toBe("/care")
    expect(chosen("pages", { id: 2, slug: "care", _status: "draft" })).toBeNull()
    expect(chosen("categories", { id: 3, slug: "art" })).toBe("/shop?category=3")
    expect(chosen("categories", 3)).toBeNull()
  })

  // Any other list was taken for the categories, so a craft's link opened the category of the same number.
  it("leads nowhere when nobody has said where the pages of its list are", () => {
    expect(chosen("a-list-without-pages", { id: 3, slug: "kantha" })).toBeFalsy()
  })
})
