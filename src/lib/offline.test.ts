import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { backListener } from "./history-steps"
import { ifLost, keepPage, type Lost } from "./offline"
import { isPageMissing } from "./router-parts"

// What stands between Next.js's router and the browser's fetch. line.e2e.spec.ts presses links in a
// browser; here are the cases that it can't bring about: an answer cut off halfway, a server in front of
// the store that answers in its place, a press that another one has overtaken, and the order in which Safari
// calls what listens to the history.

const HERE = "/shop"
const ASKED = "/about?_rsc=abc"
const change = { headers: { rsc: "1" } }
// FRM-11, for a browser that knows that it is offline, and FRM-65 for any page that didn't come.
const OFFLINE = "You’re offline."
const NOT_OPENED = "That page didn’t open. Check your connection and try again."
/** What the frame was told to say, and null each time that it was told to take its words away. */
const said: (string | null)[] = []
/** What presses the lost thing again. */
let again: Lost["again"]
/** The addresses that the router was asked to open. */
const opened: string[] = []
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
  said.length = opened.length = 0
  history.replaceState(null, "", HERE)
  vi.stubGlobal("fetch", () => answer())
  stop = keepPage({
    say: (lost) => {
      said.push(lost?.words ?? null)
      if (lost) again = lost.again
    },
    go: (address) => void opened.push(address),
  })
})
afterEach(() => {
  stop()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe("a page change that gets no answer", () => {
  // A page change takes the words for the one before it away, hence the null.
  it("leaves the router waiting, and says so once", async () => {
    answer = () => Promise.reject(new TypeError("Failed to fetch"))
    expect(await outcome(fetch(ASKED, change))).toBe("still waiting")
    expect(said).toEqual([null, NOT_OPENED])
  })

  // FRM-65
  it.each(["nothing", "half of it"])(
    "ends after ten seconds in which %s came, and an answer that comes later changes nothing",
    async (came) => {
      vi.useFakeTimers()
      const { promise: isTime, resolve: goOn } = Promise.withResolvers<void>()
      answer = async () => {
        if (came === "nothing") await isTime
        return new Response(
          new ReadableStream({
            async start(rest) {
              rest.enqueue(new TextEncoder().encode("0:rows"))
              await isTime
              rest.close()
            },
          })
        )
      }
      const read: string[] = []
      void fetch(ASKED, change).then(async (whole) => read.push(await whole.text()))
      await vi.advanceTimersByTimeAsync(9_999)
      expect(said).toEqual([null])
      await vi.advanceTimersByTimeAsync(1)
      expect(said).toEqual([null, NOT_OPENED])
      goOn()
      await vi.advanceTimersByTimeAsync(60_000)
      expect([read, said]).toEqual([[], [null, NOT_OPENED]])
    }
  )

  // The router would have taken the page for whole, and shown it with a hole in it at Forward.
  it("reads none of the pieces that come after a pause of ten seconds, and keeps the page for lost", async () => {
    vi.useFakeTimers()
    const PAUSE = 12_000
    answer = async () =>
      new Response(
        new ReadableStream({
          start(rest) {
            const piece = (at: number) => rest.enqueue(new TextEncoder().encode(`${at}:row `))
            piece(1)
            setTimeout(piece, PAUSE, 2)
            setTimeout(piece, PAUSE + 10, 3)
            setTimeout(() => rest.close(), PAUSE + 20)
          },
        })
      )
    const tree = ["", { children: ["about", { children: ["__PAGE__", {}] }, null, "refetch"] }]
    const headers = { rsc: "1", "next-router-state-tree": encodeURIComponent(JSON.stringify(tree)) }
    const read: string[] = []
    void fetch(ASKED, { headers }).then(async ({ body }) => {
      const reader = body!.pipeThrough(new TextDecoderStream()).getReader()
      for (let part = await reader.read(); !part.done; part = await reader.read())
        read.push(part.value)
      read.push("the end")
    })
    await vi.advanceTimersByTimeAsync(60_000)
    expect([read, said]).toEqual([["1:row "], [null, NOT_OPENED]])
    // As the router leaves it in the history.
    history.replaceState({ __PRIVATE_NEXTJS_INTERNALS_TREE: { tree } }, "", "/about")
    expect(isPageMissing(location.href)).toBe(true)
  })

  it("opens the same page at Try again", async () => {
    answer = () => Promise.reject(new TypeError("Failed to fetch"))
    await outcome(fetch("/shop?category=2&_rsc=abc", change))
    again()
    expect(opened).toEqual([`${location.origin}/shop?category=2`])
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
    expect(said).toEqual([null, NOT_OPENED])
  })

  it.each([502, 503, 504])("is one that another server answers with %i", async (status) => {
    answer = async () => new Response("Bad Gateway", { status })
    expect(await outcome(fetch(ASKED, change))).toBe("still waiting")
    expect(said).toEqual([null, NOT_OPENED])
  })

  // Another try on an error page. The router would load the page whole, and it would fail the same way.
  it("is none when the store fails, and whoever asked for the page hears of it alone", async () => {
    answer = async () => new Response("Internal Server Error", { status: 500 })
    const fail = vi.fn()
    ifLost({ fail })
    expect(await outcome(fetch(`${HERE}?_rsc=abc`, change))).toBe("still waiting")
    expect([said, fail.mock.calls.length]).toEqual([[null], 1])
    // Nobody asks to hear of the next one, so the router has it, and the page's own error page shows.
    expect(await outcome(fetch(ASKED, change))).toBe("answered")
    expect(fail).toHaveBeenCalledTimes(1)
  })

  it("says nothing once another press has overtaken it", async () => {
    let fail = () => {}
    answer = () => new Promise((_, reject) => (fail = () => reject(new TypeError())))
    const overtaken = outcome(fetch(ASKED, change))
    answer = async () => rowsThen((rest) => rest.close())
    expect(await (await fetch("/care-notes?_rsc=abc", change)).text()).toBe("0:rows")
    fail()
    expect(await overtaken).toBe("still waiting")
    expect(said).toEqual([null, null])
  })
})

// Another page is loaded whole, as in the other frame or behind a link out of the store. Firefox ends what the
// page still asks for as that starts, some time before the page goes.
describe("a page change that is on its way as the browser leaves the page", () => {
  afterEach(() => void vi.restoreAllMocks())
  const leave = () => dispatchEvent(new Event("beforeunload"))
  let cut: () => void
  beforeEach(() => {
    vi.useFakeTimers()
    answer = async () => {
      const { promise, resolve } = Promise.withResolvers<void>()
      cut = resolve
      return new Response(
        new ReadableStream({
          async start(rest) {
            rest.enqueue(new TextEncoder().encode("0:rows"))
            await promise
            rest.error(new TypeError("NetworkError"))
          },
        })
      )
    }
  })
  const ask = () => void fetch(ASKED, change).then((whole) => whole.text())

  it("isn't said to be lost while the next page loads, or once it is there", async () => {
    ask()
    await vi.advanceTimersByTimeAsync(5)
    leave()
    cut()
    await vi.advanceTimersByTimeAsync(5_000)
    expect(said).toEqual([null])
    // A browser may keep the page as it stands, and give it back at Back.
    dispatchEvent(new Event("pagehide"))
    await vi.advanceTimersByTimeAsync(60_000)
    expect(said).toEqual([null])
  })

  // A press on a phone number looks like that too, and so does a file to keep.
  it("is said to be lost after all, where the page is still there ten seconds later", async () => {
    ask()
    await vi.advanceTimersByTimeAsync(5)
    leave()
    cut()
    await vi.advanceTimersByTimeAsync(10_000)
    expect(said).toEqual([null, NOT_OPENED])
  })

  // Firefox keeps no page for Back that listens for this, so nothing does but while a page is waited for.
  it("is the only time that the browser is asked to say so", async () => {
    const [add, remove] = [
      vi.spyOn(window, "addEventListener"),
      vi.spyOn(window, "removeEventListener"),
    ]
    const lastOf = ({ mock: { calls, invocationCallOrder } }: typeof add | typeof remove) =>
      invocationCallOrder[calls.findLastIndex(([name]) => name === "beforeunload")] ?? 0
    const listening = () => lastOf(add) > lastOf(remove)
    answer = async () => rowsThen((rest) => rest.close())
    const whole = fetch(ASKED, change)
    expect(listening()).toBe(true)
    const read = whole.then((each) => each.text())
    await vi.advanceTimersByTimeAsync(10)
    expect(await read).toBe("0:rows")
    expect(listening()).toBe(false)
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

/** Presses a link, and says whether the press went no further. */
function press(link: string, how: MouseEventInit = {}) {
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
  return { isStopped: next.mock.calls.length === 0, anchor, leave: () => box.remove() }
}

describe("a press while the browser is offline", () => {
  let isOnline: ReturnType<typeof vi.spyOn>
  beforeEach(() => {
    isOnline = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false)
  })
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.replaceChildren()
  })

  it.each(["/about", "/shop?sort=title", "https://museum.example.com/"])(
    "goes no further on a link to %s",
    (link) => {
      expect(press(link).isStopped).toBe(true)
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
    expect(press(link).isStopped).toBe(false)
    expect(said).toEqual([])
  })

  it("goes on when it opens a tab of its own, or keeps what it leads to", () => {
    expect(press("/about", { ctrlKey: true }).isStopped).toBe(false)
    expect(press("/about", { metaKey: true }).isStopped).toBe(false)
    expect(press("/about", { altKey: true }).isStopped).toBe(false)
  })

  it("presses the link again at Try again, and says so again while the line is still cut", () => {
    const { anchor } = press("/about")
    const pressed = vi.fn()
    anchor.addEventListener("click", pressed)
    again()
    expect([said, pressed.mock.calls.length]).toEqual([[OFFLINE, OFFLINE], 0])
    isOnline.mockReturnValue(true)
    again()
    expect(pressed).toHaveBeenCalledTimes(1)
    // It is a new press, so the words for the one before it go.
    expect(said).toEqual([OFFLINE, OFFLINE, null])
  })

  it("opens the link's page at Try again once the link has gone, and never while the line is cut", () => {
    press("/about").leave()
    again()
    expect([said, opened]).toEqual([[OFFLINE, OFFLINE], []])
    isOnline.mockReturnValue(true)
    again()
    expect(opened).toEqual([`${location.origin}/about`])
  })
})

it("takes its words away as Back leaves the page, and not as something closes over it", () => {
  dispatchEvent(new PopStateEvent("popstate"))
  expect(said).toEqual([])
  history.replaceState(null, "", "/about")
  dispatchEvent(new PopStateEvent("popstate"))
  expect(said).toEqual([null])
})

// A page that the browser holds, or that was fetched ahead, needs no request, so nothing but the press or Back
// says that the shopper has left the page that they waited on.
describe("a page change that waits", () => {
  const NEXT = "/care-notes?_rsc=abc"
  let fail: () => void
  const asked: (() => void)[] = []
  const ask = (address = ASKED) => void fetch(address, change)
  /** What the router does as a loader takes the page's place: the address changes, and no answer has come. */
  const showLoader = (address: string) => history.pushState(null, "", address)
  const goBackTo = (address: string) => {
    history.replaceState(null, "", address)
    dispatchEvent(new PopStateEvent("popstate"))
  }
  const words = () => new Promise((done) => setTimeout(done)).then(() => said.filter(Boolean))
  let went: ReturnType<typeof vi.spyOn>
  beforeEach(() => {
    asked.length = 0
    answer = () =>
      new Promise((_, reject) => {
        fail = () => reject(new TypeError())
        asked.push(fail)
      })
    went = vi.spyOn(history, "go").mockImplementation(() => {})
  })
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.replaceChildren()
  })

  it("is left behind by Back to another page", async () => {
    press("/about")
    ask()
    goBackTo("/care-notes")
    fail()
    expect(await words()).toEqual([])
  })

  it("is left behind by Back from its loader", async () => {
    press("/about")
    ask()
    showLoader("/about")
    goBackTo(HERE)
    fail()
    expect(await words()).toEqual([])
    expect(went).not.toHaveBeenCalled()
  })

  it("is left behind by a link to a page that was fetched ahead", async () => {
    press("/about")
    ask()
    press("/care-notes")
    showLoader("/care-notes")
    fail()
    expect(await words()).toEqual([])
    expect(went).not.toHaveBeenCalled()
  })

  // What closes a menu on Back in a browser with no CloseWatcher (close-on-back.ts) keeps the menu's own steps
  // to itself. jsdom calls what captures first, as Safari does, and Chrome doesn't.
  it("still says so after a menu was opened and closed over the page, by a step of its own", async () => {
    press("/about")
    ask()
    backListener.current = (event) => event.stopImmediatePropagation()
    dispatchEvent(new PopStateEvent("popstate"))
    backListener.current = undefined
    fail()
    expect(await words()).toEqual([NOT_OPENED])
  })

  it("gives the page back from under a menu that stands on a step of its own", async () => {
    press("/about")
    ask()
    showLoader("/about")
    history.pushState({ overlays: 1 }, "", "/about")
    fail()
    expect(await words()).toEqual([NOT_OPENED])
    expect(went.mock.calls).toEqual([[-2]])
  })

  it("still says so when its own link was pressed once more, for which the router asks nothing", async () => {
    press("/about")
    ask()
    press("/about")
    fail()
    expect(await words()).toEqual([NOT_OPENED])
  })

  it("gives the page back from its loader, wherever a shopper has pressed meanwhile", async () => {
    press("/about")
    ask()
    showLoader("/about")
    document.body.click()
    document.body.click()
    fail()
    expect(await words()).toEqual([NOT_OPENED])
    expect(went.mock.calls).toEqual([[-1]])
  })

  it("gives back the last page that came, though a shopper pressed a loader after the next link", async () => {
    press("/about")
    ask()
    showLoader("/about")
    press("/care-notes")
    ask(NEXT)
    document.body.click()
    asked[1]!()
    expect(await words()).toEqual([NOT_OPENED])
    expect(went.mock.calls).toEqual([[-1]])
  })

  it("stays on a page that has come, whose loader was pressed, when the next one is lost", async () => {
    press("/about")
    answer = async () => rowsThen((rest) => rest.close())
    const whole = fetch(ASKED, change)
    showLoader("/about")
    document.body.click()
    await (await whole).text()
    press("/care-notes")
    answer = () => Promise.reject(new TypeError())
    ask(NEXT)
    expect(await words()).toEqual([NOT_OPENED])
    expect(went).not.toHaveBeenCalled()
  })

  it.each([
    ["with a loader of its own", true, -2],
    ["with none", false, -1],
  ])(
    "gives back the last page that came when the next one %s is lost too",
    async (_, hasLoader, steps) => {
      press("/about")
      ask()
      showLoader("/about")
      press("/care-notes")
      ask(NEXT)
      if (hasLoader) showLoader("/care-notes")
      asked[0]!()
      expect(await words()).toEqual([])
      asked[1]!()
      expect(await words()).toEqual([NOT_OPENED])
      expect(went.mock.calls).toEqual([[steps]])
      // The words stay as the page comes back.
      goBackTo(HERE)
      expect(said.at(-1)).toBe(NOT_OPENED)
      again()
      expect(opened).toEqual([])
    }
  )
})
