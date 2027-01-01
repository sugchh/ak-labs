import { readFileSync } from "node:fs"

import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Mark } from "@/components/layout/mark"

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
      "react",
      "@/components/layout/mark",
      "@/lib/error-page",
      "@/lib/error-words",
      "@/lib/patience",
      "@/lib/paying",
    ])
  })

  it("has the design's own colours, and the store's mark with its ring drawn as one line", () => {
    const theme = read("(store)/theme.css")
    const colours = new Set(drawnAt("/").match(/#[\da-f]{6}\b/g))
    expect(colours.size).toBeGreaterThan(2)
    for (const colour of colours) expect(theme).toContain(`: ${colour};`)
    const letter = (markup: string) => /<path d="(M37[^"]+)" transform="([^"]+)"/.exec(markup)!
    const [, d, place] = letter(drawnAt("/"))
    const [, ownD, ownPlace] = letter(renderToStaticMarkup(<Mark className="" />))
    expect([d, place]).toEqual([ownD, ownPlace])
  })

  // The heading is 28 on 33 px on a phone, as it is drawn, and the store's h1 from 768 px.
  it("has the design's sizes for the heading, its sheet's shadow and its focus ring", () => {
    const theme = read("(store)/theme.css")
    const token = (name: string) =>
      new RegExp(`--${name}:\\s+([^;]+);`).exec(theme)![1]!.replace(/\s+/g, " ")
    const rule = (selector: string, of = drawnAt("/")) =>
      new RegExp(`^${selector} \\{ (.+) \\}$`, "m").exec(of)?.[1]
    const [, laptop = ""] = /^@media \(width >= 48rem\) \{\n([^]+?)\n\}$/m.exec(drawnAt("/"))!
    expect(rule("h1")).toContain("font-size: min(1.75rem, 14vw); line-height: 1.1786")
    expect(rule("h1", laptop)).toContain(token("text-h1"))
    expect(rule("h1", laptop)).toContain(`line-height: ${token("text-h1--line-height")}`)
    for (const [property, name] of [
      ["font-size", "text-lead"],
      ["line-height", "text-lead--line-height"],
      ["font-weight", "text-lead--font-weight"],
    ]) {
      expect(rule("h1 \\+ p")).toContain(`${property}: ${token(name!)}`)
    }
    expect(rule("main")).toContain(`box-shadow: ${token("shadow-rest")}`)
    expect(rule("button")).toContain(`box-shadow: ${token("shadow-button")}`)
    expect(rule("a, button")).toContain(`box-shadow: ${token("shadow-outline")}`)
    expect(rule("a:focus-visible, button:focus-visible")).toBe(
      "outline: 2px solid #221c16; outline-offset: 0; box-shadow: 0 0 0 5px #fce7b8"
    )
    // A size in px would stay as it is when a browser's own setting enlarges the text.
    expect(drawnAt("/")).not.toMatch(/font(?:-size)?: [^;}]*\dpx/)
  })

  // FRM-54
  it("answers a press on the design's own curve, in its time", () => {
    const theme = read("(store)/theme.css")
    const token = (name: string) => new RegExp(`--${name}: ([^;]+);`).exec(theme)![1]
    expect(drawnAt("/")).toContain(
      `, scale ${token("transition-duration-press")} ${token("ease-answer")} }`
    )
  })

  // FRM-69: a screen reader hears words come only in a place that it knows of already.
  it("has a place for the words of a lost press from the start, which takes no room", () => {
    expect(drawnAt("/")).toContain('</h1><p role="status"></p>')
    expect(drawnAt("/")).toContain("\nh1 + p { margin: 0;")
    expect(drawnAt("/")).toContain("\nh1 + p:not(:empty) { margin:")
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
