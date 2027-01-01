import { act, useEffect, useState, type Dispatch, type SetStateAction } from "react"
import { flushSync } from "react-dom"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useCloseOnBack } from "./close-on-back"

// Back with something open on the page (FRM-8), in a browser with no CloseWatcher, such as an iPhone's
// Safari: the browser's own history, as jsdom has it. moving.e2e.spec.ts has both ways in a real browser.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root
let closed: string[]
/** What the page shows as open now, and what changes it. */
let currentlyOpen: string[]
let setOpen: Dispatch<SetStateAction<string[]>>

function Overlay({ name, isOpen, close }: { name: string; isOpen: boolean; close: () => void }) {
  useCloseOnBack(isOpen, close, { hasWatcher: name === "drawer" })
  return isOpen ? <a href="https://store.invalid/next">{name}</a> : null
}
function Page() {
  const [open, set] = useState<string[]>([])
  useEffect(() => {
    setOpen = set
  }, [])
  useEffect(() => {
    currentlyOpen = open
  }, [open])
  const close = (name: string) => {
    closed.push(name)
    set((names) => names.filter((each) => each !== name))
  }
  return ["menu", "dialog", "drawer"].map((name) => (
    <Overlay key={name} name={name} isOpen={open.includes(name)} close={() => close(name)} />
  ))
}

/** Opens these, from the lowest to the top one, and closes every other. */
const show = (...names: string[]) => act(async () => setOpen(names))
/**
 * Lets the history come to rest. jsdom goes back over two timers, the second asked for by the first, and what
 * hears of it may go back once more. On a busy machine any count of milliseconds can end between two of them,
 * so this waits for turns of the same timers, which come in the order they were asked for.
 */
const settled = async () => {
  for (let turn = 0; turn < 10; turn += 1) {
    await act(() => new Promise((done) => setTimeout(done, 0)))
  }
}
const back = async () => {
  history.back()
  await settled()
}
const at = () => location.pathname

beforeEach(async () => {
  closed = []
  history.pushState(null, "", "/before")
  history.pushState(null, "", "/page")
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await act(async () => root.render(<Page />))
})
afterEach(async () => {
  await act(async () => root.unmount())
  await settled()
  document.body.replaceChildren()
})

describe("Back", () => {
  it("closes what is open, and the next Back leaves the page", async () => {
    await show("menu")
    await back()
    expect([closed, currentlyOpen, at()]).toEqual([["menu"], [], "/page"])
    await back()
    expect(at()).toBe("/before")
  })

  it("closes one thing at a time, the top one first", async () => {
    await show("menu")
    await show("menu", "dialog")
    await back()
    expect([closed, currentlyOpen, at()]).toEqual([["dialog"], ["menu"], "/page"])
    await back()
    expect([closed, currentlyOpen, at()]).toEqual([["dialog", "menu"], [], "/page"])
    await back()
    expect(at()).toBe("/before")
  })

  it("leaves the page at once after something was closed another way", async () => {
    await show("menu")
    await show("menu", "dialog")
    await show("menu")
    await show()
    await settled()
    expect([closed, at()]).toEqual([[], "/page"])
    await back()
    expect(at()).toBe("/before")
  })

  it("leaves the page at once after two were closed together", async () => {
    await show("menu", "dialog")
    await show()
    await settled()
    await back()
    expect([closed, at()]).toEqual([[], "/before"])
  })

  it("closes what took the place of another at the same moment", async () => {
    await show("menu")
    await show("dialog")
    await settled()
    await back()
    expect([closed, currentlyOpen, at()]).toEqual([["dialog"], [], "/page"])
    await back()
    expect(at()).toBe("/before")
  })
})

describe("a change of the page with something open", () => {
  /** What Next.js's router does once the next page is ready. */
  const go = (address: string) => history.pushState({ __NA: true }, "", address)

  it("leaves no step between the two pages, though the router is done before the step is taken back", async () => {
    await show("menu")
    await act(async () => {
      setOpen([])
      go("/next")
      // The router can write the new page's place again before the browser has got there.
      history.replaceState({ __NA: true }, "", "/next")
    })
    await settled()
    expect(at()).toBe("/next")
    await back()
    expect(at()).toBe("/page")
    await back()
    expect(at()).toBe("/before")
  })

  it("leaves no step when only the top of two was closed first", async () => {
    await show("menu", "dialog")
    await act(async () => {
      flushSync(() => setOpen(["menu"]))
      // The browser is on its way back over the top one's step by then, and not there yet.
      await Promise.resolve()
      go("/next")
    })
    await settled()
    expect([closed, currentlyOpen, at()]).toEqual([["menu"], [], "/next"])
    await back()
    expect(at()).toBe("/page")
    await back()
    expect(at()).toBe("/before")
  })

  it("closes everything when nothing was closed first", async () => {
    await show("menu")
    await show("menu", "dialog")
    go("/next")
    await settled()
    expect([closed, currentlyOpen, at()]).toEqual([["dialog", "menu"], [], "/next"])
    await back()
    expect(at()).toBe("/page")
    await back()
    expect(at()).toBe("/before")
  })

  it("takes the page's own place when the router replaces it", async () => {
    await show("menu")
    history.replaceState({ __NA: true }, "", "/next")
    await settled()
    expect([currentlyOpen, at()]).toEqual([[], "/next"])
    await back()
    expect(at()).toBe("/before")
  })

  it("keeps the step when the router only writes what it knows of the page again", async () => {
    await show("menu")
    history.replaceState({ __NA: true, tree: "new" }, "", "/page")
    await show("menu", "dialog")
    await back()
    expect([closed, currentlyOpen]).toEqual([["dialog"], ["menu"]])
    await back()
    expect([currentlyOpen, at()]).toEqual([[], "/page"])
    await back()
    expect(at()).toBe("/before")
  })
})

describe("a link pressed in what is open", () => {
  /** Presses the open menu's link, and gives the history's length and the overlays at its own press. */
  async function press(init: MouseEventInit = {}, attributes: Record<string, string> = {}) {
    await show("menu")
    const link = document.querySelector("a")!
    for (const [name, value] of Object.entries(attributes)) link.setAttribute(name, value)
    const pressed: { steps: number }[] = []
    link.addEventListener("click", (event) => {
      event.preventDefault()
      pressed.push({ steps: history.state?.overlays ?? 0 })
    })
    await act(async () => {
      link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ...init }))
    })
    await settled()
    return pressed
  }

  it("is followed from the page itself, once the step over it is gone", async () => {
    expect(await press()).toEqual([{ steps: 0 }])
    expect([closed, at()]).toEqual([["menu"], "/page"])
  })

  it("is followed so too when it names this tab", async () => {
    expect(await press({}, { target: "_self" })).toEqual([{ steps: 0 }])
    expect(closed).toEqual(["menu"])
  })

  it("is left alone when it opens another tab or gives a file to keep, and so is what is open", async () => {
    expect(await press({ ctrlKey: true })).toEqual([{ steps: 1 }])
    expect(await press({ metaKey: true })).toEqual([{ steps: 1 }])
    expect(await press({ altKey: true })).toEqual([{ steps: 1 }])
    expect(await press({}, { target: "_blank" })).toEqual([{ steps: 1 }])
    expect(await press({}, { target: "", download: "" })).toEqual([{ steps: 1 }])
    expect([closed, currentlyOpen]).toEqual([[], ["menu"]])
  })
})

// Next.js drops the page change that it is at work on when it hears of a step in the history.
it("the router hears of no step but the page's own", async () => {
  const router = vi.fn()
  window.addEventListener("popstate", router)
  await show("menu")
  await back()
  await show("menu")
  await show()
  await settled()
  expect(router).not.toHaveBeenCalled()
  await back()
  expect(router).toHaveBeenCalledOnce()
  window.removeEventListener("popstate", router)
})

describe("in a browser that has a CloseWatcher", () => {
  // As the HTML standard has it: a request to close reaches the newest watcher, which closes once.
  const watchers: { onclose: (() => void) | null }[] = []
  class CloseWatcher {
    onclose: (() => void) | null = null
    constructor() {
      watchers.push(this)
    }
    destroy() {
      if (watchers.includes(this)) watchers.splice(watchers.indexOf(this), 1)
    }
  }
  const askToClose = () => act(async () => watchers.pop()?.onclose?.())
  beforeEach(() => vi.stubGlobal("CloseWatcher", CloseWatcher))
  afterEach(() => vi.unstubAllGlobals())

  it("Back closes one thing at a time, and the history holds no step for it", async () => {
    const { length } = history
    await show("menu")
    await show("menu", "dialog")
    await askToClose()
    expect([closed, currentlyOpen]).toEqual([["dialog"], ["menu"]])
    await askToClose()
    expect([closed, currentlyOpen]).toEqual([["dialog", "menu"], []])
    expect([watchers, history.length]).toEqual([[], length])
  })

  it("nothing waits for Back once it is closed another way", async () => {
    await show("menu")
    expect(watchers).toHaveLength(1)
    await show()
    expect(watchers).toEqual([])
  })

  it("a part with a watcher of its own gets no second one, and no step either", async () => {
    const { length } = history
    await show("drawer")
    expect([watchers, history.length]).toEqual([[], length])
  })
})
