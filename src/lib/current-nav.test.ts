import { describe, expect, it } from "vitest"

import { HEADER_LINKS } from "@/components/layout/navigation.fixtures"

import { currentNavItem } from "./current-nav"

// The navigation's current item: the one item whose address the page is, read from the path and the
// query, so All pieces and Gifts under ₹1,000, which share /shop, are told apart, and a craft's page
// belongs to Crafts of India.

const current = (address: string) => {
  const url = new URL(address, "http://storefront.test")
  return currentNavItem(HEADER_LINKS, url.pathname, url.searchParams)?.label ?? null
}

describe("currentNavItem", () => {
  it("marks the item whose page this is", () => {
    expect(current("/shop")).toBe("All pieces")
    expect(current("/shop/textiles")).toBe("Textiles")
    expect(current("/shop/home-and-living")).toBe("Home and living")
    expect(current("/shop/art")).toBe("Art")
    expect(current("/shop/jewellery")).toBe("Jewellery")
    expect(current("/crafts")).toBe("Crafts of India")
  })

  it("tells Gifts under ₹1,000 from All pieces by the price band, whatever else the address holds", () => {
    expect(current("/shop?price=under-1000")).toBe("Gifts under ₹1,000")
    expect(current("/shop?craft=kantha&price=under-1000&page=2")).toBe("Gifts under ₹1,000")
    expect(current("/shop?price=1000-2999")).toBe("All pieces")
    expect(current("/shop?sort=price_asc")).toBe("All pieces")
  })

  it("keeps a category's own item when the category is filtered by price", () => {
    expect(current("/shop/textiles?price=under-1000")).toBe("Textiles")
  })

  it("gives a craft's page to Crafts of India", () => {
    expect(current("/crafts/kantha")).toBe("Crafts of India")
  })

  it("asks for each value of a link that chooses more than one", () => {
    const items = [
      { label: "All pieces", href: { pathname: "/shop" } },
      { label: "To write in", href: { pathname: "/shop", query: { type: ["diary", "pen"] } } },
    ]
    const at = (query: string) => currentNavItem(items, "/shop", new URLSearchParams(query))?.label
    expect(at("type=diary&type=pen")).toBe("To write in")
    expect(at("type=diary")).toBe("All pieces")
  })

  it("never marks a link to another address", () => {
    const items = [{ label: "A museum", href: "https://example.com/shop" }]
    expect(currentNavItem(items, "/shop", new URLSearchParams())).toBeNull()
  })

  it("marks nothing on a page the navigation does not name", () => {
    expect(current("/")).toBeNull()
    expect(current("/shop/sarees-of-the-week")).toBeNull()
    expect(current("/products/blue-kantha-stole")).toBeNull()
    expect(current("/search?q=kantha")).toBeNull()
    expect(current("/bag")).toBeNull()
    expect(current("/craftsman")).toBeNull()
  })
})
