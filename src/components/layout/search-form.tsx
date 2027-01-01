import { SearchIcon } from "@/components/icons/drawn"
import { StoreLink as Link } from "@/components/layout/store-link"

import { SearchField } from "@/components/layout/search-field"
import { SearchForm } from "@/components/layout/shell-islands"
import { SEARCH_HINT } from "@/lib/copy"
import { headerGlyph, headerIcon, headerWord } from "@/lib/layout"

// Search in the header (DESIGN.md, Header). From 1,024 px the field stands in the row between the
// lockup and the icons. Below that an icon leads to the search page, whose own field takes the
// focus as it opens. There is no search dialog and no list that opens as the shopper types: each
// search is a page, so Back goes where a shopper expects.

const SEARCH_PATH = "/search"

/**
 * The header's field. Enter searches, so the form has no button. SearchForm, which the other fields
 * use too, stands with the islands that every page loads (shell-islands.tsx).
 */
export function HeaderSearch() {
  return (
    <search>
      <SearchForm action={SEARCH_PATH}>
        <SearchField id="site-search" height="header" placeholder={SEARCH_HINT} />
      </SearchForm>
    </search>
  )
}

/** The icon below 1,024 px. */
export function SearchLink() {
  return (
    <Link
      href={{ pathname: SEARCH_PATH }}
      aria-label="Search"
      className={`${headerIcon} lg:hidden`}
    >
      <SearchIcon size={24} className={headerGlyph} focusable="false" />
      <span aria-hidden="true" className={headerWord}>
        Search
      </span>
    </Link>
  )
}
