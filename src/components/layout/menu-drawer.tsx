import { ChevronRightIcon, XIcon } from "lucide-react"
import { StoreLink as Link } from "@/components/layout/store-link"
import { useRef, type ReactNode, type RefObject } from "react"

import { MenuAccount } from "@/components/layout/menu-account"
import { useCurrentNavItem } from "@/components/layout/nav-links"
import { linkOf, type NavItem } from "@/components/layout/navigation"
import { buttonVariants } from "@/components/ui/button-variants"
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { WholeWords } from "@/components/ui/whole-words"
import { closeOnLink } from "@/lib/close-on-link"
import type { OwnLink } from "@/lib/own-pages"

// The phone menu (DESIGN.md, Header and Sheets and drawers): a sheet from the left. A 56 px top row
// holds the lockup and the ringed Close, which takes the focus when the menu opens. Then the
// account's row, and the navigation's rows, 52 px each with a dust chevron: the row of the page shown
// marked as the header's row marks it, by its weight and an underline that hang on aria-current. A press
// on it goes to the page's top. Last the help links, drawn by the server. The crafts join between the two
// at step 2. The menu keeps the focus inside, closes on Escape, on Back, on the scrim, under a finger that
// drags it away and on any link it holds, and gives the focus back to the menu's button. Its rows are plain
// links that close the drawer as they navigate, so the drawer never outlives the page it opened on.
// mobile-nav.tsx fetches this module on demand, so it runs in the browser without a directive of its own.
const ROW =
  "focus-inset leans flex min-h-13 items-center justify-between gap-3 px-[20px] text-lead font-semibold text-kajal no-underline transition-colors over:bg-cloth pressed:bg-khadi aria-[current=page]:font-bold aria-[current=page]:underline aria-[current=page]:decoration-kajal aria-[current=page]:decoration-3 aria-[current=page]:underline-offset-8"

/** The open phone menu, a sheet from the left: the account's row, the navigation and the help links. */
export function MenuDrawer({
  items,
  ownLinks,
  help,
  lockup,
  open,
  isByKey,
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
  /** Whether a key opened it. */
  isByKey: boolean
  onOpenChange: (open: boolean) => void
  /** The menu's button, which takes the focus back when the drawer closes. */
  opener: RefObject<HTMLElement | null>
}) {
  const closer = useRef<HTMLButtonElement>(null)
  // The page's address is the browser's: the router gives it to the menu as it changes.
  const current = useCurrentNavItem(items)
  const close = closeOnLink(onOpenChange)
  return (
    <Sheet open={open} isByKey={isByKey} onOpenChange={onOpenChange}>
      <SheetContent
        initialFocus={closer}
        finalFocus={opener}
        onClick={(event) => {
          // No page change comes from the row of the page shown, so nothing else brings its top.
          if (event.target instanceof Element && event.target.closest("[aria-current=page]"))
            window.scrollTo({ top: 0, behavior: "instant" })
          close(event)
        }}
      >
        <div className="flex min-h-14 shrink-0 items-center justify-between pr-[12px] pl-[20px]">
          {lockup}
          <SheetClose
            ref={closer}
            aria-label="Close menu"
            className={buttonVariants({ variant: "ringed", size: "icon" })}
          >
            <XIcon size={20} focusable="false" />
          </SheetClose>
        </div>
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="flex flex-1 flex-col overflow-y-auto overscroll-contain rounded-br-lg">
          <MenuAccount ownLinks={ownLinks} />
          {items.length > 0 && (
            <nav aria-label="Menu" className="last:pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <ul>
                {items.map((item, at) => (
                  <li key={at}>
                    <Link
                      {...linkOf(item)}
                      aria-current={item === current ? "page" : undefined}
                      className={ROW}
                    >
                      <span className="@container min-w-0 grow">
                        <WholeWords>{item.label}</WholeWords>
                      </span>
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
