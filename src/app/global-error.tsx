"use client"
// Next.js draws this in the browser, in the place of a root layout that failed: the store's, the
// template's or the admin panel's.

import { usePathname } from "next/navigation"

import { KA } from "@/components/layout/mark"
import { WaitingButton } from "@/components/ui/waiting-button"
import type { ErrorPageProps } from "@/lib/error-page"
import { ERROR_WORDS } from "@/lib/error-words"
import { isPaying, WERE_YOU_PAYING } from "@/lib/paying"
import { useTryAgain } from "@/lib/try-again"

// It carries its own style, in the design's colours, sizes, shadows and focus ring. Next.js would send
// whatever stylesheet and typeface it asked for with every page of the store and of the admin panel, and
// neither may come when a page fails. The template's stylesheet, which stays with a page of the template's
// that failed, keeps the page invisible until a script marks it. No stylesheet sets a long word smaller
// here, so the heading and the store's name are held to a share of a narrow screen. The waiting button
// brings its own markup: two labels in one cell, the one not shown `invisible`, and a spinner.
const STYLE = `
html { opacity: 1 !important; background: #f9f2e5; color: #221c16 }
body { display: grid; align-items: center; box-sizing: border-box; min-height: 100svh; margin: 0; padding: 20px; font: 1rem/1.5625 system-ui, sans-serif; text-align: center }
main { box-sizing: border-box; width: 100%; max-width: 45rem; margin: 0 auto; padding: 36px 16px 24px; border-radius: 16px; background: #fffbf4; box-shadow: 0 0 0 1px rgb(34 28 22 / 0.07), 0 1px 2px -1px rgb(34 28 22 / 0.1), 0 2px 6px rgb(34 28 22 / 0.05) }
h1 { margin: 24px 0 28px; outline: none; font-size: min(1.75rem, 14vw); line-height: 1.1786; font-weight: 700; letter-spacing: -0.02em; text-wrap: balance }
p { margin: 24px 0 0 }
a, button { display: flex; align-items: center; justify-content: center; box-sizing: border-box; min-height: 52px; padding: 8px 32px; border: 1.5px solid #221c16; border-radius: 999px; background: none; color: #221c16; font: 700 1rem/1.25 system-ui, sans-serif; text-decoration: none; cursor: pointer; transition: background-color 150ms, scale 160ms }
button { border-color: transparent; background: #f2b035 }
a:active { background: #f4e9d6 }
button:active { background: #e39b1b }
.logo { flex-direction: column; gap: 10px; width: fit-content; margin: 0 auto; padding: 0; border: 0; background: none !important; font-size: min(1.1875rem, 7vw); letter-spacing: -0.01em }
.ways { display: grid; gap: 12px }
button > span { display: grid }
button > span > span { grid-area: 1/1; display: flex; align-items: center; justify-content: center; gap: 8px }
button span span span, button svg { width: 20px; height: 20px }
button svg { animation: turn 800ms linear infinite }
.invisible { visibility: hidden }
@keyframes turn { to { rotate: 360deg } }
@keyframes breathe { 50% { opacity: 0.45 } }
@media (width >= 48rem) {
main { padding: 48px; border-radius: 24px }
h1 { font-size: clamp(1.875rem, max(1.721rem + 0.631vw, 1.202rem + 1.442vw), 2.5rem); line-height: 1.0909 }
.ways { display: flex; justify-content: center }
}
@media (prefers-reduced-motion: no-preference) { a:active, button:active { scale: 0.97 } }
@media (prefers-reduced-motion: reduce) { button svg { animation: breathe 1.6s ease-in-out infinite } }
@media (forced-colors: active) { main, button { border: 1.5px solid } }
a:focus-visible, button:focus-visible { outline: 2px solid #221c16; outline-offset: 0; box-shadow: 0 0 0 5px #fce7b8 }
`

/**
 * The page for one that couldn't load at all, not even its header: the logo, another try and a way home on
 * one sheet. Each link loads its page whole, since the page left behind can't be trusted to change by itself.
 */
export default function GlobalError({ retry }: ErrorPageProps) {
  const path = usePathname()
  const { box, isTrying, tryAgain } = useTryAgain<HTMLElement>(retry)
  return (
    <html lang="en-IN">
      <body>
        {/* The page's own title went with its root layout. */}
        <title>{`${ERROR_WORDS.tab} | ArtisanKatha`}</title>
        <style>{STYLE}</style>
        <main ref={box}>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the whole page comes again */}
          <a href="/" className="logo" aria-label="artisankatha, home">
            {/* The store's mark (mark.tsx). Its 20 stitches are one dashed line here, since their outlines
                would weigh on every page. */}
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
              />
              <path d={KA} transform="translate(28.07,81.56) scale(0.7658)" fill="#221c16" />
            </svg>
            <span>artisankatha</span>
          </a>
          <h1 tabIndex={-1}>{ERROR_WORDS.whole}</h1>
          <div className="ways">
            <WaitingButton waiting={ERROR_WORDS.trying} isWaiting={isTrying} onClick={tryAgain}>
              {ERROR_WORDS.retry}
            </WaitingButton>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the whole page comes again */}
            <a href="/">{ERROR_WORDS.home}</a>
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
