import { readFileSync } from "node:fs"

import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import GlobalError from "./global-error"

// The page for one that couldn't load at all. errors.e2e.spec.ts opens it in a browser.
const read = (file: string) => readFileSync(`${import.meta.dirname}/${file}`, "utf8")
const drawnAt = (path: string) =>
  renderToStaticMarkup(
    <PathnameContext value={path}>
      <GlobalError error={new Error()} reset={() => {}} retry={() => {}} />
    </PathnameContext>
  )

describe("the page for one that couldn't load at all", () => {
  it("brings no stylesheet and no typeface, since Next.js would send them with every page", () => {
    const imported = [...read("global-error.tsx").matchAll(/ from "(.+)"|import "(.+)"/g)]
    expect(imported.map(([, from, bare]) => from ?? bare)).toEqual([
      "next/navigation",
      "@/components/layout/mark",
      "@/lib/error-page",
      "@/lib/error-words",
      "@/lib/paying",
    ])
  })

  it("has the design's own colours, and the mark of the browser's tab", () => {
    const theme = read("(store)/theme.css")
    const colours = new Set(drawnAt("/").match(/#[\da-f]{6}\b/g))
    expect(colours.size).toBeGreaterThan(2)
    for (const colour of colours) expect(theme).toContain(`: ${colour};`)
    const icon = read("(store)/icon.svg")
    for (const [, d, place] of drawnAt("/").matchAll(/<path d="(.+?)" transform="(.+?)"/g)) {
      expect(icon).toContain(`d="${d}"`)
      expect(icon).toContain(`transform="${place}"`)
    }
  })

  // FRM-14
  it.each([
    ["/checkout", true],
    ["/checkout/confirm-order", true],
    ["/order/confirmed/12", true],
    ["/orders/12", true],
    ["/", false],
    ["/orders", false],
    ["/order-of-the-day", false],
    ["/checkouts", false],
  ])("asks about a payment on the checkout and what follows it alone: %s, %s", (path, asked) => {
    expect(drawnAt(path).includes("Were you paying?")).toBe(asked)
  })
})
