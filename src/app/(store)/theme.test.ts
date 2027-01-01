// @vitest-environment node
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

import { compile } from "tailwindcss"
import { describe, expect, it } from "vitest"

// theme.css is held to DESIGN.md, whose front matter gives every token its value. Then the stylesheet
// is built, and must give the measure its 40rem, the default border its 1.5px (Tailwind 4 has no
// border-1.5, so --default-border-width carries it), write --color-primary on :root even though no
// utility names it, because Razorpay's window reads it from the page, and write the root's scroll
// padding and the bars' rooms without rem. A change to the stylesheet or an upgrade of the compiler
// that breaks one of these fails here, not on a shopper's checkout.
const APP = new URL("./", import.meta.url)
const DESIGN = new URL("../../../DESIGN.md", import.meta.url)

/** The compiler, with theme.css read. Tailwind's own stylesheet is the one file that it imports. */
async function compiled() {
  const base = fileURLToPath(APP)
  return compile(readFileSync(new URL("theme.css", APP), "utf8"), {
    base,
    loadStylesheet: async (id) => {
      const path = fileURLToPath(import.meta.resolve(`${id}/index.css`))
      return { path, base, content: readFileSync(path, "utf8") }
    },
  })
}

const built = async (candidates: string[]) => (await compiled()).build(candidates)

describe("theme.css and DESIGN.md", () => {
  it("give each colour, corner and type role the same value", () => {
    const front = readFileSync(DESIGN, "utf8").split(/^---$/m)[1] ?? ""
    const theme = readFileSync(new URL("theme.css", APP), "utf8")
    const token = (name: string) => theme.match(new RegExp(`(?<![\\w-])${name}:\\s*([^;]+);`))?.[1]
    const colours = frontMap(front, "colors")
    expect(Object.keys(colours)).toHaveLength(16)
    // Prettier writes a hex colour in small letters, and DESIGN.md in capitals.
    for (const [name, hex] of Object.entries(colours))
      expect(token(`--color-${name}`)?.toUpperCase(), name).toBe(hex)
    const corners = frontMap(front, "rounded")
    expect(Object.keys(corners)).toHaveLength(6)
    for (const [name, px] of Object.entries(corners))
      expect(token(`--radius-${name}`), name).toBe(px)
    const typography = front.slice(front.indexOf("\ntypography:"))
    for (const role of Object.keys(SCALE)) {
      const type = frontMap(typography, role, "  ")
      expect(token(`--text-${role}`), role).toBe(type["fontSize"])
      expect(token(`--text-${role}--line-height`), role).toBe(type["lineHeight"])
      // A role that leaves these out takes the browser's own.
      expect(token(`--text-${role}--font-weight`) ?? "400", role).toBe(type["fontWeight"])
      expect(token(`--text-${role}--letter-spacing`) ?? "normal", role).toBe(type["letterSpacing"])
    }
  })

  it("give the space between two sections the same value", () => {
    const front = readFileSync(DESIGN, "utf8").split(/^---$/m)[1] ?? ""
    const theme = readFileSync(new URL("theme.css", APP), "utf8")
    const { section } = frontMap(front, "spacing")
    expect(section).toMatch(/^clamp\(/)
    expect(theme).toContain(`--spacing-section: ${section};`)
  })

  it("give each shadow, curve and time the same value, and theme.css has no other", () => {
    const front = readFileSync(DESIGN, "utf8").split(/^---$/m)[1] ?? ""
    // The tokens come first. Less motion gives the times another value further down.
    const [tokens = ""] = readFileSync(new URL("theme.css", APP), "utf8").split(/^:root/m)
    const theme = tokens.replace(/\/\*[^]*?\*\//g, "")
    // The stylesheet names a colour where the document writes it, and Prettier breaks a long value.
    const hexOf = (_: string, name: string) =>
      theme.match(new RegExp(`--color-${name}: (#\\w+);`))![1]!.toUpperCase()
    const plain = (value: string) =>
      value
        .replace(/\s+/g, " ")
        .replace(/\( | \)/g, (edge) => edge.trim())
        .replace(/var\(--color-(\w+)\)/g, hexOf)
    const written = (namespace: string) =>
      Object.fromEntries(
        [...theme.matchAll(new RegExp(`(?<![\\w-])--${namespace}-([\\w-]+):\\s*([^;]+);`, "g"))]
          .filter(([, , value]) => value !== "initial")
          .map(([, name, value]) => [name, plain(value!)])
      )

    const shadows = frontMap(front, "shadows")
    expect(Object.keys(shadows)).toHaveLength(14)
    expect(written("shadow")).toEqual(shadows)
    const { colour, ...curves } = frontMap(front, "curves")
    expect(Object.keys(curves)).toHaveLength(3)
    expect(written("ease")).toEqual(curves)
    const times = frontMap(front, "times")
    expect(written("transition-duration")).toEqual({ ...times, colour: undefined })
    const byDefault = (part: string) =>
      theme.match(new RegExp(`--default-transition-${part}: ([^;]+);`))?.[1]
    expect(byDefault("timing-function")).toBe(colour)
    expect(byDefault("duration")).toBe(times["colour"])
  })

  // The document gives these in its words, under Layout.
  it("give each container the same width, 31rem for running text among them", () => {
    const [, layout = ""] = /^## Layout$([^]*?)^## /m.exec(readFileSync(DESIGN, "utf8")) ?? []
    const [, containers = ""] =
      /Containers: ([^.]+)\./.exec(layout.replace(/(\d)\.(\d)/g, "$1·$2")) ?? []
    const widths = [...containers.matchAll(/\((\d+(?:·\d+)?rem)\)/g)].map(([, width]) => width)
    const theme = readFileSync(new URL("theme.css", APP), "utf8")
    const written = [...theme.matchAll(/--container-\w+: ([\d.]+rem);/g)].map(([, width]) => width)

    expect(containers).toContain("running text (31rem)")
    expect(written).toHaveLength(6)
    expect(widths.map((width) => width!.replace("·", ".")).sort()).toEqual(written.sort())
  })
})

/** One map of DESIGN.md's front matter, such as `colors:`: its `name: value` lines, two spaces further in. */
function frontMap(text: string, name: string, indent = ""): Record<string, string> {
  const block =
    text.match(new RegExp(`^${indent}${name}:\\n((?:${indent}  .*\\n)+)`, "m"))?.[1] ?? ""
  const line = new RegExp(`^${indent}  ([\\w-]+): "?([^"\\n]*)"?$`, "gm")
  return Object.fromEntries([...block.matchAll(line)].map(([, key, value]) => [key, value]))
}

describe("theme.css, compiled", () => {
  it("gives the measure 40rem and the default border 1.5px", async () => {
    const css = await built(["max-w-measure", "border"])
    expect(css).toMatch(/--container-measure:\s*40rem;/)
    expect(css).toMatch(/\.max-w-measure\s*\{\s*max-width:\s*var\(--container-measure\);\s*\}/)
    expect(css).toMatch(/\.border\s*\{[^}]*border-width:\s*1\.5px;[^}]*\}/)
  })

  // WebKit resolves rem in the root's own properties at 16 px whatever the
  // root's font size, so a scroll padding written through --spacing kept its
  // default-size pixels with enlarged text in Safari. The bar heights are
  // lengths the root computes from em, and its descendants inherit them; for
  // a browser without @property the compiler writes their 0px on :root, where
  // they still inherit. The toast's room has no rule: the bag's
  // island writes it in pixels, and only its registration is read.
  // The header's pinned row is a room at the top too, and its tests of the
  // screen's size are em, so enlarged text raises them.
  it("writes the root's scroll padding and the bar heights it reads without rem", async () => {
    const css = await built([])
    const bars = ["--hold-bar-height", "--header-row-height", "--buy-bar-height", "--toast-height"]
    for (const name of ["scroll-padding-block", ...bars]) {
      const values = [...css.matchAll(new RegExp(`[{;\\s]${name}:\\s*([^;]+);`, "g"))]
      expect(values, name).not.toHaveLength(0)
      for (const [, value] of values) expect(value, name).not.toMatch(/rem|--spacing/)
    }
    for (const name of bars) {
      expect(css).toMatch(
        new RegExp(
          `@property ${name}\\s*\\{\\s*syntax: "<length>";\\s*inherits: true;\\s*initial-value: 0px;?\\s*\\}`
        )
      )
      expect(css).toMatch(new RegExp(`:root, :host\\s*\\{[^}]*${name}:\\s*0px;`))
    }
  })

  // The checkout's hold bar measures its height while it is pinned and writes it on the root, and the
  // top scroll padding keeps it free, with 16 px more.
  it("keeps the pinned hold bar's measured height free at the top of the screen", async () => {
    const css = await built([])
    expect(css).toMatch(
      /@property --hold-bar-height\s*\{\s*syntax: "<length>";\s*inherits: true;\s*initial-value: 0px;?\s*\}/
    )
    expect(css).toMatch(
      /scroll-padding-block:\s*calc\(var\(--hold-bar-height\) \+ var\(--header-row-height\) \+ 1em\)/
    )
  })

  // The header's row leaves on the way down by the attribute that its island sets, in every browser: CSS
  // knows which way a page scrolled, and not whether it went 6 px (FRM-73).
  it("draws the header's row away by the island's mark alone", async () => {
    const css = await built(["header-away:-translate-y-full"])
    expect(css).toMatch(/\[data-row="away"\] > /)
    expect(css).not.toMatch(/scroll-state/)
  })

  // Every page loads this one stylesheet, so a class that only a test or its sample data names would
  // weigh on every shopper. The compiler hands back the places the build looks for classes in.
  it("reads class names from src, but not from its tests or their data", async () => {
    const compiler = await compiled()
    expect(compiler.root).toEqual({ base: fileURLToPath(APP), pattern: "../../" })
    const left = compiler.sources.filter(({ negated }) => negated).map(({ pattern }) => pattern)
    expect(left).toEqual(["test", "fixtures"].map((kind) => `../../**/*.${kind}.{ts,tsx}`))
  })

  it("writes the primary colour on :root with no utility asking for it", async () => {
    const css = await built([])
    expect(css).toMatch(/:root, :host\s*\{[^}]*--color-primary:\s*var\(--color-haldi\);/)
    expect(css).toMatch(/:root, :host\s*\{[^}]*--color-haldi:\s*#F2B035;/i)
  })
})

// The type scale the owner set: each role's
// size in px on a phone (390), at 1024 and at 1440, its weight and its
// tracking. A role's size is written once in theme.css as a ramp through
// the three points, and holds the phone's size below 390 and the desktop's
// above 1440. Body, small and label keep their one size.
const SCALE = {
  display: { px: [36, 44, 56], weight: "700", tracking: "-0.03em" },
  h1: { px: [30, 34, 40], weight: "700", tracking: "-0.02em" },
  h2: { px: [24, 26, 30], weight: "700", tracking: "-0.015em" },
  h3: { px: [19, 20, 22], weight: "600", tracking: "-0.01em" },
  lead: { px: [17, 18, 18], weight: "500", tracking: null },
  price: { px: [20, 22, 24], weight: "700", tracking: null },
  chalk: { px: [20, 22, 22], weight: "700", tracking: null },
  body: { px: [16, 16, 16], weight: null, tracking: null },
  small: { px: [14, 14, 14], weight: null, tracking: null },
  label: { px: [12, 12, 12], weight: "700", tracking: "0.08em" },
} as const
const WIDTHS = [390, 1024, 1440] as const

describe("the type roles in theme.css", () => {
  const theme = readFileSync(new URL("theme.css", APP), "utf8")
  const token = (name: string) =>
    theme.match(new RegExp(`(?<![\\w-])${name}:\\s*([^;]+);`))?.[1]?.trim() ?? null

  it("are the ten roles of the scale, and only those", () => {
    const roles = [...theme.matchAll(/(?<![\w-])--text-([a-z0-9]+):/g)].map(([, role]) => role)
    expect(roles.sort()).toEqual(Object.keys(SCALE).sort())
  })

  for (const [role, { px, weight, tracking }] of Object.entries(SCALE)) {
    it(`set ${role} at ${px.join(", ")} px on a phone, at 1024 and at 1440 px`, () => {
      const size = token(`--text-${role}`) ?? ""
      WIDTHS.forEach((width, index) => {
        expect(cssLength(size, width), `${role} at ${width} px`).toBeCloseTo(px[index]!, 1)
      })
      expect(cssLength(size, 360), `${role} at 360 px`).toBeCloseTo(px[0], 1)
      expect(cssLength(size, 1920), `${role} at 1920 px`).toBeCloseTo(px[2], 1)
      expect(token(`--text-${role}--font-weight`)).toBe(weight)
      expect(token(`--text-${role}--letter-spacing`)).toBe(tracking)
    })
  }
})

const UNIT_PX: Record<string, (viewport: number) => number> = {
  rem: () => 16,
  vw: (viewport) => viewport / 100,
}

/** A CSS length in px at a viewport width: numbers in rem and vw, joined by + and -, inside clamp() and max(). */
function cssLength(value: string, viewport: number): number {
  const tokens = value.match(/[a-z]+\(|\)|,|[+-](?=\s)|\d*\.?\d+[a-z]*/g) ?? []
  let at = 0
  const sum = (): number => {
    let total = term()
    while (tokens[at] === "+" || tokens[at] === "-") {
      const sign = tokens[at++] === "+" ? 1 : -1
      total += sign * term()
    }
    return total
  }
  const term = (): number => {
    const token = tokens[at++] ?? ""
    const call = token.match(/^(clamp|max)\($/)?.[1]
    if (call) {
      const args = [sum()]
      while (tokens[at] === ",") {
        at++
        args.push(sum())
      }
      if (tokens[at++] !== ")") throw new Error(`unclosed ${call}( in ${value}`)
      if (call === "max") return Math.max(...args)
      const [low = Number.NaN, preferred = Number.NaN, high = Number.NaN] = args
      return Math.max(low, Math.min(preferred, high))
    }
    const [, number, unit = ""] = token.match(/^(\d*\.?\d+)([a-z]*)$/) ?? []
    const toPx = UNIT_PX[unit]
    if (number === undefined || !toPx) throw new Error(`cannot read "${token}" in ${value}`)
    return Number(number) * toPx(viewport)
  }
  const length = sum()
  if (at !== tokens.length) throw new Error(`cannot read ${value}`)
  return length
}
