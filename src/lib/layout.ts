/**
 * The page's column: one width and one set of margins for the header, each page and the footer. A phone's
 * margins stay 20 px whatever the size of its text, so a narrow column keeps the room for the words.
 */
export const pageContainer = "mx-auto box-content max-w-page px-[20px] md:px-8 lg:px-10 xl:px-16"

/**
 * The frame of a page that opens with its trail: its space under the header and over the footer. It isn't
 * the page's column, so that a band can cross the screen.
 */
export const pageFrame = "pt-4 pb-12 lg:pt-6 lg:pb-18"

/**
 * A sheet of cotton on cloth, for one job (DESIGN.md, Elevation & Depth). Its edge is clear, and forced
 * colours paint it.
 */
export const sheet =
  "rounded-md border border-transparent bg-cotton px-[16px] py-5 shadow-rest md:rounded-lg md:p-8"

/** The capitals over a group of links: the footer's columns and the menu's help. */
export const groupLabel = "text-label text-dust uppercase"

// The layout is one for every page and can't know the page, so the bar, the header and the footer read
// a page's marker through the body. Each class is a whole literal, since Tailwind reads the classes as
// written.

/**
 * The header and the footer under a phone's search start, which covers the screen: invisible, so neither
 * the focus nor a screen reader meets them, and in their boxes, so nothing moves. While a search waits
 * the loader takes the start's place, and the header comes back.
 */
export const UNDER_SEARCH_START =
  "max-md:group-[:has([data-search-start]):not(:has([data-searching]))]/page:invisible"

/**
 * The footer while another search waits on the search page: invisible, so the loader stands alone from
 * the end of the results too.
 */
export const UNDER_SEARCH_LOADER =
  "group-[:has([data-searching]):has(main>[data-search-loader])]/page:invisible"

// The checkout's reduced header, read from the checkout's own marker. Its parts are in every page's
// header, hidden, and take the place of the menu, the search, the account, the bag and the navigation
// while the checkout is the page shown (checkout-links.tsx). The announcement bar and the footer give
// way too.
export const OFF_CHECKOUT = "group-has-[[data-checkout]]/page:hidden"
export const ON_CHECKOUT = "group-has-[[data-checkout]]/page:flex"
export const ON_PHONE_CHECKOUT = "max-md:group-has-[[data-checkout]]/page:inline-flex"

/** An error page is calm, so the announcement bar gives way to it. */
export const OFF_ERROR_PAGE = "group-has-[[data-route-error]]/page:hidden"
/** What stands on an error page alone. The browser draws that page, and this comes from the server. */
export const ON_ERROR_PAGE = "hidden group-has-[[data-route-error]]/page:block"

/**
 * A header icon's place: a 44 px box. The account holds it empty while the session is read. With the
 * text enlarged it grows no wider than a fifth of the screen, so a phone's four stand side by side.
 */
export const headerIconPlace = "inline-flex h-11 w-[min(2.75rem,20vw)] shrink-0"

/** A header icon: a 44 px plain circle round a 24 px kajal icon, khadi under the pointer. */
export const headerIcon = `${headerIconPlace} items-center justify-center rounded-pill border border-transparent text-kajal no-underline transition-colors hover:bg-khadi active:bg-khadi`

// A panel's side padding on a phone, and a large button's inside one, at 16, 24 and 32 px: the step
// at the default text size, and with the text enlarged no more than the step's share of a 360 px
// screen, so a phone's narrow column keeps for the words the room the padding would double into.
// From 768 px the step stands.
export const phoneInset4 = "max-md:px-[clamp(16px,calc(100vw*16/360),--spacing(4))]"
export const phoneInset6 = "max-md:px-[clamp(24px,calc(100vw*24/360),--spacing(6))]"
export const phoneInset8 = "max-md:px-[clamp(32px,calc(100vw*32/360),--spacing(8))]"

/**
 * A link set in a line of text, in Body or Lead: bold, and 44 px tall to the pointer while its line keeps its
 * height, since the padding of a word in a line moves no line. Under a pointer and a press it turns kajal and
 * its line thickens.
 */
export const textLink = "py-3.25 font-bold transition-colors answer:text-kajal answer:decoration-2"
