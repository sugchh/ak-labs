import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { gzipSync } from "node:zlib"

// Each page's JavaScript, weighed from the build with no browser (DEV-11). It adds up the scripts
// that a page's first load names, as `next start` sends them, and holds them to the page's row in
// budgets.mjs. `pnpm check` runs it after each build: node tests/lhci/first-load.mjs <app> [<rows>]
//
// next build writes what a page is made of. routes-manifest.json has the page that answers an address,
// route-bundle-stats.json has the scripts of its first load, and its own react-loadable-manifest.json
// has those of the parts it brings in with next/dynamic, which the first load's list leaves out.
// Next.js's docs describe none of them, so whatever they don't say, or say another way, fails here.
//
// What they can't say:
// - What a browser fetches ahead for the pages that a page links to, and what a component asks for by
//   itself as the page loads, with `import()` or React's `lazy`.
// - Whether a part brought in with next/dynamic is drawn at once or only after a press. It counts here
//   either way.

// `next start` gzips a script at zlib's own level, and sends one under 1 KB as it is.
const GZIPPED_FROM = 1024
// The headers of a script's answer, and the marks between its parts: 453 to 553 bytes a script in the
// old store's speed reports.
const HEADERS = 520
// React and Next.js alone weigh about 137 KB on every page. A page that seems to hold less than this
// wasn't read whole.
const LEAST_KB = 130

// Entries of the old store's list of common passwords, which only the server may hold (DEV-33). One
// alone may be a row of a keyboard, and four are the list.
const COMMON_PASSWORDS = ["1qaz2wsx", "iloveyou", "password1", "qwertyuiop", "trustno1", "zaq12wsx"]

const [app = ".", rows = path.join(import.meta.dirname, "budgets.mjs")] = process.argv.slice(2)
const { STOREFRONT_URL, KB, TEMPLATE_SCRIPT, ROWS } = await import(pathToFileURL(rows).href)

const kb = (bytes) => `${(bytes / KB).toFixed(1)} KB`
const fail = (line) => {
  process.exitCode = 1
  console.log(line)
}

function weigh() {
  const read = (name) => JSON.parse(readFileSync(path.join(app, ".next", name), "utf8"))
  const { staticRoutes, dynamicRoutes } = read("routes-manifest.json")
  const firstLoads = read("diagnostics/route-bundle-stats.json")
  const entries = Object.entries(read("app-path-routes-manifest.json"))

  /** The page that answers an address. Next.js lists them in the order it tries them. */
  const pageAt = (address) => {
    const { pathname } = new URL(address, STOREFRONT_URL)
    return [...staticRoutes, ...dynamicRoutes].find(({ regex }) => new RegExp(regex).test(pathname))
      ?.page
  }
  /** The scripts of a page's first load, and of the parts that it brings in with next/dynamic. */
  const scriptsOf = (page) => {
    const named = firstLoads.find(({ route }) => route === page)?.firstLoadChunkPaths ?? []
    // A page with a slot beside it has more than one entry, and each names all of the page's parts.
    const [entry] = entries.find(([, route]) => route === page)
    const parts = Object.values(read(`server/app${entry}/react-loadable-manifest.json`))
    const files = parts.flatMap((part) => part.files).map((file) => path.join(".next", file))
    return [...new Set([...named, ...files])]
  }
  /** The bytes a script takes on its way to a browser. */
  const sent = (script) => {
    const file = readFileSync(path.join(app, script))
    return (file.length < GZIPPED_FROM ? file.length : gzipSync(file).length) + HEADERS
  }

  for (const row of ROWS) {
    const page = pageAt(row.path)
    if (!page && row.step !== undefined) {
      console.log(`Not weighed, since its page waits for step ${row.step}: ${row.path}`)
      continue
    }
    if (!page) {
      fail(`Not weighed: the build has no page at ${row.path}`)
      continue
    }
    const bytes = scriptsOf(page).reduce((sum, script) => sum + sent(script), 0)
    if (bytes < LEAST_KB * KB) {
      fail(
        `Not weighed: the build names ${kb(bytes)} of script, less than any page holds, for ${row.path}`
      )
      continue
    }
    const [limit, whose] =
      row.step === undefined
        ? [row.script, "row"]
        : [TEMPLATE_SCRIPT, `that the template's page has until step ${row.step}`]
    const line = (is) =>
      `First load ${kb(bytes)} of script, ${is} the ${limit} KB ${whose}: ${row.path}`
    if (bytes > limit * KB) fail(line("OVER"))
    else console.log(line("within"))
  }

  // Payload draws the admin panel, and Next.js the pages whose name starts with "_".
  const own = entries.filter(([entry]) => /^(?!\/_|\/\(payload\)\/).*\/page$/.test(entry))
  const answered = new Set(ROWS.map((row) => pageAt(row.path)))
  for (const page of new Set(own.map(([, route]) => route))) {
    if (!answered.has(page)) fail(`Not weighed: tests/lhci/budgets.mjs has no row for ${page}`)
  }
}

function findPasswords() {
  const chunks = path.join(app, ".next/static")
  const files = readdirSync(chunks, { recursive: true }).filter((file) => file.endsWith(".js"))
  for (const file of files) {
    const text = readFileSync(path.join(chunks, file), "utf8")
    const held = COMMON_PASSWORDS.filter((password) => text.includes(password))
    if (held.length > 3) fail(`A page's script holds a list of common passwords: ${file}`)
  }
  console.log(`${files.length} scripts read for a list of common passwords`)
}

try {
  weigh()
  findPasswords()
} catch (error) {
  fail(`No page weighed: ${error.message}`)
  console.log("Build the store first. If you did, a new Next.js writes its files another way.")
}
