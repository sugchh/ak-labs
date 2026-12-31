import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { keepPage, NO_ANSWER, OFFLINE } from "./offline"

// What stands between Next.js's router and the browser's fetch. line.e2e.spec.ts presses links in a
// browser; here are the cases that it can't bring about: an answer cut off halfway, a server in front of
// the store that answers in its place, and a press that another one has overtaken.

const HERE = "/shop"
const ASKED = "/about?_rsc=abc"
const change = { headers: { rsc: "1" } }
const said: string[] = []
let answer: () => Promise<Response>
let stop: () => void

/** What a request of the router comes to: an answer, a failure, or nothing at all. */
const outcome = (request: Promise<Response>) =>
  Promise.race([
    request.then(
      () => "answered",
      () => "failed"
    ),
    new Promise((resolve) => setTimeout(resolve, 20, "still waiting")),
  ])
const rowsThen = (end: (rest: ReadableStreamDefaultController) => void) =>
  new Response(
    new ReadableStream({
      start(rest) {
        rest.enqueue(new TextEncoder().encode("0:rows"))
        setTimeout(() => end(rest), 5)
      },
    }),
    { headers: { "content-type": "text/x-component" } }
  )

beforeEach(() => {
  said.length = 0
  history.replaceState(null, "", HERE)
  vi.stubGlobal("fetch", () => answer())
  stop = keepPage((words) => void said.push(words))
})
afterEach(() => {
  stop()
  vi.unstubAllGlobals()
})

describe("a page change that gets no answer", () => {
  it("leaves the router waiting, and says so once", async () => {
    answer = () => Promise.reject(new TypeError("Failed to fetch"))
    expect(await outcome(fetch(ASKED, change))).toBe("still waiting")
    expect(said).toEqual([OFFLINE])
  })

  it("is one whose answer is cut off halfway, too", async () => {
    answer = async () => rowsThen((rest) => rest.error(new TypeError("network error")))
    const cut = await fetch(ASKED, change)
    const read = cut.text().then(
      () => "read",
      () => "failed"
    )
    const waited = new Promise((resolve) => setTimeout(resolve, 40, "still waiting"))
    expect(await Promise.race([read, waited])).toBe("still waiting")
    expect(said).toEqual([OFFLINE])
  })

  it.each([502, 503, 504])("is one that another server answers with %i", async (status) => {
    answer = async () => new Response("Bad Gateway", { status })
    expect(await outcome(fetch(ASKED, change))).toBe("still waiting")
    expect(said).toEqual([NO_ANSWER])
  })

  it("says nothing once another press has overtaken it", async () => {
    let fail = () => {}
    answer = () => new Promise((_, reject) => (fail = () => reject(new TypeError())))
    const overtaken = outcome(fetch(ASKED, change))
    answer = async () => rowsThen((rest) => rest.close())
    expect(await (await fetch("/care-notes?_rsc=abc", change)).text()).toBe("0:rows")
    fail()
    expect(await overtaken).toBe("still waiting")
    expect(said).toEqual([])
  })
})

it("leaves an answer as it came: its words, its address and its headers", async () => {
  answer = async () =>
    Object.defineProperties(
      rowsThen((rest) => rest.close()),
      { url: { value: "https://store.invalid/about" }, redirected: { value: true } }
    )
  const whole = await fetch(ASKED, change)
  expect([whole.url, whole.redirected, whole.ok]).toEqual([
    "https://store.invalid/about",
    true,
    true,
  ])
  expect(whole.headers.get("content-type")).toBe("text/x-component")
  expect(await whole.text()).toBe("0:rows")
})

it.each([
  ["a page fetched ahead of a press", { rsc: "1", "next-router-prefetch": "1" }],
  ["a part of one", { rsc: "1", "next-router-segment-prefetch": "/_tree" }],
  ["a form", { "content-type": "application/json" }],
])("leaves %s to whoever asked, without a word", async (_, headers) => {
  answer = () => Promise.reject(new TypeError("Failed to fetch"))
  expect(await outcome(fetch(ASKED, { headers }))).toBe("failed")
  expect(said).toEqual([])
})

describe("a press while the browser is offline", () => {
  const press = (link: string, how: MouseEventInit = {}) => {
    const box = document.body.appendChild(document.createElement("div"))
    const [, attributes = "", href] = /^(\[.*\])?(.+)$/.exec(link)!
    const anchor = Object.assign(document.createElement("a"), { href })
    for (const [, name, value] of attributes.matchAll(/(\w+)=?(\w*)/g)) {
      anchor.setAttribute(name!, value!)
    }
    // jsdom follows no link, and says so in its log.
    anchor.addEventListener("click", (event) => event.preventDefault())
    box.append(anchor)
    // What is open over the page listens on the window too, and would close (close-on-back.ts).
    const next = vi.fn()
    addEventListener("click", next, { capture: true })
    anchor.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ...how }))
    removeEventListener("click", next, { capture: true })
    box.remove()
    return next.mock.calls.length === 0
  }
  beforeEach(() => void vi.spyOn(navigator, "onLine", "get").mockReturnValue(false))
  afterEach(() => void vi.restoreAllMocks())

  it.each(["/about", "/shop?sort=title", "https://museum.example.com/"])(
    "goes no further on a link to %s",
    (link) => {
      expect(press(link)).toBe(true)
      expect(said).toEqual([OFFLINE])
    }
  )

  it.each([
    ["a part of the page", "/shop#reviews"],
    ["a phone number", "tel:+919876543210"],
    ["an email address", "mailto:asha@example.com"],
    ["another tab", "[target=_blank]/about"],
    ["a file to keep", "[download]/invoice.pdf"],
  ])("goes on to %s, which leaves the page where it is", (_, link) => {
    expect(press(link)).toBe(false)
    expect(said).toEqual([])
  })

  it("goes on when it opens a tab of its own, or keeps what it leads to", () => {
    expect(press("/about", { ctrlKey: true })).toBe(false)
    expect(press("/about", { metaKey: true })).toBe(false)
    expect(press("/about", { altKey: true })).toBe(false)
  })
})
