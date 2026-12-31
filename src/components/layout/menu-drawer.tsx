import { ChevronRightIcon, XIcon } from "lucide-react"
import { StoreLink as Link } from "@/components/layout/store-link"
import { useRef, type ReactNode, type RefObject } from "react"

import { MenuAccount } from "@/components/layout/account-link"
import { useCurrentNavItem } from "@/components/layout/nav-links"
import { linkOf, type NavItem } from "@/components/layout/navigation"
import { buttonVariants } from "@/components/ui/button-variants"
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { closeOnLink } from "@/lib/close-on-link"
import type { OwnLink } from "@/lib/own-pages"

// The phone menu (DESIGN.md, Header and Sheets and drawers): a sheet from the left. A 56 px top row
// holds the lockup and the ringed Close, which takes the focus when the menu opens. Then the
// account's row, and the navigation's rows, 52 px each with a dust chevron: the row of the page shown
// marked as the header's row marks it, by its weight and an underline that hang on aria-current. Last
// the help links, drawn by the server. The crafts join between the two at step 6. The menu keeps the
// focus inside, closes on Escape, on Back, on the scrim, under a finger that drags it away and on any
// link it holds, and gives the focus back to the menu's button. Its rows are plain links that close the drawer as they navigate, so the drawer
// never outlives the page it opened on. mobile-nav.tsx fetches this module on demand, so it runs in
// the browser without a directive of its own.
const ROW =
  "focus-inset flex min-h-13 items-center justify-between gap-3 px-5 text-lead font-semibold text-kajal no-underline hover:bg-khadi aria-[current=page]:font-bold aria-[current=page]:underline aria-[current=page]:decoration-kajal aria-[current=page]:decoration-3 aria-[current=page]:underline-offset-8"

/** The open phone menu, a sheet from the left: the account's row, the navigation and the help links. */
export function MenuDrawer({
  items,
  ownLinks,
  help,
  lockup,
  open,
  onOpenChange,
  opener,
}: {
  items: readonly NavItem[]
  /** Which of the frame's own links have a page. */
  ownLinks: readonly OwnLink[]
  /** The help links under the navigation, drawn by the server. */
  help: ReactNode
  lockup: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The menu's button, which takes the focus back when the drawer closes. */
  opener: RefObject<HTMLElement | null>
}) {
  const close = useRef<HTMLButtonElement>(null)
  // The page's address is the browser's: the router gives it to the menu as it changes.
  const current = useCurrentNavItem(items)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent initialFocus={close} finalFocus={opener} onClick={closeOnLink(onOpenChange)}>
        <div className="flex min-h-14 shrink-0 items-center justify-between pr-3 pl-5">
          {lockup}
          <SheetClose
            ref={close}
            aria-label="Close menu"
            className={buttonVariants({ variant: "ringed", size: "icon" })}
          >
            <XIcon size={20} focusable="false" />
          </SheetClose>
        </div>
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="flex-1 overflow-y-auto overscroll-contain pb-4">
          <MenuAccount ownLinks={ownLinks} />
          {items.length > 0 && (
            <nav aria-label="Menu">
              <ul>
                {items.map((item, at) => (
                  <li key={at}>
                    <Link
                      {...linkOf(item)}
                      aria-current={item === current ? "page" : undefined}
                      className={ROW}
                    >
                      {item.label}
                      <ChevronRightIcon
                        size={20}
                        className="size-5 shrink-0 text-dust"
                        focusable="false"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {help}
        </div>
      </SheetContent>
    </Sheet>
  )
}
