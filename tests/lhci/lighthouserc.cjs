const path = require("node:path")

const { chromium } = require("@playwright/test")

// The speed budget, from the old store's tests/lhci/lighthouserc.cjs: Lighthouse CI loads each page of
// budgets.mjs three times, and fails one whose numbers go over its row. The profile is Lighthouse's
// mobile preset: a Moto G Power on slow 4G (150 ms round trip, about 1.6 Mbps down), with the CPU
// slowed to that phone's speed on whatever host runs it (calibrate.mjs).
//
// run.mjs loads the pages in two passes, and LHCI_THROTTLING says which one this is. The first loads
// every page on Lighthouse's simulated phone, which works out what that phone would paint from a fast
// load. The second loads each page whose largest paint is a photograph, or streams in, with Chrome
// itself slowed. Such a page's largest paint comes from the second pass, and every other number from
// the first.
const {
  KB,
  lcpFromSlowedLoad,
  limitsOf,
  PAGES,
  pagesOfPart,
  slowedUrlOf,
  urlOf,
} = require("./budgets.mjs")

const pages = pagesOfPart(PAGES, process.env.LHCI_PART)

const cpuSlowdownMultiplier = Number(process.env.LHCI_CPU_SLOWDOWN)
if (!(cpuSlowdownMultiplier >= 1)) {
  throw new Error("LHCI_CPU_SLOWDOWN is not set: run `pnpm test:speed`, which calibrates the host")
}
const throttlingMethod = process.env.LHCI_THROTTLING ?? "simulate"
if (!["simulate", "devtools"].includes(throttlingMethod)) {
  throw new Error(`LHCI_THROTTLING is ${throttlingMethod}: leave it unset, or set it to devtools`)
}

const exactly = (url) => `^${url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`
const median = (maxNumericValue) => ({ maxNumericValue, aggregationMethod: "median" })
// Next.js and Postgres share the runner's two CPUs with Chrome, and their work only ever adds blocking
// time to a load. So the lowest of the three loads is the nearest to the page's own.
const best = (maxNumericValue) => ({ maxNumericValue, aggregationMethod: "optimistic" })

// The two timings vary with a shared runner, while the bytes, the shifts and the fonts don't. Past its
// row a timing warns, and it fails only past the row and a quarter.
const TIMING_SLACK = 1.25
const timing = (url, audit, limit, line) => [
  { matchingUrlPattern: exactly(url), assertions: { [audit]: ["warn", line(limit)] } },
  {
    matchingUrlPattern: exactly(url),
    assertions: { [audit]: ["error", line(limit * TIMING_SLACK)] },
  },
]

/** The assertions of one page, over both of its passes. */
function linesOf(page) {
  const { lcp, tbt, cls, fonts, transfer, others = 0 } = limitsOf(page)
  const url = urlOf(page)
  const steady = {
    "cumulative-layout-shift": ["error", median(cls)],
    "resource-summary:font:count": ["error", median(5)],
    "resource-summary:font:size": ["error", median(fonts * KB)],
    "resource-summary:third-party:count": ["error", median(others)],
  }
  const isSlowed = lcpFromSlowedLoad(page)
  return [
    {
      matchingUrlPattern: exactly(url),
      assertions: { ...steady, "resource-summary:total:size": ["error", median(transfer * KB)] },
    },
    ...(isSlowed ? [{ matchingUrlPattern: exactly(slowedUrlOf(page)), assertions: steady }] : []),
    ...timing(isSlowed ? slowedUrlOf(page) : url, "largest-contentful-paint", lcp, median),
    ...timing(url, "total-blocking-time", tbt, best),
  ]
}

module.exports = {
  ci: {
    collect: {
      url:
        throttlingMethod === "devtools"
          ? pages.filter(lcpFromSlowedLoad).map(slowedUrlOf)
          : pages.map(urlOf),
      numberOfRuns: 3,
      // The browser of the browser tests, launched without its sandbox as Playwright launches it: it
      // loads this store's pages and nothing else.
      chromePath: chromium.executablePath(),
      // Lighthouse CI signs a shopper in with this before each load, through puppeteer-core.
      puppeteerScript: path.relative(process.cwd(), path.join(__dirname, "session.cjs")),
      puppeteerLaunchOptions: {
        args: [
          "--no-sandbox",
          "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1",
        ],
      },
      settings: {
        onlyCategories: ["performance"],
        throttlingMethod,
        throttling: { cpuSlowdownMultiplier },
      },
    },
    assert: { assertMatrix: pages.flatMap(linesOf) },
  },
}
