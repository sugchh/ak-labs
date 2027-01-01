// @vitest-environment node
import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

// DESIGN.md came from the old store. It says nothing of the parts below, nor of a record that only the old repos
// hold. The green button and other scripts stay out for good. The blog's old parts are out because step 19 draws
// it anew (FRM-43), and the reviews, which step 20 builds, stand in it already.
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
