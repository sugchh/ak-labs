import { describe, expect, it } from "vitest"

import { phoneText, whatsAppHref } from "./phone"

describe("whatsAppHref", () => {
  it("opens a chat with the digits alone", () => {
    expect(whatsAppHref("+91 98765 43210")).toBe("https://wa.me/919876543210")
  })
})

describe("phoneText", () => {
  it("writes an Indian mobile as it is read aloud, on one line, however it was typed", () => {
    for (const typed of ["+919876543210", "+91 98765 43210", "+91 987 654 3210"]) {
      expect(phoneText(typed)).toBe("+91\u00a098765\u00a043210")
    }
  })

  it("leaves another number as it was typed, on one line", () => {
    expect(phoneText("+44 20 7946 0000")).toBe("+44\u00a020\u00a07946\u00a00000")
  })
})
