import type { NavItem } from "./navigation"

// The frame's links as the store owner's settings give them once every step has built its pages.
const shop = (label: string, category: string): NavItem => ({
  label,
  href: { pathname: `/shop/${category}` },
})

export const CRAFTS_OF_INDIA: NavItem = {
  label: "Crafts of India",
  href: { pathname: "/crafts" },
  section: "/crafts/",
}

export const HEADER_LINKS: readonly NavItem[] = [
  { label: "All pieces", href: { pathname: "/shop" } },
  shop("Textiles", "textiles"),
  shop("Home and living", "home-and-living"),
  shop("Art", "art"),
  shop("Jewellery", "jewellery"),
  CRAFTS_OF_INDIA,
  { label: "Gifts under ₹1,000", href: { pathname: "/shop", query: { price: "under-1000" } } },
]

export const HELP_LINKS = [
  {
    label: "Delivery and returns",
    href: { pathname: "/policies/delivery-and-returns" },
    icon: "delivery",
  },
  { label: "Cash on delivery", href: { pathname: "/policies/cash-on-delivery" }, icon: "cash" },
  {
    label: "Where's my order?",
    href: { pathname: "/help", hash: "wheres-my-order" },
    icon: "order",
  },
  { label: "Help and contact", href: { pathname: "/help" }, icon: "help" },
] as const satisfies readonly (NavItem & { icon: string })[]
