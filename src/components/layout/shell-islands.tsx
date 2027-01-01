"use client"
// Four small islands that every page loads: the header's pinned row, the loader's way to the top, the
// message that a press came to nothing, and the search form. They share a file because each one's own would
// cost every page 0.5 to 0.9 KB more.

import { useRouter } from "next/navigation"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react"

import { ifLost, keepPage, refuse, type Lost } from "@/lib/offline"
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

/** How long the message takes to leave, as its animation does (theme.css's toast-out). */
const LEAVES_MS = 200

/**
 * Keeps the page when a press comes to nothing (lib/offline.ts), and says so over whatever is open. The
 * server draws all of it but its words (lost-message.tsx). It stays until Close, until "Try again", which
 * presses the same thing again, or until the page changes, and the next one waits until it has left.
 *
 * Its words have a place on the page from the start, so that a screen reader hears them arrive. The buttons
 * stand beside them and are no part of them. An open menu hides the page from a screen reader, but for what
 * has an `aria-live`: hence the one that is off, for the buttons.
 */
export function LostLine({
  icon,
  className,
  children,
}: Readonly<{ icon: ReactNode; className: string; children: ReactNode }>) {
  const router = useRouter()
  const box = useRef<HTMLDivElement>(null)
  const [line, setLine] = useState<Lost & { press: number }>()
  const [isLeaving, setIsLeaving] = useState(false)
  const next = useRef<Lost>(undefined)
  const left = useRef<Promise<unknown>>(undefined)
  const cameFrom = useRef<HTMLElement>(undefined)

  const say = useCallback((lost?: Lost) => {
    next.current = lost
    setIsLeaving(true)
    // With nothing there, the message comes at once.
    left.current ??= new Promise<void>((done) =>
      box.current?.className ? setTimeout(done, LEAVES_MS) : done()
    )
    void left.current.then(() => {
      left.current = undefined
      if (next.current !== lost) return
      // The buttons go, and with them the focus of whoever pressed one by a key.
      if (!lost && box.current?.contains(document.activeElement))
        cameFrom.current?.focus({ preventScroll: true })
      setIsLeaving(false)
      // The same words at the next press are new ones, which a screen reader hears again.
      setLine((before) => lost && { ...lost, press: (before?.press ?? 0) + 1 })
    })
  }, [])
  useEffect(() => keepPage({ say, go: (address) => router.push(address) }), [say, router])
  // The page keeps the message's room, and the gap of 24 px under it, at its end (theme.css).
  useEffect(
    () =>
      document.documentElement.style.setProperty(
        "--toast-height",
        line ? `${(box.current?.offsetHeight ?? 0) + 24}px` : ""
      ),
    [line]
  )

  return (
    <div
      ref={box}
      aria-live="off"
      data-leaving={isLeaving || undefined}
      className={line && className}
      onFocus={({ currentTarget, relatedTarget }) => {
        if (relatedTarget instanceof HTMLElement && !currentTarget.contains(relatedTarget))
          cameFrom.current = relatedTarget
      }}
      onClick={({ target }) => {
        const button = target instanceof Element && target.closest("button")
        if (!button || !line || isLeaving) return
        say()
        if ("again" in button.dataset) line.again()
      }}
    >
      <div className="flex items-center gap-3">
        {line && icon}
        <p role="status" aria-live="polite">
          {line && <span key={line.press}>{line.words}</span>}
        </p>
      </div>
      {line && children}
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
        const form = event.currentTarget
        // Its word stays, and the browser's own error page never takes the store's place.
        if (!navigator.onLine) {
          event.preventDefault()
          return refuse(() => form.requestSubmit())
        }
        const main = document.querySelector("main")
        const field = form.elements.namedItem("q")
        if (!main || !(field instanceof HTMLInputElement)) return
        // An error, or a page of results that doesn't exist, takes the search page's place at its own
        // address. Next.js keeps it there until the path changes, so the form loads the results.
        const searchPage = main.querySelector("[data-search-loader]")
        if (location.pathname === action && !searchPage) return
        event.preventDefault()
        const term = field.value
        // A search empties its field, so a second press of Search while it waits has no word to send.
        if (searching && !term) return
        const query = String(new URLSearchParams({ q: term }))
        ifLost({
          undo: () => {
            if (field.value === field.defaultValue) field.value = term
          },
          again: () => form.requestSubmit(),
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
