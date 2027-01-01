"use client"
// Next.js draws this in the browser, in the place of a root layout that failed: the store's, the
// template's or the admin panel's.

import { usePathname } from "next/navigation"
import { useEffect, useRef, useState, useTransition } from "react"

import { KA } from "@/components/layout/mark"
import type { ErrorPageProps } from "@/lib/error-page"
import { ERROR_WORDS } from "@/lib/error-words"
import { isStoreAway, NO_ANSWER, OFFLINE, PATIENCE_MS } from "@/lib/patience"
import { isPaying, WERE_YOU_PAYING } from "@/lib/paying"

// It carries its own style, in the design's colours, sizes, shadows and focus ring. Next.js would send
// whatever stylesheet and typeface it asked for with every page of the store and of the admin panel, and
// neither may come when a page fails. A page of the store's leaves its stylesheet behind, and with it the
// typeface, which Next.js names after its constant in (store)/fonts.ts: `ui`. The template's stylesheet, which stays with a page of the template's
// that failed, keeps the page invisible until a script marks it. No stylesheet sets a long word smaller
// here, so the heading and the store's name are held to a share of a narrow screen.
const STYLE = `
html { opacity: 1 !important; background: #f9f2e5; color: #221c16 }
body { display: grid; align-items: center; box-sizing: border-box; min-height: 100svh; margin: 0; padding: 20px; font: 1rem/1.5625 ui, system-ui, sans-serif; text-align: center }
main { box-sizing: border-box; width: 100%; max-width: 45rem; margin: 0 auto; padding: 36px 16px 24px; border-radius: 16px; background: #fffbf4; box-shadow: 0 0 0 1px rgb(34 28 22 / 0.07), 0 1px 2px -1px rgb(34 28 22 / 0.1), 0 2px 6px rgb(34 28 22 / 0.05) }
h1 { margin: 24px 0 28px; outline: none; font-size: min(1.75rem, 14vw); line-height: 1.1786; font-weight: 700; letter-spacing: -0.02em; text-wrap: balance }
p { margin: 24px 0 0 }
h1 + p { margin: 0; font-size: clamp(1.0625rem, 1.024rem + 0.158vw, 1.125rem); line-height: 1.5556; font-weight: 500 }
h1 + p:not(:empty) { margin: -16px 0 28px }
a, button { display: flex; align-items: center; justify-content: center; box-sizing: border-box; min-height: 52px; padding: 8px 32px; border: 1.5px solid #221c16; border-radius: 999px; box-shadow: 0 1px 2px rgb(34 28 22 / 0.08); color: #221c16; font: 700 1rem/1.25 ui, system-ui, sans-serif; text-decoration: none; cursor: pointer; transition: background-color 150ms, scale 160ms cubic-bezier(0.23, 1, 0.32, 1) }
button { border-width: 0; background: #f2b035; box-shadow: inset 0 1px 0 rgb(255 251 244 / 0.55), inset 0 -1px 0 rgb(34 28 22 / 0.12), 0 1px 2px rgb(34 28 22 / 0.2), 0 4px 10px -4px rgb(227 155 27 / 0.55) }
a:active { background: #f4e9d6 }
button:active:not([aria-busy]) { background: #e39b1b }
.logo { flex-direction: column; gap: 10px; width: fit-content; margin: 0 auto; padding: 0; border: 0; background: none !important; box-shadow: none; font-size: min(1.1875rem, 7vw); letter-spacing: -0.01em }
.ways { display: grid; gap: 12px }
button[aria-busy]::before { content: ""; box-sizing: border-box; width: 20px; height: 20px; margin-right: 8px; border: 2px solid; border-right-color: rgb(34 28 22 / 0.25); border-radius: 50%; animation: turn 800ms linear infinite }
@keyframes turn { to { rotate: 360deg } }
@keyframes breathe { 50% { opacity: 0.45 } }
@media (width >= 48rem) {
main { padding: 48px; border-radius: 24px }
h1 { font-size: clamp(1.875rem, max(1.721rem + 0.631vw, 1.202rem + 1.442vw), 2.5rem); line-height: 1.0909 }
.ways { display: flex; justify-content: center }
button { min-width: 12rem }
}
@media (prefers-reduced-motion: no-preference) { a:active, button:active:not([aria-busy]) { scale: 0.97 } }
@media (prefers-reduced-motion: reduce) { button[aria-busy]::before { animation: breathe 1.6s ease-in-out infinite } }
@media (forced-colors: active) { main, button { border: 1.5px solid } }
a:focus-visible, button:focus-visible { outline: 2px solid #221c16; outline-offset: 0; box-shadow: 0 0 0 5px #fce7b8 }
`

/**
 * The page for one that couldn't load at all, not even its header: the logo, another try and a way home on
 * one sheet. Each link loads its page whole, since the page left behind can't be trusted to change by itself.
 * What keeps a page while the line is cut went with the layout (lib/offline.ts), so this asks whether the
 * store is there before it tries again, and says so when it isn't.
 */
export default function GlobalError({ retry }: ErrorPageProps) {
  const path = usePathname()
  const heading = useRef<HTMLHeadingElement>(null)
  const [isTrying, startTrying] = useTransition()
  const [words, setWords] = useState("")
  const sayLost = () => {
    setWords(navigator.onLine ? NO_ANSWER : OFFLINE)
    // What has the focus already is read again once it has lost it.
    heading.current?.blur()
    heading.current?.focus()
  }
  useEffect(() => heading.current?.focus(), [])
  const tryAgain = () =>
    startTrying(async () => {
      setWords("")
      const asked = { method: "HEAD", signal: AbortSignal.timeout(PATIENCE_MS) }
      const answer = await fetch(location.href, asked).catch(() => null)
      if (answer && !isStoreAway(answer.status)) retry()
      else sayLost()
    })
  return (
    <html lang="en-IN">
      <body>
        {/* The page's own title went with its root layout. */}
        <title>{`${ERROR_WORDS.tab} | ArtisanKatha`}</title>
        <style>{STYLE}</style>
        <main>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the whole page comes again */}
          <a href="/" className="logo" aria-label="artisankatha, home">
            {/* The store's mark (mark.tsx). Its 20 stitches are one dashed line here, since their outlines
                would weigh on every page. The line starts between two of them, where no end of it shows. */}
            <svg viewBox="0 0 120 120" width="72" height="72" aria-hidden="true" focusable="false">
              <circle cx="60" cy="60" r="60" fill="#f2b035" />
              <circle
                cx="60"
                cy="60"
                r="51"
                pathLength="360"
                fill="none"
                stroke="#221c16"
                strokeWidth="5"
                strokeDasharray="10.11 7.89"
                strokeDashoffset="-4"
                transform="rotate(-4 60 60)"
              />
              <path d={KA} transform="translate(28.07,81.56) scale(0.7658)" fill="#221c16" />
            </svg>
            <span>artisankatha</span>
          </a>
          <h1 ref={heading} tabIndex={-1}>
            {ERROR_WORDS.whole}
          </h1>
          <p role="status">{words}</p>
          <div className="ways">
            <button
              type="button"
              aria-disabled={isTrying || undefined}
              aria-busy={isTrying || undefined}
              onClick={isTrying ? undefined : tryAgain}
            >
              {isTrying ? ERROR_WORDS.trying : ERROR_WORDS.retry}
            </button>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the whole page comes again */}
            <a
              href="/"
              onClick={(event) => {
                if (navigator.onLine) return
                event.preventDefault()
                sayLost()
              }}
            >
              {ERROR_WORDS.home}
            </a>
          </div>
          {isPaying(path) && (
            <p>
              <strong>{WERE_YOU_PAYING.question}</strong> {WERE_YOU_PAYING.answer}
            </p>
          )}
        </main>
      </body>
    </html>
  )
}
