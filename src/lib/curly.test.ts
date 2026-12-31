import { describe, expect, it } from "vitest"

import { curly } from "./curly"

// FRM-60: the store owner types the straight quotes of a keyboard, and a shopper reads curly ones.
describe("what the store owner typed, as a shopper reads it", () => {
  it.each([
    ["Where's my order?", "Where’s my order?"],
    ["We don't, and the makers' children won't", "We don’t, and the makers’ children won’t"],
    ['She calls it "a second skin".', "She calls it “a second skin”."],
    ["'Kantha' means rags", "‘Kantha’ means rags"],
    ["The word 'dokra' is a name", "The word ‘dokra’ is a name"],
    ["The label says \"Made by 'Asha'\"", "The label says “Made by ‘Asha’”"],
    ['("Dokra")', "(“Dokra”)"],
    ["From the '90s, and '24 too", "From the ’90s, and ’24 too"],
    // The rest of a word whose start is bold, and so stands in a part of its own.
    ["'s sister", "’s sister"],
    ['", she said', "”, she said"],
    ["Already ‘curly’, “too”", "Already ‘curly’, “too”"],
    ["No quotes: 24 pieces", "No quotes: 24 pieces"],
  ])("%s", (typed, read) => {
    expect(curly(typed)).toBe(read)
  })

  it.each([
    "asha.o'brien@example.com",
    "https://example.com/it's-here?name=o'brien",
    "mailto:o'brien@example.com",
  ])("leaves an address as it is typed, so that it can be copied: %s", (address) => {
    expect(curly(address)).toBe(address)
    expect(curly(`Asha's: '${address}'.`)).toBe(`Asha’s: ‘${address}’.`)
  })
})
