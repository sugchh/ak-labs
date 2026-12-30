import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { readSkips, readSuppressions } from "./check-skips.mjs"
import { GIT_ENV } from "./git-env.mjs"

test("a skipped case that names its ticket waits for it", () => {
  const file = 'it.skip("ticket 12: sends the order email", () => {})'
  assert.deepEqual(readSkips(file), { bad: [], waiting: 1 })
})

test("a skipped case without a ticket is reported with its line", () => {
  const file = 'it("adds", () => {})\nit.skip("adds twice", () => {})'
  assert.deepEqual(readSkips(file).bad, ['2: a skipped test must be named "ticket NN: …"'])
})

test("a name on the next line still counts", () => {
  const file = 'describe.skip(\n  "ticket 12: late payments",\n  () => {}\n)'
  assert.equal(readSkips(file).waiting, 1)
})

test("only is reported, because it stops every other test in the file", () => {
  assert.equal(readSkips('test.only("adds", () => {})').bad.length, 1)
  assert.equal(readSkips('test.only("ticket 12: adds", () => {})').bad.length, 1)
})

test("a browser test's skip by the run's width is allowed, and no case waits", () => {
  const file = [
    'test("the lockup", async ({ isMobile }) => {',
    '  test.skip(isMobile, "the desktop run sets each width itself")',
    "})",
    'test("the sheets", async ({ isMobile }) => {',
    '  test.skip(!isMobile, "the sheets are a phone\'s")',
    "})",
  ].join("\n")
  assert.deepEqual(readSkips(file), { bad: [], waiting: 0 })
})

// Issue 114 of the old store: each of the two skips is allowed, and the two together leave no run.
const NO_WIDTH = "skipped at both widths, so it never runs"
test("a browser test that skips both widths is reported, wherever its two skips stand", () => {
  const phone = 'test.skip(isMobile, "a laptop\'s")'
  const laptop = 'test.skip(!isMobile, "a phone\'s")'
  const inOne = `test("a", async ({ isMobile }) => {\n  ${phone}\n  ${laptop}\n})`
  assert.deepEqual(readSkips(inOne).bad, [`3: ${NO_WIDTH}`])
  const inGroup = `test.describe("a", () => {\n  ${phone}\n  test("b", () => {\n    ${laptop}\n  })\n})`
  assert.deepEqual(readSkips(inGroup).bad, [`4: ${NO_WIDTH}`])
  const inFile = `test("b", () => {\n  ${laptop}\n})\n${phone}`
  assert.deepEqual(readSkips(inFile).bad, [`2: ${NO_WIDTH}`])
  const apart = `test("a", () => { ${phone} })\ntest("b", () => { ${laptop} })`
  assert.deepEqual(readSkips(apart).bad, [])
})

test("a hook's skip by width counts for every test of its group, or of its file", () => {
  const hook = 'test.beforeEach(({ isMobile }) => {\n  test.skip(isMobile, "a laptop\'s")\n})'
  const laptop = 'test("a", ({ isMobile }) => {\n  test.skip(!isMobile, "a phone\'s")\n})'
  assert.deepEqual(readSkips(`${hook}\n${laptop}`).bad, [`5: ${NO_WIDTH}`])
  const group = `test.describe("b", () => {\n${hook}\n})`
  assert.deepEqual(readSkips(`${group}\n${laptop}`).bad, [])
  assert.deepEqual(readSkips(`${hook}\ntest("c", () => {})`).bad, [])
})

test("a skip by width is reported in a browser test that runs at one width alone", () => {
  const file = 'test("a", ({ isMobile }) => {\n  test.skip(isMobile, "why")\n})'
  assert.deepEqual(readSkips(file, "tests/e2e/pages/a.e2e.spec.ts").bad, [])
  assert.deepEqual(readSkips(file, "tests/e2e/admin.e2e.spec.ts").bad, [
    "2: only tests/e2e/pages/ runs at both widths, so a skip by width leaves this out",
  ])
})

test("a skip on any other condition is reported", () => {
  assert.equal(readSkips('test.skip(true, "later")').bad.length, 1)
  assert.equal(readSkips('it.skip(isMobile, "later")').bad.length, 1)
})

// Each leaves a case out of the run: Vitest's, Playwright's and node:test's ways to say it.
const SKIPS = {
  todo: 'it.todo("NAME")',
  fixme: 'test.fixme("NAME", async () => {})',
  "a group's fixme": 'test.describe.fixme("NAME", () => {})',
  skipIf: 'it.skipIf(process.env.CI)("NAME", () => {})',
  runIf: 'describe.runIf(process.env.KEY)("NAME", () => {})',
  "a table's skip": 'it.skip.each([[1], [2]])("NAME", () => {})',
  "a skip from inside": 'test("adds", ({ page }) => { test.skip(process.env.CI, "NAME") })',
  "a skip by the run's info": 'test("adds", ({}, info) => { info.skip(true, "NAME") })',
  "a skip by node:test's context": 'test("adds", (t) => { t.skip("NAME") })',
  "an option": 'test("NAME", { skip: true }, () => {})',
  "an option with a reason": 'test("adds", { todo: "NAME" }, () => {})',
  xit: 'xit("NAME", () => {})',
  "a skip in brackets": 'it["skip"]("NAME", () => {})',
  "a skip taken out of the context": 'test("adds", ({ skip }) => { skip("NAME") })',
  "an option by its name alone": 'test("NAME", { skip }, () => {})',
}

test("todo, fixme and a conditional skip count as skipped, and pass only by a ticket", () => {
  for (const [way, code] of Object.entries(SKIPS)) {
    const stray = readSkips(code.replace("NAME", "later"))
    assert.deepEqual([stray.bad.length, stray.waiting], [1, 0], way)
    const named = readSkips(code.replace("NAME", "ticket 12: later"))
    assert.deepEqual([named.bad.length, named.waiting], [0, 1], way)
  }
})

test("a skip that no call names is reported", () => {
  assert.equal(
    readSkips('const maybe = process.env.CI ? it.skip : it\nmaybe("a", f)').bad.length,
    1
  )
})

test("only, taken out of its runner, is reported", () => {
  assert.equal(readSkips('const { only } = it\nonly("adds", () => {})').bad.length, 1)
})

test("words in a string or a comment, and another object's skip, are no skip", () => {
  const file = [
    'const sample = `it.skip("later", () => {})`',
    '// it.only("adds", () => {})',
    'it("skips a row", () => { expect(table.skip).toBe(2) })',
    'it("pages", { timeout: 9 }, () => find({ skip: 10 }))',
  ].join("\n")
  assert.deepEqual(readSkips(file), { bad: [], waiting: 0 })
})

const reasonless = 'give the reason, as in "eslint-disable-next-line <rule> -- <reason>"'
test("an eslint-disable needs its reason, wherever the comment stands", () => {
  const file = [
    "// eslint-disable-next-line no-console",
    "console.log(1) // eslint-disable-line no-console",
    "/* eslint-disable no-console */",
    '/* eslint no-console: "off" */',
    "const a = <p>{/* eslint-disable-next-line no-console */}don't</p>",
    "// eslint-disable-next-line no-console --",
    "// eslint-disable-next-line no-console -- the build prints its result",
  ].join("\n")
  assert.deepEqual(
    readSuppressions(file, "a.tsx"),
    [1, 2, 3, 4, 5, 6].map((line) => `${line}: ${reasonless}`)
  )
})

test("@ts-ignore and @ts-nocheck are reported, with a reason or without", () => {
  const file = [
    "// @ts-nocheck",
    "// @ts-ignore - the types are wrong",
    "const a = <p>{/* @ts-ignore */}</p>",
    "// @ts-expect-error -- the types lack this field",
  ].join("\n")
  assert.deepEqual(
    readSuppressions(file, "a.tsx").map((line) => line.split(":")[0]),
    ["1", "2", "3"]
  )
})

test("the words in a string or in a sentence suppress nothing", () => {
  const file = [
    'const a = "// eslint-disable-next-line no-console"',
    "// An eslint-disable without a reason fails, and so does @ts-ignore.",
    "const b = <a href='https://x.y'>// @ts-ignore</a>",
  ].join("\n")
  assert.deepEqual(readSuppressions(file, "a.tsx"), [])
})

/** Runs the script, as `pnpm check` does, in a repository with those files. */
function checkSkips(t, files) {
  const repo = mkdtempSync(path.join(tmpdir(), "check-skips-"))
  t.after(() => rmSync(repo, { recursive: true, force: true }))
  execFileSync("git", ["init", "-q"], { cwd: repo, env: GIT_ENV })
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(repo, file)), { recursive: true })
    writeFileSync(path.join(repo, file), text)
  }
  const script = fileURLToPath(new URL("check-skips.mjs", import.meta.url))
  const ran = spawnSync(process.execPath, [script], { cwd: repo, env: GIT_ENV, encoding: "utf8" })
  return { status: ran.status, out: ran.stdout, err: ran.stderr }
}

test("the script passes a repo whose every skip names its ticket, and counts them", (t) => {
  const files = {
    "src/a.ts": "export const a = 1\n",
    "src/a.test.ts": 'it.skip("ticket 12: adds", () => {})\n',
    "tests/e2e/b.spec.ts": 'test("opens", () => {})\n',
    ".gitignore": "out/\n",
    "out/c.test.ts": 'it.only("adds", () => {})\n',
  }
  assert.deepEqual(checkSkips(t, files), {
    status: 0,
    out: "check-skips: 3 files, 2 of them tests; 1 cases wait for a ticket\n",
    err: "",
  })
})

test("the script fails on a stray skip in a test, and on a reasonless comment in any source file", (t) => {
  const skipped = checkSkips(t, { "src/a.test.ts": '\nit.skip("adds", () => {})\n' })
  assert.equal(skipped.status, 1)
  assert.equal(skipped.err, 'src/a.test.ts:2: a skipped test must be named "ticket NN: …"\n')
  const ignored = checkSkips(t, { "src/a.ts": "// @ts-ignore\nexport const a = 1\n" })
  assert.equal(ignored.status, 1)
  assert.match(ignored.err, /^src\/a\.ts:1: /)
})
