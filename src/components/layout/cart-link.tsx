import { ShoppingBagIcon } from "@/components/icons/drawn"
import { StoreLink as Link } from "@/components/layout/store-link"

import { pieces } from "@/lib/copy"
import { headerGlyph, headerIcon, headerWord } from "@/lib/layout"

/**
 * The header's link to the cart, which shoppers read as their bag (DESIGN.md, Header icons): the outline over
 * its word, named "Bag". While it holds products, a haldi badge counts them at the icon's top right and the link
 * is named "Bag, 2 pieces". Never a live region: a change to the cart is announced where it was made. The badge
 * has a transparent edge that forced colours paint.
 */
export function CartLink({ count }: { count: number }) {
  return (
    <Link
      href={{ pathname: "/bag" }}
      aria-label={count > 0 ? `Bag, ${pieces(count)}` : "Bag"}
      className={headerIcon}
    >
      <span className="relative inline-flex">
        <ShoppingBagIcon size={24} className={headerGlyph} focusable="false" />
        {count > 0 ? (
          <span
            aria-hidden="true"
            className="absolute -top-1.5 -right-2.5 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-pill border border-transparent bg-haldi px-0.5 text-label leading-none text-kajal tabular-nums [letter-spacing:0]"
          >
            {count}
          </span>
        ) : null}
      </span>
      <span aria-hidden="true" className={headerWord}>
        Bag
      </span>
    </Link>
  )
}
