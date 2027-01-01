import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { WrittenWords } from "./written-words"

// Words that the store owner typed, wherever they stand. frame.e2e.spec.ts reads their lines in a browser.
const parts = (text: string) => {
  const markup = renderToStaticMarkup(<WrittenWords text={text} />)
  expect(markup.replace(/<[^>]*>/g, "")).toBe(text)
  return [...markup.matchAll(/<span class="([^"]*)">(.*?)<\/span>/g)].map(([, how, part]) => [
    part,
    how!.includes("nowrap") ? "one line" : "a box",
  ])
}

describe("words that someone wrote", () => {
  // FRM-17
  it.each([
    ["24 pieces came in", ["24 pieces"]],
    ["1 piece, or 1,200 pieces.", ["1 piece", "1,200 pieces"]],
    ["Closed from 1 to 5 January", ["1 to 5 January"]],
    ["On 15 September 2026, at 8 am", ["15 September 2026", "8 am"]],
    ["Open from 1 to 5 January 2027.", ["1 to 5 January 2027"]],
    ["We sent 24 pieces 2026 times", ["24 pieces", "2026 times"]],
    ["It comes in 5–7 days", ["5–7 days"]],
    ["Within 5-7 days, or 10 – 12 days", ["5-7 days", "10 – 12 days"]],
    ["For ₹ 1,500 or more", ["₹ 1,500"]],
    ["Write AK-1042 on it.", ["AK-1042"]],
  ])(
    "keep each count, date, price and order number in a box that a line takes whole: %s",
    (text, boxes) => {
      expect(parts(text)).toEqual(boxes.map((box) => [box, "a box"]))
    }
  )

  it.each(["Free delivery from ₹1,500", "In 2026.", "The covid19 years", "No count here"])(
    "leave the rest as it was typed: %s",
    (text) => {
      expect(parts(text)).toEqual([])
    }
  )

  // FRM-60: a quotation mark and the count inside it stand in two parts.
  it("read with curly quotation marks, round a count too", () => {
    const markup = renderToStaticMarkup(
      <WrittenWords text={`The makers' "24 pieces" of '90s silk`} />
    )
    expect(markup.replace(/<[^>]*>/g, "")).toBe("The makers’ “24 pieces” of ’90s silk")
  })

  // FRM-22 and FRM-38
  it("keep a phone number on one line, and break an email address before its @", () => {
    expect(parts("Call +91 98765 43210, or write to asha@example.com")).toEqual([
      ["+91 98765 43210", "one line"],
      ["asha", "a box"],
      ["@example.com", "a box"],
    ])
  })
})
