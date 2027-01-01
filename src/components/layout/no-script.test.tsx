import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { NeedsScript, NoScriptSheet } from "./no-script"

// no-script.e2e.spec.ts opens every page with JavaScript off.
const words = (markup: string) =>
  markup
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()

it.each([null, ""])("names no number once the store owner has taken it out: %j", (whatsApp) => {
  expect(renderToStaticMarkup(<NeedsScript whatsApp={whatsApp} link="" />)).toBe(
    "<p>This store needs JavaScript. Turn it on.</p>"
  )
  const sheet = renderToStaticMarkup(<NoScriptSheet whatsApp={whatsApp} hours={null} />)
  expect(words(sheet)).toBe("This store needs JavaScript. Turn it on.")
  expect(sheet).not.toContain("<a ")
})

it("leaves the page's one h1 to the words that follow the sheet", () => {
  const sheet = renderToStaticMarkup(<NoScriptSheet whatsApp="917477793196" hours={null} />)
  expect(sheet).not.toContain("<h1")
  expect(sheet).toMatch(/<h2 [^>]*text-h1[^>]*>.*This store needs JavaScript\..*<\/h2>/)
})
