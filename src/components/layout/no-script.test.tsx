import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { NeedsScript } from "./no-script"

// no-script.e2e.spec.ts opens every page with JavaScript off.
it.each([null, ""])("names no number once the store owner has taken it out: %j", (whatsApp) => {
  expect(renderToStaticMarkup(<NeedsScript whatsApp={whatsApp} link="" />)).toBe(
    "<p>This store needs JavaScript. Turn it on.</p>"
  )
})
