/**
 * "Skip to content", the first link of every page, past the header's links to the page's main part: hidden
 * until the keyboard reaches it, then a kajal pill with cotton words at the page's top left, its focus
 * line cotton (DESIGN.md, Skip link).
 */
export function SkipLink() {
  return (
    <a
      href="#content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-pill focus:bg-kajal focus:px-5 focus:py-2 focus:text-small focus:font-bold focus:text-cotton focus:no-underline focus:outline-cotton"
    >
      Skip to content
    </a>
  )
}
