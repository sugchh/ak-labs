import type { ComponentProps, ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { ErrorState } from "./error-state"
import { PaymentQuestion } from "./payment-question"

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

const drawn = (question?: ReactNode) =>
  renderToStaticMarkup(<ErrorState retry={() => {}}>{question}</ErrorState>)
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

  it("asks a shopper who may have been paying to read their email first, and nobody else", () => {
    expect(text(drawn(<PaymentQuestion />))).toContain(
      "Were you paying? Check your email before you pay again. If your payment reached us, we'll email you about it."
    )
    expect(text(drawn())).not.toContain("paying")
  })

  it("marks its frame, so the shell hides the announcement bar", () => {
    expect(drawn()).toMatch(/^<div data-route-error="true" class=/)
  })
})
