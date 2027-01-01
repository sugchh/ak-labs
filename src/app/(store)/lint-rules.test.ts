// @vitest-environment node
/* eslint-disable no-restricted-syntax -- this file feeds the styling rule the classes it must reject */
import { readdirSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

import { ESLint, type Linter } from "eslint"
import { __unstable__loadDesignSystem } from "tailwindcss"
import tseslint from "typescript-eslint"
import { beforeAll, describe, expect, it } from "vitest"

// The lint of the store's own files (scripts/store-styles.mjs) and theme.css, held to each other. The
// @theme block of theme.css clears Tailwind's defaults, so a class from the default set compiles to
// nothing and Tailwind gives no warning, and the rule turns each such class into an error that names its
// replacement. One example of every pattern is rejected with its replacement named, each class the rule
// says compiles to nothing does compile to nothing under theme.css, each replacement compiles, and the
// classes next to a rejected one (its -none form, the store's tokens, a viewport breakpoint) and copy
// that merely contains a colour, shape or motion word pass.

const APP = new URL("./", import.meta.url)
const REPO = new URL("../../../", import.meta.url)

type Case = {
  rejected: string
  // Text the message must contain: the replacement, or the rule when none fits.
  names: string
  // The class that compiles in its place, when `names` is not that class.
  replacement?: string
}

// Classes that theme.css clears: each compiles to nothing under theme.css, and its
// replacement compiles.
const cleared: Case[] = [
  { rejected: "bg-red-500", names: "bg-cotton" },
  { rejected: "text-white", names: "text-cotton" },
  { rejected: "bg-black/40", names: "bg-kajal/42" },
  { rejected: "border-t-white", names: "text-kajal" },
  { rejected: "drop-shadow-black/10", names: "bg-kajal/42" },
  { rejected: "ring-offset-white", names: "focus-inset" },
  { rejected: "font-black", names: "font-bold" },
  { rejected: "font-extrabold", names: "font-bold" },
  { rejected: "font-light", names: "font-normal" },
  { rejected: "text-xs", names: "text-label" },
  { rejected: "text-sm", names: "text-small" },
  { rejected: "text-lg", names: "text-lead" },
  { rejected: "text-xl", names: "text-h3" },
  { rejected: "rounded-xs", names: "rounded-sm" },
  { rejected: "rounded-xl", names: "rounded-lg" },
  { rejected: "rounded-tl-xl", names: "rounded-lg" },
  { rejected: "rounded-t", names: "rounded-t-lg" },
  { rejected: "rounded-e", names: "rounded-sm" },
  { rejected: "max-w-2xs", names: "max-w-dialog" },
  { rejected: "w-xs", names: "w-drawer" },
  { rejected: "min-w-sm", names: "min-w-measure" },
  { rejected: "inline-xs", names: "same utility", replacement: "inline-drawer" },
  { rejected: "max-inline-7xl", names: "same utility", replacement: "max-inline-page" },
  { rejected: "basis-md", names: "same utility", replacement: "basis-measure" },
  { rejected: "columns-3xs", names: "same utility", replacement: "columns-measure" },
  { rejected: "@md:flex", names: "md:", replacement: "md:flex" },
  { rejected: "@max-md:flex", names: "md:", replacement: "md:flex" },
  { rejected: "@md/main:flex", names: "md:", replacement: "md:flex" },
  { rejected: "2xl:flex", names: "xl (1440px)", replacement: "xl:flex" },
  { rejected: "shadow-md", names: "shadow-rest" },
  { rejected: "shadow-inner", names: "shadow-field" },
  { rejected: "inset-shadow-sm", names: "shadow-field" },
  { rejected: "drop-shadow-lg", names: "shadow-float" },
  { rejected: "text-shadow-2xs", names: "shadow-edge" },
  { rejected: "backdrop-blur", names: "bg-kajal/42" },
  { rejected: "backdrop-blur-sm", names: "bg-kajal/42" },
  { rejected: "blur-md", names: "bg-kajal/42" },
  { rejected: "ease-in-out", names: "ease-travel" },
  { rejected: "ease-out", names: "ease-answer" },
  { rejected: "ease-in", names: "ease-slide" },
  { rejected: "tracking-tight", names: "tracking-digits" },
  { rejected: "leading-relaxed", names: "text-body" },
  { rejected: "font-mono", names: "font-sans" },
  { rejected: "font-serif", names: "font-sans" },
  { rejected: "aspect-video", names: "aspect-piece" },
  { rejected: "perspective-near", names: "transform and opacity", replacement: "translate-y-1" },
]

// Classes Tailwind compiles that DESIGN.md bans by decision: the message names the
// rule or the replacement, and never claims the class compiles to nothing.
const decided: Case[] = [
  { rejected: "text-[11px]", names: "12px floor" },
  { rejected: "rounded-[3px]", names: "rounded-sm" },
  { rejected: "rounded-full", names: "rounded-pill" },
  { rejected: "rounded-t-full", names: "rounded-pill" },
  { rejected: "dark:bg-cotton", names: "Light only" },
  { rejected: "outline-none", names: "focus-inset" },
  { rejected: "outline-hidden", names: "focus-inset" },
  { rejected: "focus-visible:border-ring", names: "focus-field" },
  { rejected: "focus-visible:ring-2", names: "focus-field" },
  { rejected: "ring-offset-2", names: "focus-inset" },
  { rejected: "aria-invalid:ring-2", names: "focus-inset" },
  { rejected: "bg-primary/50", names: "bg-haldi-press" },
  { rejected: "bg-haldi/80", names: "bg-haldi-press" },
  { rejected: "bg-destructive/50", names: "bg-haldi-press" },
  { rejected: "max-w-prose", names: "max-w-measure" },
  { rejected: "ease-linear", names: "ease-answer" },
  { rejected: "animate-pulse", names: "transform and opacity" },
  { rejected: "animate-ping", names: "transform and opacity" },
  { rejected: "shadow-[0_2px_4px_var(--color-kajal)]", names: "shadow-rest" },
  { rejected: "drop-shadow-[0_1px_0_var(--color-kajal)]", names: "shadow-rest" },
  { rejected: "aria-disabled:text-jute", names: "text-dust" },
  { rejected: "disabled:bg-jute", names: "bg-khadi" },
  { rejected: "off:text-jute", names: "text-dust" },
  { rejected: "aria-disabled:border-jute", names: "border-sutli" },
  { rejected: "aria-disabled:hover:bg-jute", names: "bg-khadi" },
  { rejected: "data-[disabled]:border-jute", names: "border-sutli" },
  { rejected: "aria-[disabled=true]:text-jute", names: "text-dust" },
  { rejected: "disabled:ring-jute", names: "border-sutli" },
  { rejected: "aria-disabled:border-t-jute", names: "border-sutli" },
]

// Colour literals: every colour value lives once in theme.css.
const literals = [
  "#FFFBF4",
  "#fff",
  "bg-[#F2B035]",
  "rgb(0 0 0 / 0.24)",
  "oklch(0.5 0.1 250)",
  "color-mix(in oklab, red, blue)",
]

// The classes next to a rejected one: each compiles under theme.css and passes.
const neighbours = [
  "rounded-sm",
  "rounded-thumb",
  "rounded-md",
  "rounded-tile",
  "rounded-lg",
  "rounded-pill",
  "rounded-t-lg",
  "rounded-l-md",
  "rounded-none",
  "shadow-none",
  "shadow-edge",
  "shadow-rest",
  "shadow-lift",
  "shadow-float",
  "shadow-button",
  "shadow-button-over",
  "shadow-outline",
  "shadow-field",
  "shadow-print",
  "shadow-print-small",
  "shadow-panel",
  "shadow-sticker",
  "inset-shadow-none",
  "drop-shadow-none",
  "text-shadow-none",
  "blur-none",
  "backdrop-blur-none",
  "leading-none",
  "leading-5",
  "tabular-nums",
  "tracking-digits",
  "max-w-page",
  "max-w-menu",
  "max-w-reading",
  "w-drawer",
  "sm:flex",
  "max-sm:flex",
  "md:flex",
  "xl:flex",
  "min-[24rem]:gap-2",
  "@container",
  "@container/main",
  "@min-[400px]:flex",
  "ease-answer",
  "ease-travel",
  "ease-slide",
  "duration-press",
  "duration-slide-in",
  "duration-240",
  "font-sans",
  "font-hand",
  "font-semibold",
  "font-bold",
  "aspect-piece",
  "aspect-hero",
  "aspect-landscape",
  "text-label",
  "text-h1",
  "text-chalk",
  "bg-kajal/42",
  "bg-kajal/92",
  "border-jute",
  "border-sutli",
  "border-rule",
  "bg-cloth",
  "bg-wash",
  "ring-rani",
  "hover:bg-haldi-press",
  "focus-field",
  "focus-inset",
  "animate-spin",
]

// Copy that contains a colour, shape or motion word, and passes.
const copy = [
  "off-white linen",
  "Order #1042",
  "a rounded brass bowl",
  "shadow puppets from Andhra",
  "tracking your parcel",
  "the leading maker of the district",
  "a blur of indigo",
  "dyed with haldi and neem",
  "write to hello@artisankatha.com",
]

const PROBE = "src/components/layout/probe.tsx"

let eslint: ESLint
let toCss: (candidate: string) => string | null

// The first lint loads the whole flat config (Next's plugin, the TypeScript
// parser), which took eleven seconds on a cold CI runner beside the other
// workspaces' tasks; it happens here, under the hook's own timeout, so no
// case pays for it.
beforeAll(async () => {
  // The probe is no file of the project, so the rule that reads the types stays out of it.
  const withoutTypes = tseslint.configs.disableTypeChecked as Linter.Config
  eslint = new ESLint({ cwd: fileURLToPath(REPO), overrideConfig: withoutTypes })
  await eslint.lintText("export {}\n", { filePath: PROBE })
  const theme = readFileSync(new URL("theme.css", APP), "utf8")
  // The design system compiled from theme.css, as @tailwindcss/postcss builds
  // it. The loader is the one Tailwind's own tooling uses; its name says the
  // export may move in an upgrade, which the exact pin turns into a red test.
  const base = fileURLToPath(APP)
  const design = await __unstable__loadDesignSystem(theme, {
    base,
    loadStylesheet: async (id) => {
      const path = fileURLToPath(import.meta.resolve(`${id}/index.css`))
      return { path, base, content: readFileSync(path, "utf8") }
    },
  })
  toCss = (candidate) => design.candidatesToCss([candidate])[0] ?? null
}, 60_000)

async function ruleErrors(code: string, file = PROBE): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath: file })
  return (result?.messages ?? [])
    .filter((message) => message.ruleId === "no-restricted-syntax")
    .map((message) => message.message)
}

const literal = (value: string) => `export const probe = ${JSON.stringify(value)}\n`

describe("the styling rule", () => {
  it.each([...cleared, ...decided])(
    "rejects $rejected, naming $names",
    async ({ rejected, names }) => {
      const errors = await ruleErrors(literal(rejected))
      expect(errors.length).toBeGreaterThanOrEqual(1)
      expect(errors.some((message) => message.includes(names))).toBe(true)
    }
  )

  it.each(literals)("rejects the colour literal %s", async (value) => {
    const errors = await ruleErrors(literal(value))
    expect(errors.some((message) => message.includes("theme.css"))).toBe(true)
  })

  it.each(neighbours)("passes %s", async (value) => {
    expect(await ruleErrors(literal(value))).toEqual([])
  })

  it.each(copy)("passes the copy %j", async (value) => {
    expect(await ruleErrors(literal(value))).toEqual([])
  })

  it("reads template literals too", async () => {
    const errors = await ruleErrors("export const probe = (x: string) => `${x} backdrop-blur-sm`\n")
    expect(errors.some((message) => message.includes("bg-kajal/42"))).toBe(true)
  })

  it("rejects a jute edge on a pill, and passes jute on a panel and sutli on a pill", async () => {
    for (const value of ["rounded-pill border border-jute", "border-jute bg-cotton rounded-pill"]) {
      const errors = await ruleErrors(literal(value))
      expect(errors.some((message) => message.includes("border-sutli"))).toBe(true)
    }
    for (const value of [
      "rounded-pill border border-sutli",
      "rounded-md border border-jute",
      "rounded-pill bg-jute",
    ]) {
      expect(await ruleErrors(literal(value))).toEqual([])
    }
  })

  it("keeps the shadcn alias names inside components/ui", async () => {
    for (const value of [
      "bg-background text-muted-foreground",
      "bg-primary text-primary-foreground",
    ]) {
      expect(await ruleErrors(literal(value), "src/components/ui/probe.tsx")).toEqual([])
      const outside = await ruleErrors(literal(value))
      expect(outside.some((message) => message.includes("components/ui"))).toBe(true)
    }
  })
})

describe("the rule of the store's words", () => {
  it.each([
    'export const probe = "We could not save it. Please try again."\n',
    "export const probe = (x: string) => `${x} Please try again in a minute.`\n",
    "export const probe = <p>Please try again.</p>\n",
  ])("rejects a message that says please before Try again: %s", async (code) => {
    const errors = await ruleErrors(code)
    expect(errors.some((message) => message.includes('say "Try again"'))).toBe(true)
  })

  it("passes Try again, and a please that asks for something else", async () => {
    expect(await ruleErrors(literal("Check your connection, then try again."))).toEqual([])
    expect(await ruleErrors(literal("Please pay online"))).toEqual([])
  })
})

// FRM-60
describe("the rule of the apostrophes that a shopper reads", () => {
  it.each([
    `export const probe = "You're offline."\n`,
    "export const probe = (x: string) => `${x} didn't come.`\n",
    "export const probe = <p>We can't find it.</p>\n",
  ])("rejects a straight one: %s", async (code) => {
    const errors = await ruleErrors(code)
    expect(errors.some((message) => message.includes("curly apostrophe"))).toBe(true)
  })

  it.each([
    `export const probe = "You\u2019re offline."\n`,
    `export const probe = "after:content-['']"\n`,
    // Nobody but a developer reads these.
    `throw new Error("The store couldn't say")\n`,
    `// It doesn't matter here.\nexport const probe = 1\n`,
  ])("passes %s", async (code) => {
    expect(await ruleErrors(code)).toEqual([])
  })
})

describe("the files that the rules read", () => {
  it("are the store's own, and not the template's beside them", async () => {
    for (const file of [
      "src/app/(store)/about/probe.tsx",
      "src/components/ui/probe.tsx",
      "src/components/information/probe.tsx",
      // A new folder is the store's from its first file, and so is a new file beside the template's.
      "src/components/a-new-folder/probe.tsx",
      "src/components/product/probe.tsx",
      "src/components/product/Probe.tsx",
      "src/components/Probe/index.tsx",
      "src/components/forms/Probe.tsx",
      "src/lib/probe.ts",
    ]) {
      expect(await ruleErrors(literal("text-sm"), file), file).not.toEqual([])
    }
    for (const file of [
      "src/app/(app)/probe.tsx",
      "src/components/ui/button.tsx",
      "src/components/layout/search/probe.tsx",
      "src/components/Cart/probe.tsx",
      "src/components/forms/LoginForm/probe.tsx",
      "src/components/product/Gallery.tsx",
      "src/blocks/probe.tsx",
    ]) {
      expect(await ruleErrors(literal("text-sm"), file), file).toEqual([])
    }
  })

  // A step writes such a part anew under the same name, so nothing else would say that the rules are still off.
  it("leave out a part of components/ui only while it is the template's, which merges its classes its own way", async () => {
    const UI = "src/components/ui/"
    const files = readdirSync(new URL(UI, REPO))
      .filter((file) => /(?<!\.test)\.tsx?$/.test(file))
      .map((file) => UI + file)
    const isTemplates = (file: string) =>
      readFileSync(new URL(file, REPO), "utf8").includes('"@/utilities/cn"')
    const errors = await Promise.all(files.map((file) => ruleErrors(literal("text-sm"), file)))
    const leftOut = files.filter((_, at) => errors[at]!.length === 0)
    expect(leftOut).toEqual(files.filter(isTemplates))
  })
})

describe("the styling rule against theme.css", () => {
  it.each(cleared)(
    "$rejected compiles to nothing and $names compiles",
    ({ rejected, names, replacement }) => {
      expect(toCss(rejected)).toBeNull()
      expect(toCss(replacement ?? names)).not.toBeNull()
    }
  )

  it.each(decided)("$rejected compiles, so DESIGN.md bans it by decision", ({ rejected }) => {
    expect(toCss(rejected)).not.toBeNull()
  })

  it.each(neighbours)("%s compiles", (value) => {
    expect(toCss(value)).not.toBeNull()
  })
})
