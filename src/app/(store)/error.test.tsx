import { ErrorBoundary } from "next/dist/client/components/error-boundary"
import {
  PathnameContext,
  SearchParamsContext,
} from "next/dist/shared/lib/hooks-client-context.shared-runtime"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import OrderError from "@/app/(app)/(account)/orders/[id]/error"
import CheckoutError from "@/app/(app)/checkout/error"
import TemplateError from "@/app/(app)/error"

import StoreError from "./error"

const QUESTION = "Were you paying?"
const ANSWER =
  "Check your email before you pay again. If your payment reached us, we’ll email you about it."

// The error page as Next.js draws it: inside Next.js's own error boundary, which clears an error only when
// the path changes. Two searches share /search, so there the error page itself has to give way.
// errors.e2e.spec.ts opens the page in a browser.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

/** The search page, where only a search for jute can't be read. */
function Results({ term }: { term: string }) {
  if (term === "jute") throw new Error("the store is down")
  return <h1>Pieces for {term}</h1>
}

let root: Root

const heading = () => document.querySelector("h1, h2")?.textContent

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  document.title = "Search | ArtisanKatha"
  root = createRoot(document.body.appendChild(document.createElement("div")))
})
afterEach(async () => {
  await act(async () => root.unmount())
  vi.restoreAllMocks()
})

describe.each([
  ["the store's own frame", StoreError],
  ["the template's frame", TemplateError],
])("the error page in %s", (_, RouteError) => {
  const failed = "Something went wrong on our side"
  /** Next.js at this search's address, reached by a search, or by Back or Forward. */
  const goTo = (term: string) =>
    act(async () =>
      root.render(
        <PathnameContext value="/search">
          <SearchParamsContext value={new URLSearchParams({ q: term })}>
            <ErrorBoundary errorComponent={RouteError}>
              <Results term={term} />
            </ErrorBoundary>
          </SearchParamsContext>
        </PathnameContext>
      )
    )

  it("gives way on Back from a search that failed, each time", async () => {
    await goTo("kantha")
    for (let time = 1; time <= 2; time += 1) {
      await goTo("jute")
      expect(heading()).toBe(failed)
      await goTo("kantha")
      expect(heading()).toBe("Pieces for kantha")
    }
  })

  it("says what happened in plain words, with another try and a way home", async () => {
    await goTo("jute")
    expect(document.body.textContent).toContain(
      "This page didn’t load, and it’s nothing you did. Try again in a moment."
    )
    expect(document.querySelector("button")!.textContent).toBe("Try again")
    const home = document.querySelector("a")!
    expect([home.textContent, home.getAttribute("href")]).toEqual(["Go to the home page", "/"])
  })

  it("stands for the next search too when that one fails", async () => {
    await goTo("jute")
    await goTo("jute")
    expect(heading()).toBe(failed)
    await goTo("Dhokra")
    expect(heading()).toBe("Pieces for Dhokra")
  })

  // FRM-39
  it("names itself in the tab, whenever the page's own title comes, and leaves the page's behind", async () => {
    await goTo("jute")
    expect(document.title).toMatch(/^Something went wrong/)
    // Next.js can send a page's title after the page.
    await act(async () => void (document.title = "Pieces for jute"))
    expect(document.title).toMatch(/^Something went wrong/)
    await goTo("Dhokra")
    expect(document.title).toBe("Pieces for jute")
  })
})

// FRM-14
describe("a question about a payment", () => {
  it.each([
    ["the template's checkout", CheckoutError, true],
    ["the template's order, which the checkout leads to", OrderError, true],
    ["any other page of the template's", TemplateError, false],
    ["a page of the store's own", StoreError, false],
  ])("is on the error page of %s: %s", async (_, RouteError, asked) => {
    const props = { error: new Error(), reset: () => {}, retry: () => {} }
    await act(async () =>
      root.render(
        <SearchParamsContext value={new URLSearchParams()}>
          <RouteError {...props} />
        </SearchParamsContext>
      )
    )
    expect(document.body.textContent!.includes(`${QUESTION} ${ANSWER}`)).toBe(asked)
  })
})
