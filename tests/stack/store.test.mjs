import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"

// The store that the browser tests and the speed budget open, run as they run it, in a folder where
// stand-ins take the place of what it starts: Next.js, the seed and the databases. Each writes down
// that it ran, and what it found in Next.js's cache.
const STACK = import.meta.dirname
// A store that should have stopped would stay open for ever.
const LIMIT = { timeout: 20_000 }
const KEPT = ["fetch-cache", "images", "turbopack"]

const WRITES_DOWN = `
import { appendFileSync, existsSync } from "node:fs"
const kept = ${JSON.stringify(KEPT)}.filter((name) => existsSync(".next/cache/" + name))
const note = (step) => appendFileSync("steps.jsonl", JSON.stringify([step, ...kept]) + "\\n")
`

/** A folder with the store's own scripts, the stand-ins, and what an earlier build left in its cache. */
function standIn(t) {
  const root = mkdtempSync(path.join(tmpdir(), "store-"))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const write = (file, text) => {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
    writeFileSync(path.join(root, file), text)
  }
  for (const file of ["store.mjs", "sandbox.mjs"]) {
    cpSync(path.join(STACK, file), path.join(root, "tests/stack", file))
  }
  // Ports of its own, so that this can run beside a real store.
  const settings = readFileSync(path.join(STACK, "settings.mjs"), "utf8")
  write("tests/stack/settings.mjs", settings.replace(/\b310(?=[01]\b)/g, "319"))
  write("package.json", '{ "type": "module" }')
  write("tests/stack/seed.ts", `${WRITES_DOWN}note("seed")`)
  write(
    "tests/stack/database.mjs",
    `${WRITES_DOWN}export const addressOf = (name) => name
    export const dropDatabases = async (name) => note("drop " + name)`
  )
  write("node_modules/tsx/package.json", '{ "type": "module", "exports": "./index.js" }')
  write("node_modules/tsx/index.js", "")
  // As Next.js does, the store that runs keeps the photographs that it resized.
  write("node_modules/next/package.json", '{ "type": "module" }')
  write(
    "node_modules/next/dist/bin/next",
    `${WRITES_DOWN}
    import { mkdirSync } from "node:fs"
    note(process.argv[2])
    if (process.argv[2] === "start") mkdirSync(".next/cache/images/resized", { recursive: true })
    while (process.argv[2] === "start" && existsSync("stay-open")) {
      await new Promise((resolve) => setTimeout(resolve, 20))
    }`
  )
  for (const name of KEPT) write(`.next/cache/${name}/from-an-earlier-build`, "")
  const steps = () =>
    existsSync(path.join(root, "steps.jsonl"))
      ? readFileSync(path.join(root, "steps.jsonl"), "utf8").trim().split("\n").map(JSON.parse)
      : []
  return { root, steps, write }
}

/** Runs the store to its end, and gives its exit code and what it said. */
function run(root) {
  const child = spawn(process.execPath, ["tests/stack/store.mjs"], {
    cwd: root,
    env: { PATH: process.env.PATH, TMPDIR: root },
  })
  let said = ""
  child.stdout.on("data", (data) => (said += data))
  child.stderr.on("data", (data) => (said += data))
  return new Promise((resolve) => child.on("close", (status) => resolve({ status, said })))
}

// Next.js keeps a photograph that it resized, by its address. So a store opened on a new photograph
// would send the one of an earlier run, and the speed budget would weigh that.
test("the store starts with none of the pages and photographs that another store kept, and leaves none", async (t) => {
  const { root, steps } = standIn(t)
  assert.deepEqual(await run(root), { status: 0, said: "" })
  assert.deepEqual(steps(), [
    ["drop ak_e2e_3190", ...KEPT],
    ["seed", "turbopack"],
    ["build", "turbopack"],
    ["start", "turbopack"],
  ])
  assert.deepEqual(
    KEPT.filter((name) => existsSync(path.join(root, ".next/cache", name))),
    ["turbopack"]
  )
})

// Playwright starts the store once the fakes answer, and those can be another run's.
test("a second store stops before it touches the first one's database", LIMIT, async (t) => {
  const { root, steps, write } = standIn(t)
  write("stay-open", "")
  const first = run(root)
  t.after(() => rmSync(path.join(root, "stay-open"), { force: true }))
  while (steps().length < 4) await new Promise((resolve) => setTimeout(resolve, 20))

  const second = await run(root)
  assert.equal(second.status, 1)
  assert.match(second.said, /another store runs on this machine/)
  assert.equal(steps().length, 4)

  rmSync(path.join(root, "stay-open"))
  assert.equal((await first).status, 0)
  assert.equal((await run(root)).status, 0, "and it starts once the first has ended")
})
