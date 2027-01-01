"use client"
// Next.js moves no focus as a link changes the page, so the browser does what is left: the focus stays on
// the pressed link, or goes nowhere when the link went with its page. This moves it, in both frames.

import { usePathname, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef } from "react"

import "@/lib/history-steps"

/**
 * After a page change, gives the focus to the page's main part, so that the next Tab reaches the page's
 * first control, and says the new page's heading to a screen reader. Next.js's own announcement says the
 * tab's title, whatever it is at that moment, and nothing while the next one is on its way. So the
 * stylesheets switch that one off.
 */
export function PageChange() {
  return (
    <Suspense fallback={null}>
      <Announcement />
    </Suspense>
  )
}

function Announcement() {
  const path = usePathname()
  // A category is a page of its own, though its name is in the query until step 4 gives it an address. A
  // change in the rest of the query, such as another order, is still the same page.
  const category = useSearchParams().get("category")
  const page = `${path}?${category ?? ""}`
  const shown = useRef(page)
  const words = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (shown.current === page) return
    shown.current = page
    const main = document.querySelector("main")
    const announcement = words.current
    if (!main || !announcement) return
    // What a shopper must read next has taken the focus by itself, such as the heading of a page that
    // stopped. A pressed link that stays as the page changes is no such thing, and the keyboard reaches it.
    const { activeElement: focused } = document
    const isRead = focused instanceof HTMLElement && focused.tabIndex < 0 && main.contains(focused)
    // The router has put the page where it starts already, or Back where it was left.
    if (!isRead) main.focus({ preventScroll: true })

    announcement.textContent = ""
    // The loader can stand in the page's place until the heading comes.
    const announce = () => {
      const heading = main.querySelector("h1")
      if (!heading?.textContent.trim()) return
      // One with the focus is read already.
      if (heading !== document.activeElement) announcement.textContent = heading.textContent.trim()
      waiting.disconnect()
    }
    const waiting = new MutationObserver(announce)
    waiting.observe(main, { subtree: true, childList: true, characterData: true })
    announce()
    return () => waiting.disconnect()
  }, [page])

  return <p ref={words} aria-live="assertive" className="sr-only" />
}
