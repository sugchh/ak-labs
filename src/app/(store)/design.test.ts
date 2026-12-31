// @vitest-environment node
import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

// DESIGN.md came from the old store. It describes no part below, which this store leaves out for good, and
// names no record that only the old repos hold. It still describes reviews, which aren't in this build
// (docs/spec/README.md): whether those parts go is the store owner's choice.
const DESIGN = readFileSync(new URL("../../../DESIGN.md", import.meta.url), "utf8")

/** The lines of the document that hold the pattern, cut to the words around it. */
const linesWith = (pattern: RegExp) =>
  [...DESIGN.matchAll(new RegExp(`.{0,40}(?:${pattern.source}).{0,40}`, pattern.flags))].map(
    ([line]) => line
  )

describe("DESIGN.md", () => {
  it.each([
    ["a blog", /\bblog\b|\bposts?\b(?! the sign-out)|post-card/gi],
    ["a record of the old repos", /\bADRs?\b|\blesson \d|\bslice \d|owner decision|\bsection \d/g],
    ["a file of the old repos", /\bapps\/|\bcontent\/|sidecar|docs\/rebuild|\bMedusa\b/g],
    ["the green button", /button-neem|\bneem button|\*\*Neem:\*\*/gi],
    ["another script than English", /\bBengali\b|\bnative (?:name|script)/gi],
  ])("says nothing of %s", (_, pattern) => {
    expect(linesWith(pattern)).toEqual([])
  })
})
