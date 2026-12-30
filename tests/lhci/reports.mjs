// Reads the reports that Lighthouse CI's two passes leave in a folder: every load's numbers, and the
// lines that no assertion of Lighthouse CI can hold. From the old store's loads.mjs, lcp-image.mjs and
// own-script.mjs.
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"

import { KB, lcpFromSlowedLoad, limitsOf, slowedUrlOf, STOREFRONT_URL, urlOf } from "./budgets.mjs"

const ADDRESS_WIDTH = 34

/** The reports in a folder, in the order the loads ended, which their names tell. */
export const readReports = (folder) =>
  readdirSync(folder)
    .filter((file) => /^lhr-[\d-]+\.json$/.test(file))
    .sort()
    .map((file) => JSON.parse(readFileSync(path.join(folder, file), "utf8")))

// A load that Lighthouse couldn't finish has no number. It prints NaN, and faultsOf() names it.
const numeric = (id) => (report) => report.audits[id]?.numericValue ?? NaN
const sentKb = (report) =>
  report.audits["resource-summary"]?.details?.items.find((item) => item.resourceType === "total")
    ?.transferSize / KB
const kb = (bytes) => `${(bytes / KB).toFixed(1)} KB`
const middle = (values) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)]
const addressOf = (url) => url.replace(STOREFRONT_URL, "")

/** One line for each address, in the order the loads ran: LCP and TBT in ms, CLS, and the KB sent. */
export function loadLines(reports) {
  const loads = Map.groupBy(reports, (report) => report.requestedUrl)
  return [...loads].map(([url, runs]) => {
    const each = (read, show = Math.round) => runs.map((run) => show(read(run))).join(" ")
    return [
      addressOf(url).padEnd(ADDRESS_WIDTH),
      `LCP ${each(numeric("largest-contentful-paint"))}`,
      `TBT ${each(numeric("total-blocking-time"))}`,
      `CLS ${each(numeric("cumulative-layout-shift"), (cls) => cls.toFixed(2))}`,
      `KB ${each(sentKb)}`,
    ].join("  ")
  })
}

const requestsOf = (report, type) =>
  (report.audits["network-requests"]?.details?.items ?? []).filter(
    (item) => item.resourceType === type
  )
/** The bytes of the store's own scripts. Those fetched ahead, for the pages it links to, count too. */
const ownScript = (report) =>
  requestsOf(report, "Script")
    .filter(({ url }) => url.startsWith(`${STOREFRONT_URL}/`))
    .reduce((sum, { transferSize }) => sum + transferSize, 0)

const NUMBERS = {
  LCP: numeric("largest-contentful-paint"),
  TBT: numeric("total-blocking-time"),
  CLS: numeric("cumulative-layout-shift"),
  KB: sentKb,
}
/**
 * What a load lacks, or did besides showing its page. Lighthouse CI asserts on the loads that have a
 * number and on their median, so it passes a page that one load of three measured, and never sees what
 * the first load alone waits for.
 */
function faultsOfLoad(report) {
  const requests = report.audits["network-requests"]?.details?.items
  const answered = requests?.[0]?.statusCode
  return [
    ...Object.keys(NUMBERS)
      .filter((name) => !Number.isFinite(NUMBERS[name](report)))
      .map((name) => `a load has no ${name}`),
    ...(requests ? [] : ["a load has no list of requests"]),
    ...(answered >= 300 && answered < 400 ? [`a load was sent on, with ${answered}`] : []),
  ].map((fault) => `${addressOf(report.requestedUrl)}: ${fault}`)
}

/**
 * What is wrong with a page's reports: none there, another page's, a load that lacks a number or was
 * sent on, or too much script or image.
 */
export function faultsOf(reports, pages) {
  const loads = Map.groupBy(reports, (report) => report.requestedUrl)
  return pages.flatMap((page) => {
    const passes = [urlOf(page), ...(lcpFromSlowedLoad(page) ? [slowedUrlOf(page)] : [])]
    const missing = passes.filter((url) => !loads.has(url))
    if (missing.length > 0) return missing.map((url) => `${addressOf(url)}: no report`)
    const runs = passes.flatMap((url) => loads.get(url))
    const ends = runs.map((run) => run.finalDisplayedUrl.replace(/#slowed$/, ""))
    const away = [...new Set(ends)].filter((url) => url !== urlOf(page))
    if (away.length > 0) return [`${page.path}: a load ended at ${away.join(", ")}`]

    const incomplete = [...new Set(runs.flatMap(faultsOfLoad))]
    if (incomplete.length > 0) return incomplete

    const { script, image } = limitsOf(page)
    const bytes = middle(loads.get(urlOf(page)).map(ownScript))
    const heavy = runs
      .flatMap((run) => requestsOf(run, "Image"))
      .filter(({ transferSize }) => transferSize > image * KB)
    const images = new Map(heavy.map(({ url, transferSize }) => [url, transferSize]))
    return [
      ...(bytes > script * KB
        ? [`${page.path}: ${kb(bytes)} of the store's own script, over the ${script} KB of its row`]
        : []),
      ...[...images].map(
        ([url, size]) => `${page.path}: an image of ${kb(size)}, over ${image} KB: ${url}`
      ),
    ]
  })
}
