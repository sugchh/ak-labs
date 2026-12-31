import { Mark } from "@/components/layout/mark"
import { StartAtTop } from "@/components/layout/shell-islands"

// The loader (DESIGN.md, "The loader and empty states"): what every page shows until all of it is ready,
// drawn by a loading.tsx beside the pages. The store's frame has one page so far, and nothing leads from
// one page of it to another, so no such file is there yet: it would stand in the place of About's words
// for a browser with no script. The mark at 72 px, its ring sewing itself round, alone in the middle of
// what the screen has left under the header, with the header and the footer staying so a shopper can go
// elsewhere. It comes 0.2 s after the press, so a page that is there by then shows none. For a shopper who
// asked for less motion the ring stands still, and the word "Loading" shows under it.
//
// The header is about 7rem tall on a phone, 11.5rem from 768 px and 11rem from 1,024 px, and the
// checkout's 3.5rem and 4.25rem. A first visit draws the top folder's loader before the checkout's
// own, so the height follows the checkout's marker as the header does (lib/layout.ts), and the two
// stand in one place.
const PLACE =
  "h-[calc(100svh-7rem)] md:h-[calc(100svh-11.5rem)] lg:h-[calc(100svh-11rem)] group-has-[[data-checkout]]/page:h-[calc(100svh-3.5rem)] md:group-has-[[data-checkout]]/page:h-[calc(100svh-4.25rem)]"

// React hides a page the shopper leaves, but not a part of it that streams in after the press, so a
// press before a first page was ready left that page under the loader. The page on the screen comes
// first in its place, and the loader is all it shows, so whatever comes after it is a page left.
const HIDE_THE_PAGE_LEFT = "[&:not([style*=none])~*]:hidden"

/** `checkout` carries the checkout's marker, which reduces the header at once. */
export function PageLoader({ checkout = false }: { checkout?: boolean }) {
  return (
    <div
      role="status"
      data-checkout={checkout || undefined}
      data-loader
      className={`flex items-center justify-center ${PLACE} ${HIDE_THE_PAGE_LEFT}`}
    >
      <Loading />
      <StartAtTop />
    </div>
  )
}

function Loading() {
  return (
    <div className="flex animate-loader-in flex-col items-center gap-3">
      <Mark sewing className="size-18" />
      <span className="sr-only motion-reduce:not-sr-only motion-reduce:text-small motion-reduce:font-medium motion-reduce:text-dust">
        Loading
      </span>
    </div>
  )
}
