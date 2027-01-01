import type { ComponentProps, ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { ErrorSheet } from "./error-sheet"
import { ErrorPlace, ErrorState } from "./error-state"

// What a page of the store shows when it couldn't load. app/(store)/error.test.tsx draws it as Next.js
// does, and errors.e2e.spec.ts in a browser.

// A test has no Next.js router, so a plain link stands in for next/link.
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: Omit<ComponentProps<"a">, "href"> & { href: string | { pathname: string } }) => (
    <a href={typeof href === "string" ? href : href.pathname} {...rest}>
      {children}
    </a>
  ),
}))

const HOURS = "8 am to 8 pm IST, every day"
/** An error page inside the store's layout, which hands it its sheet. */
const drawn = (
  more?: ReactNode,
  sheet: ComponentProps<typeof ErrorSheet> = { hours: HOURS, ownLinks: ["/login", "/help"] }
) =>
  renderToStaticMarkup(
    <ErrorPlace sheet={<ErrorSheet {...sheet} />}>
      <ErrorState error={new Error()} reset={() => {}} retry={() => {}}>
        {more}
      </ErrorState>
    </ErrorPlace>
  )
const text = (markup: string) =>
  markup
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ")

describe("a route's error page", () => {
  it("says what happened in plain words and that it was nothing the shopper did", () => {
    expect(drawn()).toMatch(/<h1[^>]*><span[^>]*>Something went wrong on our side<\/span><\/h1>/)
    expect(text(drawn())).toContain(
      "This page didn’t load, and it’s nothing you did. Try again in a moment."
    )
  })

  it("tries again with the page's one haldi button, and goes home in outline", () => {
    expect(drawn()).toMatch(
      /<button type="button" class="[^"]*bg-haldi[^"]*"[^>]*>.*Try again<\/span>.*<\/button>/
    )
    expect(drawn()).toMatch(/<a [^>]*href="\/"[^>]*>Go to the home page<\/a>/)
    expect(drawn().match(/bg-haldi /g)).toHaveLength(1)
  })

  it("ends with what its own page adds, such as a question about a payment, over the way to someone", () => {
    const ways = "Go to the home page</a></div>"
    expect(drawn(<p>Were you paying?</p>)).toContain(`${ways}<p>Were you paying?</p><div`)
    expect(drawn()).toContain(`${ways}<div`)
  })

  it("marks its frame, so the shell lays its sheet on cloth", () => {
    expect(drawn()).toMatch(/^<div data-route-error="true">/)
  })
})

// The server alone knows the hours, so the layout draws the sheet and hands it over.
describe("the ways to someone at the foot of an error page", () => {
  const foot = (hours: string | null, ownLinks: ComponentProps<typeof ErrorSheet>["ownLinks"]) =>
    drawn(null, { hours, ownLinks }).split("Go to the home page</a></div>")[1]!

  it("are the hours someone answers from Business details, and Help once its page exists", () => {
    const both = foot(HOURS, ["/login", "/help"])
    expect(text(both)).toContain(`We answer from ${HOURS}. Help and contact`)
    expect(both).toMatch(/<a [^>]*href="\/help"[^>]*>Help and contact<\/a>/)
    const without = foot(HOURS, ["/login"])
    expect(text(without)).toContain(`We answer from ${HOURS}.`)
    expect(without).not.toContain("<a ")
    expect(text(foot(null, [])).trim()).toBe("")
  })
})
