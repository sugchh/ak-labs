import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { test } from "node:test"

// Every browser test runs, and at the widths it should (DEV-29). GitHub runs them in the groups of
// projects that its workflow lists, a job each, with a store of its own. Playwright's --list names
// every test that a run would start, after its project, and starts no server.
const ROOT = path.resolve(import.meta.dirname, "../..")
const workflow = readFileSync(path.join(ROOT, ".github/workflows/ci.yml"), "utf8")
const GROUPS = workflow.match(/^ {8}projects: \[(.+)\]$/m)?.[1].split(", ") ?? []

/** Each test that a run of the group would start: its project, its file, and its place and name. */
function listed(group) {
  const out = execFileSync("pnpm", ["exec", "playwright", "test", "--list"], {
    cwd: ROOT,
    env: { ...process.env, E2E_PROJECTS: group ?? "" },
    encoding: "utf8",
    // Playwright's error goes into the thrown error's message, not into the test's log.
    stdio: ["ignore", "pipe", "pipe"],
  })
  return [...out.matchAll(/^ {2}\[(\w+)\] › ([^:]+):(.+)$/gm)].map(([, project, file, name]) => ({
    project,
    file: file.replace(/^tests\/e2e\//, ""),
    name,
  }))
}
const all = listed()

test("every spec file runs, and one in pages/ at both widths", () => {
  const files = readdirSync(path.join(ROOT, "tests/e2e"), { recursive: true })
  const specs = files.filter((file) => /\.spec\.tsx?$/.test(file))
  assert.ok(specs.length > 0)
  for (const spec of specs) {
    const projects = new Set(all.filter(({ file }) => file === spec).map(({ project }) => project))
    if (spec.startsWith("pages/")) assert.deepEqual([...projects].sort(), ["laptop", "phone"], spec)
    else assert.equal(projects.size, 1, `${spec} runs in ${projects.size} projects`)
  }
})

test("the workflow's groups run every test once, each only its own projects' tests", () => {
  const words = (each) => Object.values(each).join(" ")
  const byGroup = GROUPS.map((group) => [group.split(" "), listed(group)])
  assert.deepEqual(byGroup.flatMap(([, tests]) => tests.map(words)).sort(), all.map(words).sort())
  for (const [names, tests] of byGroup) {
    for (const each of tests) assert.ok(names.includes(each.project), `${names}: ${words(each)}`)
  }
})

test("a group that names no project of the config stops the run", () => {
  assert.throws(() => listed("phone nope"), /E2E_PROJECTS names no project nope/)
})

// A page that no row names is never opened. A folder such as [slug] needs a row that no other page has.
// The admin panel's own pages have none, since Payload draws them.
test("every page of the store has a row in pages/pages.ts", () => {
  const app = path.join(ROOT, "src/app")
  // From the start of its line, so that a row in a comment is none.
  const rows = readFileSync(path.join(ROOT, "tests/e2e/pages/pages.ts"), "utf8").matchAll(
    /^ *(?:\{ )?path: "(.+?)"/gm
  )
  const paths = [...rows].map(([, address]) => address)
  const folders = readdirSync(app, { recursive: true })
    .filter((file) => path.basename(file) === "page.tsx" && !file.startsWith("(payload)"))
    .map((file) =>
      path
        .dirname(file)
        .split(path.sep)
        .filter((part) => !/^(\.|\(.+\))$/.test(part))
    )
  assert.ok(folders.length > 10)
  const named = new Set(folders.map((parts) => `/${parts.join("/")}`))
  for (const address of named) {
    const shape = new RegExp(`^${address.replace(/\[\w+\]/g, "[^/]+")}$`)
    const others = paths.filter((row) => row === address || !named.has(row))
    assert.ok(
      others.some((row) => shape.test(row)),
      `no row for ${address}`
    )
  }
})
