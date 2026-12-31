import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { WholeWords } from "./whole-words"

/** The width that a heading asks its line for, in its own font size. */
const widthOf = (text: string) =>
  Number(/--longest:([\d.]+)/.exec(renderToStaticMarkup(<WholeWords>{text}</WholeWords>))?.[1])

// The browser tests hold a heading's words whole at 200%. These are the widths that they rest on: each
// word as Chrome draws it in an h2, in its font size, and at most a sixth more.
describe("the width of a heading's longest word", () => {
  it.each([
    ["Internationally", 6.12],
    ["Handembroidered", 7.76],
    ["Womenswear", 5.93],
    ["commemoration", 7.15],
    ["Pattachitra", 4.75],
    ["Mummum", 4.37],
  ])("covers %s, and is close to it", (word, drawn) => {
    expect(widthOf(word)).toBeGreaterThanOrEqual(drawn)
    expect(widthOf(word)).toBeLessThan(drawn * 1.17)
  })

  it("is the longest word's alone, and a hyphen ends a word", () => {
    expect(widthOf("About a Handembroidered saree")).toBe(widthOf("Handembroidered"))
    expect(widthOf("One-of-a-kind")).toBe(widthOf("kind"))
  })
})
