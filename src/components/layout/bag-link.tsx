import { ShoppingBagIcon } from "lucide-react"
import { StoreLink as Link } from "@/components/layout/store-link"

import { pieces } from "@/lib/copy"
import { headerIcon } from "@/lib/layout"

/**
 * The header's bag (DESIGN.md, Header icons): the outline, named "Bag". While it holds pieces, a haldi
 * badge counts them at the icon's top right and the link is named "Bag, 2 pieces". Never a live region: a
 * change to the bag is announced where it was made. The badge has a transparent edge that forced colours
 * paint.
 */
export function BagLink({ count }: { count: number }) {
  return (
    <Link
      href={{ pathname: "/bag" }}
      aria-label={count > 0 ? `Bag, ${pieces(count)}` : "Bag"}
      className={headerIcon}
    >
      <span className="relative inline-flex">
        <ShoppingBagIcon size={24} className="size-6" focusable="false" />
        {count > 0 ? (
          <span
            aria-hidden="true"
            className="absolute -top-2 -right-2 inline-flex h-5 min-w-5 items-center justify-center rounded-pill border border-transparent bg-haldi px-1 text-label leading-5 text-kajal"
          >
            {count}
          </span>
        ) : null}
      </span>
    </Link>
  )
}
