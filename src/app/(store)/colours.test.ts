// @vitest-environment node
import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

const theme = readFileSync(new URL("./theme.css", import.meta.url), "utf8")

/** The hex value that theme.css gives a colour, such as "#fffbf4" for cotton. */
function colour(name: string): string {
  const match = theme.match(new RegExp(`--color-${name}: (#[0-9a-f]{6});`))
  if (!match?.[1]) throw new Error(`theme.css has no colour named ${name}`)
  return match[1]
}

/** How bright WCAG says a colour is, from 0 for black to 1 for white. */
function luminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5]
    .map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
    .map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4))
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/** WCAG's contrast ratio of two colours of the theme, from 1 to 21. */
function contrast(words: string, ground: string): number {
  const [light, dark] = [luminance(colour(words)), luminance(colour(ground))].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

const design = readFileSync(new URL("../../../DESIGN.md", import.meta.url), "utf8")

/** The rows of a table in DESIGN.md, found by its first heading: a colour, its ground and their contrast. */
function pairs(heading: string): [colour: string, ground: string, ratio: number][] {
  const [, rows = ""] =
    new RegExp(`^\\| ${heading} .*\\n\\|[-| :]+\\n((?:\\|.*\\n)+)`, "m").exec(design) ?? []
  return rows
    .trim()
    .split("\n")
    .map((row) => row.split("|").map((cell) => cell.replaceAll("`", "").trim()))
    .map(([, name, ground, ratio]) => [name!, ground!, Number(ratio)])
}
const WORDS = pairs("Words")
const MARKS = pairs("Icon or edge")

// DESIGN.md lists every pair of colours that may meet, and a pair that isn't listed isn't allowed (FRM-58).
describe("the pairs of colours that DESIGN.md allows", () => {
  it.each(WORDS)("%s words on %s have the contrast given, and pass 4.5", (words, ground, ratio) => {
    expect(contrast(words, ground)).toBeCloseTo(ratio, 2)
    expect(contrast(words, ground)).toBeGreaterThanOrEqual(4.5)
  })

  // WCAG 1.4.11 asks 3 of an icon, and of a control's edge against the ground it sits on.
  it.each(MARKS)(
    "%s, an icon or an edge, on %s has the contrast given, and passes 3",
    (mark, ground, ratio) => {
      expect(contrast(mark, ground)).toBeCloseTo(ratio, 2)
      expect(contrast(mark, ground)).toBeGreaterThanOrEqual(3)
    }
  )

  it("hold each ground of the store, cloth and the chosen wash among them, under kajal words", () => {
    const grounds = WORDS.filter(([words]) => words === "kajal").map(([, ground]) => ground)
    const all = [...theme.matchAll(/--color-([\w-]+): #/g)].map(([, name]) => name!)
    // The rest write, edge or decorate, and nothing lies on them.
    const WRITES = ["dust", "jute", "kajal", "neem", "rani", "rule", "sutli"]
    expect(grounds.sort()).toEqual(all.filter((name) => !WRITES.includes(name)).sort())
  })

  it("let rani words stand on cotton alone", () => {
    expect(WORDS.filter(([words]) => words === "rani")).toEqual([["rani", "cotton", 4.95]])
  })

  it("keep haldi a fill: as words on cotton it fails 3", () => {
    expect(contrast("haldi", "cotton")).toBeLessThan(3)
    expect([...WORDS, ...MARKS].filter(([name]) => name === "haldi")).toEqual([])
  })
})
