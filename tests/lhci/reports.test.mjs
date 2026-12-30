import assert from "node:assert/strict"
import { test } from "node:test"

import { faultsOf, loadLines } from "./reports.mjs"

// A report as Lighthouse writes it, with only what reports.mjs reads.
const report = (url, { lcp = 0, tbt = 0, cls = 0, bytes = 0, end = url, requests = [] } = {}) => ({
  requestedUrl: url,
  finalDisplayedUrl: end,
  audits: {
    "largest-contentful-paint": { numericValue: lcp },
    "total-blocking-time": { numericValue: tbt },
    "cumulative-layout-shift": { numericValue: cls },
    "resource-summary": { details: { items: [{ resourceType: "total", transferSize: bytes }] } },
    "network-requests": { details: { items: requests } },
  },
})
const SHOP = "http://localhost:3100/shop"

test("a page's loads share one line, in the order they ran", () => {
  const [line] = loadLines([
    report(SHOP, { lcp: 3221.4, tbt: 50.2, bytes: 542_720 }),
    report(SHOP, { lcp: 3368, tbt: 41, cls: 0.004, bytes: 542_720 }),
    report(SHOP, { lcp: 3660, tbt: 36, bytes: 542_721 }),
  ])
  assert.deepEqual(line.split(/ {2,}/), [
    "/shop",
    "LCP 3221 3368 3660",
    "TBT 50 41 36",
    "CLS 0.00 0.00 0.00",
    "KB 530 530 530",
  ])
})

test("a load with Chrome slowed has a line of its own", () => {
  const lines = loadLines([
    report("http://localhost:3100/"),
    report("http://localhost:3100/#slowed"),
    report("http://localhost:3100/?q=kantha#slowed"),
  ])
  assert.deepEqual(
    lines.map((line) => line.split(" ")[0]),
    ["/", "/#slowed", "/?q=kantha#slowed"]
  )
})

test("a load Lighthouse couldn't finish prints NaN, and the lines go on", () => {
  const [line] = loadLines([{ requestedUrl: SHOP, audits: {} }])
  assert.deepEqual(line.split(/ {2,}/), ["/shop", "LCP NaN", "TBT NaN", "CLS NaN", "KB NaN"])
})

const page = { path: "/shop", script: 155, photo: true }
const script = (kb, url = `${SHOP}.js`) => ({
  resourceType: "Script",
  url,
  transferSize: kb * 1024,
})
const image = (kb) => ({ resourceType: "Image", url: `${SHOP}.webp`, transferSize: kb * 1024 })
const slowed = report(`${SHOP}#slowed`, { end: SHOP })

test("a page within its row has no fault", () => {
  const load = report(SHOP, { requests: [script(100), script(55), image(120)] })
  assert.deepEqual(faultsOf([load, slowed], [page]), [])
})

test("a page's own script is held to its row, on the median of its loads", () => {
  const loads = [150, 156, 170].map((kb) => report(SHOP, { requests: [script(kb)] }))
  assert.deepEqual(faultsOf([...loads, slowed], [page]), [
    "/shop: 156.0 KB of the store's own script, over the 155 KB of its row",
  ])
  const theirs = report(SHOP, { requests: [script(900, "https://js.stripe.com/v3")] })
  assert.deepEqual(faultsOf([theirs, slowed], [page]), [])
})

test("no image weighs more than 120 KB, in any load", () => {
  const loads = [report(SHOP), report(SHOP, { requests: [image(121)] }), slowed]
  assert.deepEqual(faultsOf(loads, [page]), [
    `/shop: an image of 121.0 KB, over 120 KB: ${SHOP}.webp`,
  ])
})

test("an image of a template's page may weigh what its row says it does today", () => {
  const loads = [report(SHOP, { requests: [image(284)] }), slowed]
  assert.deepEqual(faultsOf(loads, [{ ...page, step: 4, today: { image: 290 } }]), [])
  assert.equal(faultsOf(loads, [{ ...page, step: 4 }]).length, 1)
})

test("a load that ended on another page is a fault, since its numbers are that page's", () => {
  const away = report(SHOP, { end: "http://localhost:3100/login" })
  assert.deepEqual(faultsOf([away, slowed], [page]), [
    "/shop: a load ended at http://localhost:3100/login",
  ])
})

// Lighthouse CI's own assertions pass a page that has no report at all.
test("a page that should have loaded and has no report is a fault, in either pass", () => {
  assert.deepEqual(faultsOf([slowed], [page]), ["/shop: no report"])
  assert.deepEqual(faultsOf([report(SHOP)], [page]), ["/shop#slowed: no report"])
})

// Lighthouse CI takes its median from the loads that have a number, so one good load of three passes.
test("a load that lacks a number is a fault, which names it, in either pass", () => {
  const without = (url, audit) => {
    const load = report(url, { end: SHOP })
    delete load.audits[audit]
    return load
  }
  const lacks = (audit) => faultsOf([report(SHOP), without(SHOP, audit), slowed], [page])
  assert.deepEqual(lacks("largest-contentful-paint"), ["/shop: a load has no LCP"])
  assert.deepEqual(lacks("total-blocking-time"), ["/shop: a load has no TBT"])
  assert.deepEqual(lacks("cumulative-layout-shift"), ["/shop: a load has no CLS"])
  assert.deepEqual(lacks("resource-summary"), ["/shop: a load has no KB"])
  assert.deepEqual(lacks("network-requests"), ["/shop: a load has no list of requests"])
  const second = without(`${SHOP}#slowed`, "largest-contentful-paint")
  assert.deepEqual(faultsOf([report(SHOP), slowed, second], [page]), [
    "/shop#slowed: a load has no LCP",
  ])
})

// Payload's Critical-CH header made Chrome ask for the page again. Only the first load of a pass pays for
// that, as a new shopper does on every visit's first page, and a median leaves the first load out.
test("a load that was sent on before its page came is a fault, however fast the others were", () => {
  const again = [{ url: SHOP, resourceType: "Document", statusCode: 307 }]
  const loads = [report(SHOP, { requests: again }), report(SHOP), report(SHOP), slowed]
  assert.deepEqual(faultsOf(loads, [page]), ["/shop: a load was sent on, with 307"])
})
