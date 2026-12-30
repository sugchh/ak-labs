import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { after, test } from "node:test"

// first-load.mjs holds each page's row to the build alone. These cases run it on builds of their
// own: the lists that next build writes, as it writes them, and a script for each page.
const KB = 1024
const PIECE = "/products/sky-blue-floral-diary"
const ROWS = [
  { path: "/", script: 155 },
  { path: "/about", script: 155 },
  { path: PIECE, script: 160 },
  { path: "/shop", script: 155, step: 4 },
  { path: "/crafts/kantha", script: 155, step: 6 },
  { path: "/login", script: 180, step: 8 },
  { path: "/bag", script: 170, step: 10 },
  { path: "/order/view", script: 180, step: 12 },
]
const made = []
after(() => made.forEach((folder) => rmSync(folder, { recursive: true })))

/** A page's scripts, by their size as they leave the server: what is random doesn't get smaller. */
const random = (kb) => randomBytes(kb * KB)

/** A route as Next.js lists it, with its own pattern for the addresses that it answers. */
const route = (page) => ({
  page,
  regex: `^${page.replace(/\[\w+\]/g, "([^/]+?)").replace(/\/$/, "")}(?:/)?$`,
})

/** The pages of a store, each of 140 KB but for those named: a page and its scripts. */
const pagesWith = (changes = {}) => ({
  "/": [140],
  "/about": [140],
  "/shop": [240],
  "/products/[slug]": [140],
  ...changes,
})

/** Where next build writes what a page brings in with next/dynamic. */
const dynamicsOf = (folder) => path.join("server/app", folder, "page/react-loadable-manifest.json")

/** Writes a build with these pages, and weighs it by the rows above and a template of 250 KB. */
function weigh(pages, change = () => {}) {
  const app = mkdtempSync(path.join(tmpdir(), "first-load-"))
  made.push(app)
  const write = (name, content) => {
    const file = path.join(app, name)
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, content)
  }
  let files = 0
  const chunk = (script) => {
    const file = `static/chunks/${(files += 1)}.js`
    write(path.join(".next", file), typeof script === "number" ? random(script) : script)
    return file
  }
  const stats = Object.entries(pages).map(([page, scripts]) => ({
    route: page,
    firstLoadChunkPaths: scripts.map((script) => `.next/${chunk(script)}`),
  }))
  const routes = Object.keys(pages).map(route)
  const isDynamic = ({ page }) => page.includes("[")
  const lists = {
    "routes-manifest.json": {
      staticRoutes: routes.filter((each) => !isDynamic(each)),
      dynamicRoutes: routes.filter(isDynamic),
    },
    "diagnostics/route-bundle-stats.json": stats,
    "app-path-routes-manifest.json": {
      ...Object.fromEntries(Object.keys(pages).map((page) => [path.join(page, "page"), page])),
      "/api/[...slug]/route": "/api/[...slug]",
      "/_not-found/page": "/_not-found",
      "/(payload)/admin/[[...segments]]/page": "/admin/[[...segments]]",
    },
    ...Object.fromEntries(Object.keys(pages).map((page) => [dynamicsOf(page), {}])),
  }
  change(lists, chunk)
  for (const [name, list] of Object.entries(lists)) {
    write(path.join(".next", name), JSON.stringify(list))
  }
  write(
    "budgets.mjs",
    `export const STOREFRONT_URL = "http://localhost:3000"
export const KB = 1024
export const TEMPLATE_SCRIPT = 250
export const ROWS = ${JSON.stringify(ROWS)}`
  )
  const script = path.join(import.meta.dirname, "first-load.mjs")
  const run = spawnSync(process.execPath, [script, app, path.join(app, "budgets.mjs")], {
    encoding: "utf8",
  })
  const lines = `${run.stdout}${run.stderr}`.trim().split("\n")
  return { status: run.status, lines, about: (row) => lines.filter((line) => line.endsWith(row)) }
}

test("a page over its row fails, with the page, its weight and its limit in one line", () => {
  const { status, lines } = weigh(pagesWith({ "/products/[slug]": [140, 21] }))
  assert.equal(status, 1)
  assert.deepEqual(
    lines.filter((line) => line.includes("OVER")),
    [`First load 162.1 KB of script, OVER the 160 KB row: ${PIECE}`]
  )
})

// As the build of a trial wrote it: a page in a route group with a slot beside it has two entries, and
// each names all that the page brings in.
test("what a page brings in with next/dynamic counts, once", () => {
  const { status, about } = weigh(pagesWith(), (lists, chunk) => {
    const entries = lists["app-path-routes-manifest.json"]
    const dynamics = { 87201: { id: 87201, files: [chunk(20)] } }
    delete entries["/about/page"]
    delete lists[dynamicsOf("about")]
    for (const folder of ["/(words)/about/@side", "/(words)/about"]) {
      entries[`${folder}/page`] = "/about"
      lists[dynamicsOf(folder)] = dynamics
    }
  })
  assert.equal(status, 1)
  assert.deepEqual(about("/about"), ["First load 161.1 KB of script, OVER the 155 KB row: /about"])
})

test("a row fails when no page of the build answers its address", () => {
  const { "/about": _, ...pages } = pagesWith()
  const { status, about } = weigh(pages)
  assert.equal(status, 1)
  assert.deepEqual(about("/about"), ["Not weighed: the build has no page at /about"])
})

test("a row that waits for its step may have no page, or one as heavy as the template's", () => {
  const { status, about } = weigh(pagesWith())
  assert.equal(status, 0)
  assert.deepEqual(about("/crafts/kantha"), [
    "Not weighed, since its page waits for step 6: /crafts/kantha",
  ])
  assert.match(
    about("/shop")[0],
    /^First load 240\.\d KB of script, within the 250 KB that the template's page has until step 4: /
  )
  const heavier = weigh(pagesWith({ "/shop": [251] }))
  assert.equal(heavier.status, 1)
  assert.match(heavier.about("/shop")[0], /OVER the 250 KB/)
})

test("a page that no row answers fails, so a new page is weighed from its first day", () => {
  const { status, about } = weigh(pagesWith({ "/gifts": [140] }))
  assert.equal(status, 1)
  assert.deepEqual(about("/gifts"), ["Not weighed: tests/lhci/budgets.mjs has no row for /gifts"])
})

test("a page that wasn't read whole fails", () => {
  const { status, about } = weigh(pagesWith({ "/about": [20] }))
  assert.equal(status, 1)
  assert.match(about("/about")[0], /^Not weighed: the build names 20\.5 KB of script/)
})

// Next.js's docs describe none of these files, so a new version may write one another way.
test("a page fails when the build names no script for it, or less than any page weighs", () => {
  const { status, about } = weigh(pagesWith({ "/about": [], "/login": [102] }), (lists) => {
    const stats = lists["diagnostics/route-bundle-stats.json"]
    delete stats.find(({ route }) => route === "/shop").firstLoadChunkPaths
  })
  assert.equal(status, 1)
  const read = (weight) =>
    `Not weighed: the build names ${weight} of script, less than any page holds, for`
  assert.deepEqual(about("/about"), [`${read("0.0 KB")} /about`])
  // As when a script that every page loads is missing from its list.
  assert.deepEqual(about("/login"), [`${read("102.6 KB")} /login`])
  assert.deepEqual(about("/shop"), [`${read("0.0 KB")} /shop`])
})

for (const name of [
  "routes-manifest.json",
  "diagnostics/route-bundle-stats.json",
  "app-path-routes-manifest.json",
  dynamicsOf("about"),
]) {
  test(`a build whose ${name} is gone, or written another way, fails and says so`, () => {
    const gone = weigh(pagesWith(), (lists) => delete lists[name])
    assert.equal(gone.status, 1)
    assert.ok(gone.lines.at(-2).startsWith("No page weighed: "), gone.lines.at(-2))
    assert.ok(gone.lines.at(-2).includes(name), gone.lines.at(-2))
    assert.match(gone.lines.at(-1), /^Build the store first\. .*Next\.js/)

    const other = weigh(pagesWith(), (lists) => (lists[name] = { pages: {} }))
    assert.equal(other.status, 1)
    assert.match(other.lines.at(-2), /^No page weighed: /)
  })
}

test("a script weighs what next start sends: gzipped, or as it is under 1 KB", () => {
  const small = Buffer.alloc(1000, "a")
  const { about } = weigh(
    pagesWith({ "/about": [140, Buffer.alloc(60 * KB, "a")], "/bag": [140, small, small, small] })
  )
  // 140 KB that gzip can't shrink, 60 KB that it makes next to nothing, and 520 bytes for each.
  assert.deepEqual(about("/about"), [
    "First load 141.2 KB of script, within the 155 KB row: /about",
  ])
  // Three small ones keep their 1,000 bytes each.
  assert.match(about("/bag")[0], /^First load 145\.0 KB of script, within /)
})

test("a page of its own wins over the page with a part to fill in, as in Next.js", () => {
  const { about } = weigh(pagesWith({ "/order/view": [140], "/order/[token]": [300] }))
  assert.match(about("/order/view")[0], /^First load 140\.6 KB of script, within /)
})

test("no build at all fails", () => {
  const { status } = weigh(pagesWith(), (lists) => {
    delete lists["routes-manifest.json"]
  })
  assert.equal(status, 1)
})

// The old store's list holds 2,158 of them for the server alone, about 19 KB (DEV-33).
test("a script that holds a list of common passwords fails, wherever it stands", () => {
  const list = `const a = "12345678 1qaz2wsx iloveyou password1 qwertyuiop trustno1 zaq12wsx";`
  const { status, lines } = weigh(pagesWith(), (_, chunk) => chunk(list))
  assert.equal(status, 1)
  assert.equal(lines.filter((line) => /holds a list of common passwords/.test(line)).length, 1)
  const one = weigh(pagesWith(), (_, chunk) => chunk('const row = "qwertyuiop"'))
  assert.equal(one.status, 0, one.lines.join("\n"))
})
