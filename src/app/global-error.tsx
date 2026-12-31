"use client"
// Next.js draws this in the browser, in the place of a root layout that failed: the store's, the
// template's or the admin panel's.

import { usePathname } from "next/navigation"

import { KA } from "@/components/layout/mark"
import type { ErrorPageProps } from "@/lib/error-page"
import { ERROR_WORDS } from "@/lib/error-words"
import { isPaying, WERE_YOU_PAYING } from "@/lib/paying"

// It carries its own style, in the design's colours. Next.js would send whatever stylesheet and typeface it
// asked for with every page of the store and of the admin panel, and neither may come when a page fails.
// The template's stylesheet, which stays with a page of the template's that failed, keeps the page
// invisible until a script marks it.
const STYLE = `
html { opacity: 1 !important; background: #fffbf4; color: #221c16; font: 16px/25px system-ui, sans-serif }
body { margin: 0; text-align: center }
header { border-bottom: 1px solid #e4d5bc; padding: 12px 20px; text-align: left }
main { max-width: 640px; margin: 0 auto; padding: 48px 20px }
h1 { margin: 0; font-size: 28px; line-height: 34px; font-weight: 700 }
p { margin: 16px 0 32px }
a, button { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; min-height: 52px; color: #221c16; font: inherit; font-weight: 700; text-decoration: none; cursor: pointer }
main a, button { margin: 0 6px 12px; padding: 8px 32px; border: 1.5px solid #221c16; border-radius: 999px; background: none }
button { border-color: transparent; background: #f2b035 }
header a { gap: 10px; font-size: 20px }
a:focus-visible, button:focus-visible { outline: 3px solid #221c16; outline-offset: 2px; box-shadow: none }
`

/**
 * The page for one that couldn't load at all, not even its header: the logo, a way home and another try.
 * Each link loads its page whole, since the page left behind can't be trusted to change by itself.
 */
export default function GlobalError({ retry }: ErrorPageProps) {
  const path = usePathname()
  return (
    <html lang="en-IN">
      <body>
        {/* The page's own title went with its root layout. */}
        <title>{`${ERROR_WORDS.tab} | ArtisanKatha`}</title>
        <style>{STYLE}</style>
        <header>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the whole page comes again */}
          <a href="/" aria-label="artisankatha, home">
            {/* The mark as the browser's tab has it (icon.svg), whose drawing is the lightest. */}
            <svg viewBox="0 0 120 120" width="40" height="40" aria-hidden="true" focusable="false">
              <circle cx="60" cy="60" r="60" fill="#f2b035" />
              <path d={KA} transform="translate(19.61,87.26) scale(0.9685)" fill="#221c16" />
            </svg>
            <span>artisankatha</span>
          </a>
        </header>
        <main>
          <h1>{ERROR_WORDS.title}</h1>
          <p>{ERROR_WORDS.line}</p>
          <button type="button" onClick={retry}>
            {ERROR_WORDS.retry}
          </button>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the whole page comes again */}
          <a href="/">{ERROR_WORDS.home}</a>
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
