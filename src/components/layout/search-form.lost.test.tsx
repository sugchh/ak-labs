import { useRouter } from "next/navigation"
import { act, startTransition, useState } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"

import { keepPage, type Lost } from "@/lib/offline"

import { SearchForm } from "./shell-islands"

// A search that finds the line cut (FRM-11 and FRM-13), with what stands between Next.js's router and the
// browser's fetch. No page holds the form yet: step 4 brings the search page.
vi.mock("next/navigation", () => ({ useRouter: vi.fn() }))
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root
let stop: () => void
let answer: () => Promise<Response>
const said: string[] = []
const pushed: string[] = []
let again: Lost["again"]
const NOT_OPENED = "That page didn’t open. Check your connection and try again."

/** Next.js's router, as far as a search goes: it asks for the page, and the page changes once it is there. */
function Page() {
  const [, setPage] = useState("")
  vi.mocked(useRouter).mockReturnValue({
    prefetch: () => {},
    push: (address: string) => {
      pushed.push(address)
      startTransition(async () => {
        await (await fetch(`${address}&_rsc=1`, { headers: { rsc: "1" } })).text()
        history.pushState(null, "", address)
        startTransition(() => setPage(address))
      })
    },
  } as unknown as ReturnType<typeof useRouter>)
  return (
    <main>
      <SearchForm action="/search">
        <input name="q" />
      </SearchForm>
    </main>
  )
}
const field = () => document.querySelector("input")!
const settled = () => act(() => new Promise((done) => setTimeout(done, 20)))
/** Types a word and presses Enter, and says whether the press was left to the browser. */
async function search(word: string) {
  field().value = word
  const press = new SubmitEvent("submit", { bubbles: true, cancelable: true })
  await act(async () => void document.querySelector("form")!.dispatchEvent(press))
  await settled()
  return !press.defaultPrevented
}

beforeEach(async () => {
  said.length = pushed.length = 0
  history.replaceState(null, "", "/about")
  vi.stubGlobal("fetch", () => answer())
  vi.spyOn(window, "scrollTo").mockImplementation(() => {})
  stop = keepPage({
    say: (lost) => {
      if (!lost) return
      said.push(lost.words)
      again = lost.again
    },
    go: () => {},
  })
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await act(async () => root.render(<Page />))
})
afterEach(async () => {
  await act(async () => root.unmount())
  stop()
  document.body.replaceChildren()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it("keeps its word when no answer comes, and empties the field once Try again brings the results", async () => {
  answer = () => Promise.reject(new TypeError("Failed to fetch"))
  expect(await search("kantha")).toBe(false)
  expect([field().value, said, location.pathname]).toEqual(["kantha", [NOT_OPENED], "/about"])

  answer = async () => new Response("0:rows")
  await act(async () => again())
  await settled()
  expect([field().value, location.pathname]).toEqual(["", "/search"])
  expect(pushed).toEqual(["/search?q=kantha", "/search?q=kantha"])
})

it("never leaves the press to the browser while that is offline, from a search page that failed too", async () => {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(false)
  history.replaceState(null, "", "/search?q=jute")
  expect(await search("kantha")).toBe(false)
  expect([field().value, said, pushed]).toEqual(["kantha", ["You’re offline."], []])
  await act(async () => again())
  expect([field().value, said.length, pushed]).toEqual(["kantha", 2, []])
})
