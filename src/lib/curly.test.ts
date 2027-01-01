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
    ["Rock 'n' roll, 'tis said", "Rock ’n’ roll, ’tis said"],
    ["'Til the fair. 'Tis new, and 'Twas here", "’Til the fair. ’Tis new, and ’Twas here"],
    ["They say '20 pieces' and '5'", "They say ‘20 pieces’ and ‘5’"],
    ["The letters 's' and 'd'", "The letters ‘s’ and ‘d’"],
    ['"…and then", or "...and then"', "“…and then”, or “...and then”"],
    ["Ask for \"@artisankatha\", or '#dokra'", "Ask for “@artisankatha”, or ‘#dokra’"],
    ['"+91 98765 43210" is ours', "“+91 98765 43210” is ours"],
    ["\"Made by 'Asha'\"-the label", "“Made by ‘Asha’”-the label"],
    // The rest of a word whose start is bold, and so stands in a part of its own.
    ["'s sister", "’s sister"],
    ['", she said', "”, she said"],
    ["Already ‘curly’, “too”", "Already ‘curly’, “too”"],
    ["No quotes: 24 pieces", "No quotes: 24 pieces"],
  ])("%s", (typed, read) => {
    expect([curly(typed), curly(read)]).toEqual([read, read])
  })

  // A draft in the live preview, whose field nobody has filled in yet.
  it.each([null, undefined])("is nothing for a field with no words: %s", (empty) => {
    expect(curly(empty)).toBe("")
  })

  // The store's typefaces hold no primes, so a length keeps the marks it was typed with.
  it.each([
    [`A door of 5'6", or 5' 6"`, `A door of 5'6", or 5' 6"`],
    [`6" x 4", and 6' tall`, `6" x 4", and 6' tall`],
    [`The makers' 9" bowl isn't "small"`, `The makers’ 9" bowl isn’t “small”`],
    [`"Size 42" and '42'`, "“Size 42” and ‘42’"],
    [`"A 6" bowl", she said`, `“A 6" bowl”, she said`],
    [`"It is 6" wide"`, `“It is 6" wide”`],
    ["2024's first", "2024’s first"],
  ])("leaves feet and inches alone: %s", (typed, read) => {
    expect([curly(typed), curly(read)]).toEqual([read, read])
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
