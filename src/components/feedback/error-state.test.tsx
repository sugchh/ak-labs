import type { ComponentProps, ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { ErrorHelp } from "./error-help"
import { ErrorState } from "./error-state"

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

const drawn = (more?: ReactNode) =>
  renderToStaticMarkup(<ErrorState retry={() => {}}>{more}</ErrorState>)
const text = (markup: string) =>
  markup
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ")

describe("a route's error page", () => {
  it("says what happened in plain words and that it was nothing the shopper did", () => {
    expect(drawn()).toMatch(/<h1[^>]*>Something went wrong on our side<\/h1>/)
    expect(text(drawn())).toContain(
      "This page didn't load, and it's nothing you did. Try again in a moment."
    )
  })

  it("tries again with the page's one haldi button, and goes home in outline", () => {
    expect(drawn()).toMatch(
      /<button type="button" class="[^"]*bg-haldi[^"]*"[^>]*>.*Try again<\/button>/
    )
    expect(drawn()).toMatch(/<a [^>]*href="\/"[^>]*>Go to the home page<\/a>/)
    expect(drawn().match(/bg-haldi /g)).toHaveLength(1)
  })

  it("ends with what its own page adds, such as a question about a payment", () => {
    const ways = "Go to the home page</a></div>"
    expect(drawn(<p>Were you paying?</p>)).toContain(`${ways}<p>Were you paying?</p></div>`)
    expect(drawn()).toContain(`${ways}</div>`)
  })

  it("marks its frame, so the shell hides the announcement bar", () => {
    expect(drawn()).toMatch(/^<div data-route-error="true" class=/)
  })
})

// The layout draws it after every page, and it shows under an error page alone (lib/layout.ts).
describe("the ways to someone under an error page", () => {
  const hours = "8 am to 8 pm IST, every day"
  const help = (props: ComponentProps<typeof ErrorHelp>) =>
    renderToStaticMarkup(<ErrorHelp {...props} />)

  it("are the hours someone answers from Business details, and Help once its page exists", () => {
    const both = help({ hours, ownLinks: ["/login", "/help"] })
    expect(text(both)).toContain(`We answer from ${hours}. Help and contact`)
    expect(both).toMatch(/<a [^>]*href="\/help"[^>]*>Help and contact<\/a>/)
    const without = help({ hours, ownLinks: ["/login"] })
    expect(text(without)).toContain(`We answer from ${hours}.`)
    expect(without).not.toContain("<a ")
    expect(text(help({ hours: null, ownLinks: [] })).trim()).toBe("")
  })
})
