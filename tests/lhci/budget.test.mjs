import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { test } from "node:test"

import { STAYS_HERE } from "../stack/settings.mjs"
import {
  lcpFromSlowedLoad,
  limitsOf,
  PAGES,
  pagesOfPart,
  ROWS,
  slowdownFor,
  slowedUrlOf,
  STOREFRONT_URL,
  TEMPLATE,
  urlOf,
} from "./budgets.mjs"

// How the speed budget slows each page, what each of Lighthouse CI's two passes loads and reads, and
// the parts that GitHub runs it in. From the old store's tests/lhci/budget.test.mjs.
const require = createRequire(import.meta.url)
const HOME = `${STOREFRONT_URL}/`
const SHOP = `${STOREFRONT_URL}/shop`
const PRODUCT = `${STOREFRONT_URL}/products/sky-blue-floral-diary`

test("a runner faster than the laptop gets the laptop's 4x, not more", () => {
  assert.equal(slowdownFor(4437), 4)
})

test("a slower runner gets less than 4x, to a tenth", () => {
  assert.equal(slowdownFor(2109.5), 2.8)
})

test("no runner gets less than 1x", () => {
  assert.equal(slowdownFor(500), 1)
})

test("a row waits for its page only while a step has still to bring it", () => {
  for (const row of ROWS.filter(({ waits }) => waits)) assert.ok(row.step, row.path)
  assert.ok(PAGES.every(({ waits }) => !waits))
})

test("a page of the store's own is held to its row, and to what every page shares", () => {
  const own = { path: "/shop", script: 155, transfer: 800, photo: true }
  const shared = { lcp: 2000, tbt: 200, cls: 0.05, fonts: 84, image: 120, others: 0 }
  assert.deepEqual(limitsOf(own), { ...shared, ...own })
  assert.equal(limitsOf({ ...own, lcp: 1800 }).lcp, 1800)
})

test("a page of the template's is held to what the template does today, and its own row waits", () => {
  const row = { path: "/shop", script: 155, transfer: 800, lcp: 1800, step: 4 }
  for (const [name, limit] of Object.entries(TEMPLATE)) assert.equal(limitsOf(row)[name], limit)
  const heavy = limitsOf({ ...row, today: { transfer: 790 } })
  assert.equal(heavy.transfer, 790)
  assert.equal(heavy.lcp, TEMPLATE.lcp)
})

test("a row says what the template does today only while it waits for its step", () => {
  for (const row of ROWS.filter(({ today }) => today)) assert.ok(row.step, row.path)
})

/** lighthouserc.cjs as Lighthouse CI reads it in the pass of one throttling method. */
function configFor(throttling, part) {
  process.env.LHCI_CPU_SLOWDOWN = "4"
  process.env.LHCI_THROTTLING = throttling
  if (part) process.env.LHCI_PART = part
  else delete process.env.LHCI_PART
  const file = require.resolve("./lighthouserc.cjs")
  delete require.cache[file]
  return require(file).ci
}

test("every page loads on Lighthouse's estimate", () => {
  assert.deepEqual(configFor("simulate").collect.url, PAGES.map(urlOf))
})

test("a page whose largest paint is a photograph, or streams in, loads again with Chrome slowed", () => {
  const { url } = configFor("devtools").collect
  assert.deepEqual(url, PAGES.filter(lcpFromSlowedLoad).map(slowedUrlOf))
  assert.ok(url.includes(`${HOME}#slowed`))
  assert.ok(url.includes(`${PRODUCT}#slowed`))
})

// tests/e2e/pages/checks.e2e.spec.ts proves that the switch does what it says.
test("Chrome finds no other host than this machine (DEV-13)", () => {
  for (const throttling of ["simulate", "devtools"]) {
    const { args } = configFor(throttling).collect.puppeteerLaunchOptions
    assert.ok(args.includes(STAYS_HERE), throttling)
  }
})

const linesOf = (audit, url) =>
  configFor("simulate")
    .assert.assertMatrix.filter(
      (entry) => audit in entry.assertions && new RegExp(entry.matchingUrlPattern).test(url)
    )
    .map((entry) => entry.assertions[audit])

test("a photograph's page takes its LCP from the slowed load, and its TBT from the estimate", () => {
  // Two lines each: a warning past the row, and a failure past the row and a quarter.
  assert.equal(linesOf("largest-contentful-paint", SHOP).length, 0)
  assert.equal(linesOf("largest-contentful-paint", `${SHOP}#slowed`).length, 2)
  assert.equal(linesOf("total-blocking-time", SHOP).length, 2)
  assert.equal(linesOf("total-blocking-time", `${SHOP}#slowed`).length, 0)
})

// Chrome shares the runner's two CPUs with the store, which only ever adds blocking time to a load.
test("blocking time is read from the best of three loads, and LCP from their median", () => {
  const methods = (audit, url) => [
    ...new Set(linesOf(audit, url).map(([, { aggregationMethod }]) => aggregationMethod)),
  ]
  assert.deepEqual(methods("total-blocking-time", SHOP), ["optimistic"])
  assert.deepEqual(methods("largest-contentful-paint", `${SHOP}#slowed`), ["median"])
  assert.deepEqual(methods("cumulative-layout-shift", SHOP), ["median"])
})

// React shows what streams in 300 ms after the first paint, and by then the scripts have run.
test("a page that streams takes its LCP from the slowed load, and its TBT from the estimate", () => {
  const login = `${STOREFRONT_URL}/login`
  assert.equal(linesOf("largest-contentful-paint", login).length, 0)
  assert.equal(linesOf("largest-contentful-paint", `${login}#slowed`).length, 2)
  assert.equal(linesOf("total-blocking-time", login).length, 2)
  assert.equal(linesOf("total-blocking-time", `${login}#slowed`).length, 0)
})

test("the product's blocking time still warns past 200 ms and fails past 250 ms", () => {
  assert.deepEqual(
    linesOf("total-blocking-time", PRODUCT).map(([level, { maxNumericValue }]) => [
      level,
      maxNumericValue,
    ]),
    [
      ["warn", 200],
      ["error", 250],
    ]
  )
})

test("a paint warns past its limit and fails past the limit and a quarter", () => {
  const lines = linesOf("largest-contentful-paint", `${PRODUCT}#slowed`)
  const { lcp } = limitsOf(PAGES.find((page) => urlOf(page) === PRODUCT))
  assert.deepEqual(
    lines.map(([level, { maxNumericValue }]) => [level, maxNumericValue]),
    [
      ["warn", lcp],
      ["error", lcp * 1.25],
    ]
  )
})

// GitHub runs the speed budget as the parts its workflow lists, a job each.
const workflow = readFileSync(new URL("../../.github/workflows/ci.yml", import.meta.url), "utf8")
const PARTS = (workflow.match(/^ {8}part: \[(.+)\]$/m)?.[1] ?? "")
  .split(", ")
  .map((part) => part.replaceAll('"', ""))
const parts = PARTS.map((part) => pagesOfPart(PAGES, part))

test("the workflow's parts load every row once, each in the budget's order", () => {
  assert.ok(PARTS.length > 1)
  const inOrder = (pages) => PAGES.filter((page) => pages.includes(page))
  assert.deepEqual(inOrder(parts.flat()), PAGES)
  assert.equal(parts.flat().length, PAGES.length)
  for (const part of parts) assert.deepEqual(part, inOrder(part))
})

// The second pass loads the part's rows with a photograph or a stream, and Lighthouse CI stops on a
// pass with no address.
test("every part has a row to load with Chrome slowed", () => {
  for (const [i, part] of parts.entries()) assert.ok(part.some(lcpFromSlowedLoad), PARTS[i])
})

test("a part's passes load its own rows, and its assertions name no other row", () => {
  const part = pagesOfPart(PAGES, "2/4")
  assert.deepEqual(configFor("simulate", "2/4").collect.url, part.map(urlOf))
  assert.deepEqual(
    configFor("devtools", "2/4").collect.url,
    part.filter(lcpFromSlowedLoad).map(slowedUrlOf)
  )
  const others = PAGES.filter((page) => !part.includes(page)).map(urlOf)
  for (const { matchingUrlPattern } of configFor("simulate", "2/4").assert.assertMatrix) {
    assert.ok(!others.some((url) => new RegExp(matchingUrlPattern).test(url)), matchingUrlPattern)
  }
})

test("with no part named every row loads, and a part that isn't one of n is refused", () => {
  assert.equal(pagesOfPart(PAGES, undefined), PAGES)
  for (const named of ["0/4", "5/4", "2", "two", "1/0"]) {
    assert.throws(() => pagesOfPart(PAGES, named), /LHCI_PART is/, named)
  }
})
