"use client"
// Four small islands that every page loads: the header's pinned row, the loader's way to the top, the
// line that says a press found no connection, and the search form. They share a file because each one's own would cost every page 0.5 to 0.9 KB more.

import { useRouter } from "next/navigation"
import { useEffect, useLayoutEffect, useRef, useState, useTransition, type ReactNode } from "react"

import { ifLost, keepPage, sayOffline } from "@/lib/offline"
import { followScroll } from "@/lib/scroll-way"

// The header's top row, pinned to the top of the screen under the checkout's hold bar.
// A page scrolled down slides it out of view once the header's end has left the screen, and a page
// scrolled up brings it back alone. The checkout's row always stays. A script follows the scroll in every
// browser, since none answers in CSS how far the page went: less than 6 px neither hides the row nor
// brings it back.
//
// The row sticks inside a taller box, the pin, whose foot lies over the page: it draws nothing and
// lets every press through, and its margin gives the foot's room back to the page. The pin itself
// sticks once the header's length has scrolled by, and only then does the row leave or slide. At the
// page's top the header is whole and still, on a page just opened too. `--header-foot` is that length
// less the announcement bar, which the pin starts under: the row's, and from 768 px the navigation's,
// 69 px, or 61 px from 1,024 px.
//
// Where the root keeps the row no room (theme.css's --header-row-height), as with the text enlarged
// on a phone, both tops are far above the screen, so the header scrolls away with the page.
const PIN =
  "pointer-events-none sticky top-[calc(var(--header-top)-var(--header-foot))] z-20 mb-[calc(var(--header-foot)*-1)] [--header-foot:var(--header-row-height)] [--header-top:calc(var(--hold-bar-height)+min(0px,(var(--header-row-height)-1px)*99999))] after:block after:h-(--header-foot) md:[--header-foot:calc(var(--header-row-height)+--spacing(17)+1px)] lg:[--header-foot:calc(var(--header-row-height)+--spacing(15)+1px)]"
// It slides over 280 ms, and under reduced motion it fades where it stands. Out of view it still
// takes the keyboard's focus, which brings it back. The words under its icons ask it for their room.
const ROW =
  "pointer-events-auto sticky top-(--header-top) border-b-1 border-jute bg-cotton [container:header-row/inline-size] in-data-row:transition-[translate,opacity] in-data-row:duration-280 in-data-row:ease-slide motion-reduce:in-data-row:duration-less-motion header-away:pointer-events-none motion-safe:header-away:-translate-y-full motion-reduce:header-away:opacity-0"

/** Whether the pin has reached the place it sticks at, so the header's end has left the screen. */
function isStuck(pin: HTMLElement): boolean {
  return pin.getBoundingClientRect().top <= parseFloat(getComputedStyle(pin).top) + 0.5
}

/**
 * The header's top row, pinned to the top of the screen: it leaves as the page is read down, and
 * comes back alone on the way up.
 */
export function PinnedRow({ children }: Readonly<{ children: ReactNode }>) {
  const pin = useRef<HTMLDivElement>(null)
  // Where the row is while the pin sticks. At the page's top it is in its place, and nothing slides.
  const [row, setRow] = useState<"shown" | "away">()
  useEffect(() => {
    const follow = followScroll(window.scrollY)
    const onScroll = () => {
      const { scrollHeight, clientHeight } = document.documentElement
      const way = follow(window.scrollY, scrollHeight - clientHeight)
      if (!pin.current || !isStuck(pin.current)) setRow(undefined)
      else if (way) setRow(way === "down" ? "away" : "shown")
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  return (
    <div ref={pin} data-row={row} className={PIN}>
      <div className={ROW}>{children}</div>
    </div>
  )
}

/**
 * Brings the window to the top as the loader takes a page's place (page-loader.tsx).
 * Next.js does so only once the next page is ready, so after a press from far down a listing the
 * loader stood above the screen. A first visit's loader is the server's HTML, where no effect runs,
 * so a link to a part of a page still lands on it.
 */
export function StartAtTop() {
  useLayoutEffect(() => {
    // In braces, so nothing is returned: Chrome's scrollTo answers with a promise, whatever its type
    // says, and React would call it as the effect's clean-up.
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [])
  return null
}

/** How long the line about a lost press stays, as a toast that asks for nothing does. */
const LINE_MS = 6000

/**
 * Keeps the page when the line is cut (lib/offline.ts), and says so on the toast's kajal slip, over whatever
 * is open. The place is in the page from the start, so that a screen reader hears its words arrive, and an
 * open menu, which hides the page from one, leaves an `aria-live` region alone.
 */
export function OfflineLine() {
  const [line, setLine] = useState({ words: "", press: 0 })
  useEffect(() => keepPage((words) => setLine(({ press }) => ({ words, press: press + 1 }))), [])
  useEffect(() => {
    if (!line.words) return
    const timer = setTimeout(() => setLine({ ...line, words: "" }), LINE_MS)
    return () => clearTimeout(timer)
  }, [line])
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-5 bottom-[calc(var(--buy-bar-height)+1rem)] z-60 md:inset-x-8 md:bottom-8 lg:inset-x-10"
    >
      {line.words && (
        // The same words at the next press are a new line, which a screen reader hears again.
        <p
          key={line.press}
          className="flex min-h-14 w-fit max-w-full animate-toast-in items-center rounded-thumb border border-transparent bg-kajal px-4 py-2 font-medium text-cotton"
        >
          {line.words}
        </p>
      )}
    </div>
  )
}

/**
 * The form around each search field. It is a plain GET form until the page's scripts run,
 * and from then on a search changes the page in place, as Sort and the filters do.
 *
 * While its search waits the form marks itself, and the search page shows its loader by the mark. From
 * any other page the page's loader comes with the search page's shell, which
 * typing fetches ahead, so it stands at once. A focus can come before the scripts run, and be missed.
 */
export function SearchForm({
  action,
  className,
  children,
}: Readonly<{ action: string; className?: string; children: ReactNode }>) {
  const router = useRouter()
  const [searching, search] = useTransition()
  return (
    <form
      action={action}
      className={className}
      data-searching={searching || undefined}
      onInput={() => router.prefetch(action)}
      onSubmit={(event) => {
        // Its word stays, and the browser's own error page never takes the store's place.
        if (!navigator.onLine) {
          event.preventDefault()
          return sayOffline()
        }
        const main = document.querySelector("main")!
        // An error, or a page of results that doesn't exist, takes the search page's place at its own
        // address. Next.js keeps it there until the path changes, so the form loads the results.
        const searchPage = main.querySelector("[data-search-loader]")
        if (location.pathname === action && !searchPage) return
        event.preventDefault()
        const form = event.currentTarget
        const term = String(new FormData(form).get("q"))
        // A search empties its field, so a second press of Search while it waits has no word to send.
        if (searching && !term) return
        const query = String(new URLSearchParams({ q: term }))
        const field = form.elements.namedItem("q") as HTMLInputElement
        ifLost(() => {
          if (field.value === field.defaultValue) field.value = term
        })
        search(() => router.push(`${action}?${query}`))
        form.reset()
        // Where "Skip to content" leads: the results come in here, and a phone's keyboard closes.
        main.focus({ preventScroll: true })
        // Next.js opens a page at its top once it is ready, but leaves the scroll as it is in two
        // cases: the start of the page left is still on the screen, or the search is the one its
        // address holds already, however that is spelt ("%20" or "+").
        if (
          main.getBoundingClientRect().top >= 0 ||
          String(new URLSearchParams(location.search)) === query
        )
          window.scrollTo({ top: 0, behavior: "instant" })
      }}
    >
      {children}
    </form>
  )
}
