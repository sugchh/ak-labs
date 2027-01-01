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

// Forced colours take a sheet's fill and its shadow away, so there it has an edge.
const paper = "rounded-md bg-cotton shadow-rest md:rounded-lg forced-colors:border"

/** A sheet of cotton on cloth, for one job (DESIGN.md, Elevation & Depth). */
export const sheet = `${paper} px-[16px] py-5 md:p-8`

/**
 * A sheet that holds one centred thing and no form, such as an error page's: at most 720 px wide, with 48 px
 * at its sides from 768 px. Each says what it keeps above and below.
 */
export const centredSheet = `${paper} mx-auto flex w-full max-w-180 flex-col items-center px-[16px] text-center md:px-12`

/**
 * The least height of a page's main part. On a page shorter than the screen it leaves the header its room,
 * and 4rem in which the footer shows.
 */
export const mainRoom =
  "min-h-[calc(100svh-11rem)] md:min-h-[calc(100svh-15.5rem)] lg:min-h-[calc(100svh-15rem)]"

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

// An error page's sheet lies on cloth, and the footer follows it. On a screen taller than the whole page the
// cloth fills what is left, so the footer ends at the foot.
export const ERROR_PAGE =
  "has-[[data-route-error]]:flex has-[[data-route-error]]:min-h-svh has-[[data-route-error]]:flex-col"
export const MAIN_OF_ERROR_PAGE =
  "group-has-[[data-route-error]]/page:min-h-0 group-has-[[data-route-error]]/page:grow group-has-[[data-route-error]]/page:bg-cloth"

/** A 44 px circle in the header. With the text enlarged it grows no wider than a fifth of the screen. */
const circle = "inline-flex h-11 w-[min(2.75rem,20vw)] shrink-0"
const answering =
  "press press-icon items-center justify-center rounded-pill border border-transparent text-kajal no-underline answer:bg-khadi"

/** The menu's button: a plain circle round a 24 px kajal icon. */
export const menuButton = `${circle} ${answering}`

/**
 * The place of a header icon with its word under it, which the account holds empty while the session is
 * read: 52 px each way, and 64 px wide from 768 px. Where the row has no room for the words they all go
 * together (theme.css's worded), and the place is a circle.
 */
export const headerIconPlace = `${circle} worded:h-13 worded:w-13 md:worded:w-16`

/** A header icon with its word, 2 px apart: khadi with 12 px corners under the pointer and a press. */
export const headerIcon = `${headerIconPlace} ${answering} flex-col gap-0.5 worded:rounded-thumb`

/** The icon of one: 22 px in a line of 24 px over its word, and 24 px alone. Its attribute stays 24. */
export const headerGlyph = "size-6 worded:my-px worded:size-5.5"

/** Its word. The link has a name of its own, so a screen reader passes over it. */
export const headerWord =
  "hidden text-label leading-4 font-semibold whitespace-nowrap [letter-spacing:0] worded:block"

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
