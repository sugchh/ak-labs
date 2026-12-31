import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleHelpIcon,
  MenuIcon,
  UserRoundIcon,
} from "lucide-react"
import { StoreLink as Link } from "@/components/layout/store-link"

import { AccountLink } from "@/components/layout/account-link"
import { BagLink } from "@/components/layout/bag-link"
import { CheckoutBack, CheckoutLinks } from "@/components/layout/checkout-links"
import { Lockup } from "@/components/layout/lockup"
import { MenuHelp } from "@/components/layout/menu-help"
import { MobileNav } from "@/components/layout/mobile-nav"
import { NavLinks } from "@/components/layout/nav-links"
import { NavStrip } from "@/components/layout/nav-strip"
import { HELP } from "@/components/layout/navigation"
import { HeaderSearch, SearchLink } from "@/components/layout/search-form"
import { PinnedRow } from "@/components/layout/shell-islands"
import type { Frame } from "@/lib/data/frame"
import {
  OFF_CHECKOUT,
  UNDER_SEARCH_START,
  headerGlyph,
  headerIcon,
  headerWord,
  pageContainer,
} from "@/lib/layout"

// The header of every page (DESIGN.md, Header): one row over a jute rule, then from 768 px the
// navigation over a rule of its own.
// - Below 768 px a 56 px row, 8 px and 12 px in from the screen's edges: the menu's button and the
//   lockup at the left, the search, the account and the bag at the right. The navigation and Help are in
//   the menu.
// - From 768 px the page's margins, and 12 px above and below its 52 px. Under the row's rule the
//   navigation is a strip, 12 px from each rule, and the menu's button stays.
// - Each icon has its word under it while every word fits (lib/layout.ts). The first and the last icon
//   stand on the page's edges, and their buttons reach past them.
// - From 1,024 px the search is a field across the middle, 40 px from the lockup and the icons, the
//   navigation is a centred row, 8 px from each rule, and the menu's button is gone. The field asks
//   for 240 px, room for "Search pieces", so with the text enlarged the row wraps: the icons
//   take a line of their own, and then the field one too. On the checkout the row holds the lockup,
//   "Secure checkout", Help in words and the way back to the bag, and the navigation is gone, so
//   nothing leads away from paying by accident.
// The search, Help, the account and the bag each show once their page exists.
// The row is pinned, leaves on the way down and comes back alone on the way up (shell-islands.tsx),
// while the announcement bar and the navigation scroll with the page. A box that sticks stops at
// its parent's end, so the header takes no box of its own, and the row sticks for the whole page.
const ROW =
  "mx-auto box-content flex min-h-14 max-w-page flex-wrap items-center gap-x-1 pr-[12px] pl-[8px] md:min-h-13 md:gap-x-2 md:gap-y-3 md:px-8 md:py-3 lg:gap-x-10 lg:px-10 xl:px-16 md:group-has-[[data-checkout]]/page:min-h-11"
// The icons' buttons reach past the page's edge, so that the last icon stands on it.
const ICONS = "-mr-[5px] ml-auto flex items-center md:-mr-2.5 worded:-mr-2.5 md:worded:-mr-5"

/** The header of every page: the menu, the lockup, search, Help, the account, the bag and the navigation. */
export function SiteHeader({ frame }: { frame: Frame }) {
  const { header, menu, menuHelp, ownLinks, business } = frame
  const hasSearch = ownLinks.includes("/search")
  return (
    <header className={`contents ${UNDER_SEARCH_START}`}>
      <PinnedRow>
        <div className={ROW}>
          <div className={`flex md:-ml-3 lg:hidden ${OFF_CHECKOUT}`}>
            <MobileNav
              items={menu}
              ownLinks={ownLinks}
              help={<MenuHelp links={menuHelp} hours={business.supportHours} />}
              lockup={<Lockup place="menu" />}
            >
              <MenuIcon size={24} className="size-6" focusable="false" />
            </MobileNav>
          </div>
          <CheckoutBack ownLinks={ownLinks} />
          <Lockup place="header" />
          {hasSearch && (
            <div className={`hidden lg:block lg:grow lg:basis-60 ${OFF_CHECKOUT}`}>
              <HeaderSearch />
            </div>
          )}
          <div className={`${ICONS} ${OFF_CHECKOUT}`}>
            {hasSearch && <SearchLink />}
            {ownLinks.includes(HELP.href) && (
              <Link
                href={HELP.href}
                aria-label={HELP.label}
                className={`${headerIcon} max-md:hidden`}
              >
                <CircleHelpIcon size={24} className={headerGlyph} focusable="false" />
                <span aria-hidden="true" className={headerWord}>
                  {HELP.label}
                </span>
              </Link>
            )}
            <AccountLink
              ownLinks={ownLinks}
              icons={{
                person: <UserRoundIcon size={24} className={headerGlyph} focusable="false" />,
                tick: <CheckIcon size={10} className="size-2.5" focusable="false" />,
              }}
            />
            {/* The count comes with the bag, at step 10. */}
            {ownLinks.includes("/bag") && <BagLink count={0} />}
          </div>
          <CheckoutLinks ownLinks={ownLinks} />
        </div>
      </PinnedRow>
      {header.length > 0 && (
        <nav
          aria-label="Primary"
          className={`hidden border-b-1 border-jute md:block ${OFF_CHECKOUT}`}
        >
          <div className={pageContainer}>
            <NavStrip
              before={<ChevronLeftIcon size={20} className="size-5" focusable="false" />}
              after={<ChevronRightIcon size={20} className="size-5" focusable="false" />}
            >
              <NavLinks items={header} />
            </NavStrip>
          </div>
        </nav>
      )}
    </header>
  )
}
