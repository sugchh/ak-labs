// The speed budget, from the old store's tests/lhci/budgets.cjs: a row for each kind of page, what it
// may weigh, how fast it paints, and the phone that this means. first-load.mjs weighs each page's
// script from the build, and run.mjs loads each page in Chrome.
import { STORE } from "../stack/settings.mjs"

export const STOREFRONT_URL = STORE
export const KB = 1024

// A row with `step` waits for that step of docs/spec, which ports its page. Until then the page is
// the template's, or there is none, and a row that `waits` has none. The template's pages are held to
// about what they did on 30 December 2026: to TEMPLATE, which most of them share, and to the row's
// `today` where one did worse. The step takes its rows' `step` and `today` away, and nothing raises a
// number.
//
// TEMPLATE_SCRIPT is what a build may name for a page (first-load.mjs). In Chrome a page weighs more,
// since it fetches ahead for the pages that it links to.
export const TEMPLATE_SCRIPT = 290
export const TEMPLATE = {
  script: 310,
  transfer: 500,
  lcp: 3000,
  tbt: 200,
  cls: 0.05,
  fonts: 140,
  image: 120,
}

// `script` and `transfer` are the most of the store's own script and of everything that a page's
// first view may load, in KB as served. `others` is how many requests it may make to another site, and
// `image` the most that any one image weighs: Lighthouse doesn't say which is the largest paint.
//
// `photo` is a page whose largest paint is a photograph, and `streams` one whose largest paint streams
// in behind the loader. Lighthouse's estimate counts every script that ran before that paint in its own
// fast load, so such a page loads again with Chrome itself slowed, at its address with `#slowed`, and
// takes its largest paint from there.
//
// `as` is who opens the page: a shopper with an account and one order, or else a visitor.

// The template sends a phone its photographs at 3,840 px.
const PHOTO_TODAY = { transfer: 800, image: 290 }
const FORM = { script: 180, transfer: 500, streams: true }

export const ROWS = [
  { path: "/", script: 155, transfer: 900, photo: true, step: 3 },
  {
    path: "/shop",
    script: 155,
    transfer: 800,
    photo: true,
    step: 4,
    today: { ...PHOTO_TODAY, lcp: 5000 },
  },
  { path: "/search?q=kantha", script: 155, transfer: 800, photo: true, step: 4, waits: true },
  {
    path: "/products/sky-blue-floral-diary",
    script: 160,
    transfer: 800,
    photo: true,
    step: 5,
    today: { ...PHOTO_TODAY, lcp: 5300 },
  },
  { path: "/crafts/kantha", script: 155, transfer: 800, streams: true, step: 6, waits: true },
  { path: "/about", script: 155, transfer: 500, photo: true },
  {
    path: "/policies/delivery-and-returns",
    script: 155,
    transfer: 400,
    lcp: 1800,
    tbt: 150,
    streams: true,
    step: 7,
    waits: true,
  },
  { path: "/login", ...FORM, step: 8 },
  { path: "/register", ...FORM, step: 8, waits: true },
  { path: "/register/confirm", ...FORM, step: 8, waits: true },
  { path: "/forgot-password", ...FORM, step: 8 },
  { path: "/reset-password", ...FORM, step: 8, waits: true },
  { path: "/account", ...FORM, as: "shopper", step: 8 },
  { path: "/account/addresses", ...FORM, as: "shopper", step: 8 },
  { path: "/account/addresses/new", ...FORM, as: "shopper", step: 8, waits: true },
  { path: "/account/details", ...FORM, as: "shopper", step: 8, waits: true },
  { path: "/bag", script: 170, transfer: 500, photo: true, step: 10, waits: true },
  {
    path: "/checkout",
    script: 220,
    transfer: 1200,
    lcp: 2200,
    tbt: 350,
    step: 10,
    today: { others: 1 },
  },
  { path: "/order/confirmed/1", ...FORM, as: "shopper", step: 12, waits: true },
  { path: "/order/view", ...FORM, step: 12, waits: true },
  // The template's own addresses, which the old store doesn't have. Each goes with its page.
  { path: "/care-notes", script: 155, transfer: 500, step: 7 },
  { path: "/create-account", ...FORM, step: 8 },
  { path: "/logout", ...FORM, step: 8, today: { lcp: 4400, cls: 0.37 } },
  { path: "/checkout/confirm-order", ...FORM, step: 11 },
  { path: "/find-order", ...FORM, step: 12 },
  { path: "/orders", ...FORM, as: "shopper", step: 12 },
  // Its photograph and a line of its words are about the same size, so which one is the largest paint
  // hangs on how wide a system draws the letters: the photograph on Linux, and the words on a Mac.
  {
    path: "/orders/1",
    ...FORM,
    as: "shopper",
    step: 12,
    today: { ...PHOTO_TODAY, lcp: 5000 },
  },
]

/** The rows whose pages load on every run. */
export const PAGES = ROWS.filter((row) => !row.waits)

// Most rows share these: the largest paint within 2 s and at most 200 ms of blocking, nothing that
// jumps, the fonts' weight and an image's, and no other site.
const SHARED = { lcp: 2000, tbt: 200, cls: 0.05, fonts: 84, image: 120, others: 0 }

/** What a page is held to: its row, or what the template does today while it waits for its step. */
export const limitsOf = (row) => ({
  ...SHARED,
  ...row,
  ...(row.step === undefined ? {} : { ...TEMPLATE, ...row.today }),
})

// The phone. The rows' 4x was set on a laptop that scores about 3,000 on Lighthouse's benchmark as
// calibrate.mjs runs it, so the phone scores about 750.
const LAPTOP_BENCHMARK = 3000
const LAPTOP_SLOWDOWN = 4
export const PHONE_BENCHMARK = LAPTOP_BENCHMARK / LAPTOP_SLOWDOWN

/**
 * The CPU slowdown that makes a host with this benchmark the phone, to a tenth: less than 4x on a
 * slower host, and never under 1x. A faster host gets the laptop's 4x and no more: at 5.7x, GitHub's
 * fastest runners read 200 ms of blocking on pages that stayed under 100 ms on the laptop.
 */
export const slowdownFor = (benchmarkIndex) =>
  Math.min(LAPTOP_SLOWDOWN, Math.max(1, Math.round((benchmarkIndex / PHONE_BENCHMARK) * 10) / 10))

export const urlOf = (page) => `${STOREFRONT_URL}${page.path}`

/** Whether a page takes its largest paint from its load with Chrome slowed. */
export const lcpFromSlowedLoad = (page) => Boolean(page.photo || page.streams)

/** The address of a page for its load with Chrome slowed. */
export const slowedUrlOf = (page) => `${urlOf(page)}#slowed`

// What a row's loads took on GitHub's runner in the old store: three on the estimate, and three more
// with Chrome slowed.
const SECONDS = { estimate: 30, slowed: 70 }
const secondsOf = (page) => SECONDS.estimate + (lcpFromSlowedLoad(page) ? SECONDS.slowed : 0)

/**
 * The rows one job loads. GitHub runs the budget in parts, each a job with a store of its own, and
 * LHCI_PART names one as "2/4". The rows go to the parts one at a time, the slowest first, each to the
 * part with the fewest seconds so far, so the parts end at about the same time. A part keeps the
 * budget's order. With no part named, every row loads, as on your Mac.
 */
export function pagesOfPart(pages, named) {
  if (!named) return pages
  const [, part, parts] = (/^(\d+)\/(\d+)$/.exec(named) ?? []).map(Number)
  if (!(part >= 1 && part <= parts)) {
    throw new Error(`LHCI_PART is ${named}: name one part, such as 2/4, or leave it unset`)
  }
  const seconds = Array(parts).fill(0)
  const partOf = new Map()
  for (const page of pages.toSorted((a, b) => secondsOf(b) - secondsOf(a))) {
    const least = seconds.indexOf(Math.min(...seconds))
    seconds[least] += secondsOf(page)
    partOf.set(page, least + 1)
  }
  return pages.filter((page) => partOf.get(page) === part)
}
