"use client"
// Which end of the strip has more links past it is known in the browser alone.

import { useEffect, useRef, useState, type ReactNode } from "react"

// Until 1,024 px the strip reaches over the page's 32 px margins to the screen's edges and scrolls
// sideways there. Its list takes the margin back as padding (nav-links.tsx), so the first item
// starts on the column line, and an item that focus scrolls into view keeps a margin's room.
const STRIP = "overflow-x-auto overscroll-x-contain scroll-px-8 py-3 lg:overflow-visible lg:py-2"
// Where the first link begins and the last one ends. The list itself can't be watched: Next.js puts
// another in its place as the page's address arrives.
const END = "absolute top-1/2 size-px"
// The mark at an edge with more links past it (DESIGN.md, Header). It lets each press through to the link
// under it.
const EDGE =
  "pointer-events-none absolute inset-y-0 flex w-8 items-center justify-center border-jute bg-cotton text-dust lg:hidden"

/**
 * Lucide's chevron, 20 px, drawn here so that its library stays out of every page's first load. The server
 * doesn't hand it over, as it does the account's icons: React sends an icon that the page's trail draws too
 * as a part of the page's own answer, and the header must stand without that (errors.e2e.spec.ts).
 */
function Chevron({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
    >
      <path d={d} />
    </svg>
  )
}

/** The navigation's strip on a tablet, whose edge shows when more links lie past it. */
export function NavStrip({ children }: { children: ReactNode }) {
  const strip = useRef<HTMLDivElement>(null)
  const first = useRef<HTMLSpanElement>(null)
  const last = useRef<HTMLSpanElement>(null)
  const [more, setMore] = useState({ before: false, after: false })
  useEffect(() => {
    const watch = new IntersectionObserver(
      (seen) => {
        for (const { target, isIntersecting } of seen) {
          const edge = target === first.current ? "before" : "after"
          setMore((was) => ({ ...was, [edge]: !isIntersecting }))
        }
      },
      { root: strip.current }
    )
    for (const end of [first, last]) if (end.current) watch.observe(end.current)
    return () => watch.disconnect()
  }, [])
  return (
    <div className="relative -mx-8 lg:mx-0">
      <div
        ref={strip}
        className={STRIP}
        // A browser leaves a link that is cut at the edge as it stands. One that a mouse presses mustn't move
        // under it.
        onFocus={({ target }) =>
          target.matches(":focus-visible") && target.scrollIntoView({ block: "nearest" })
        }
      >
        <div className="relative w-max min-w-full lg:w-auto">
          <span ref={first} className={`${END} left-6`} />
          {children}
          <span ref={last} className={`${END} right-6`} />
        </div>
      </div>
      {more.before && (
        <span aria-hidden="true" data-more="before" className={`${EDGE} left-0 border-r-1`}>
          <Chevron d="m15 18-6-6 6-6" />
        </span>
      )}
      {more.after && (
        <span aria-hidden="true" data-more="after" className={`${EDGE} right-0 border-l-1`}>
          <Chevron d="m9 18 6-6-6-6" />
        </span>
      )}
    </div>
  )
}
