import { act, useRef } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Sheet, SheetContent, SheetTitle } from "./sheet"

// What every sheet does and no page of today shows: the menu is the only one yet, and no link of the
// store's frame leads to another page of it. moving.e2e.spec.ts has the menu in a real browser.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root

function Page({ open, side }: { open: boolean; side?: "left" | "right" | "bottom" }) {
  const opener = useRef<HTMLButtonElement>(null)
  return (
    <>
      <button ref={opener}>Open</button>
      <main tabIndex={-1} />
      <Sheet open={open} side={side}>
        <SheetContent finalFocus={opener}>
          <SheetTitle>Filters</SheetTitle>
          <button>Show pieces</button>
        </SheetContent>
      </Sheet>
    </>
  )
}
const show = (props: Parameters<typeof Page>[0]) =>
  act(async () => root.render(<Page {...props} />))
const sheet = () => document.querySelector("[data-slot=sheet-content]")

beforeEach(async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
})
afterEach(async () => {
  await act(async () => root.unmount())
  document.body.replaceChildren()
})

describe("a sheet that closes", () => {
  beforeEach(async () => {
    await show({ open: false })
    document.querySelector("button")!.focus()
    await show({ open: true })
    await vi.waitFor(() => expect(sheet()!.contains(document.activeElement)).toBe(true))
  })

  it("gives the focus back to what opened it", async () => {
    await show({ open: false })
    expect(sheet()).toBeNull()
    expect(document.activeElement?.textContent).toBe("Open")
  })

  it("leaves the focus to the page that a link in it led to", async () => {
    document.querySelector("main")!.focus()
    await show({ open: false })
    expect(sheet()).toBeNull()
    expect(document.activeElement?.localName).toBe("main")
  })
})

// FRM-35: the finger that drags it shut goes towards the edge that it came from.
it.each([
  ["left", "left"],
  ["right", "right"],
  ["bottom", "down"],
] as const)("a sheet from the %s is dragged %s", async (side, way) => {
  await show({ open: true, side })
  expect(sheet()?.getAttribute("data-swipe-direction")).toBe(way)
  expect(sheet()?.querySelector("[data-slot=sheet-grabber]") !== null).toBe(side === "bottom")
})
