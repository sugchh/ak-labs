import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

const SCRIPT = fileURLToPath(new URL("changed-cases.mjs", import.meta.url))
const ROOT = path.join(import.meta.dirname, "..")

// git of the test's own: no inherited GIT_DIR, and no config of the machine's.
const ENV = {
  ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_"))),
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "test",
  GIT_AUTHOR_EMAIL: "test@example.invalid",
  GIT_COMMITTER_NAME: "test",
  GIT_COMMITTER_EMAIL: "test@example.invalid",
}

// A throwaway repository that holds the files as its base commit, for `use` to change and to run on.
function repository(files, use) {
  const repo = mkdtempSync(path.join(tmpdir(), "changed-cases-"))
  const git = (...args) => execFileSync("git", args, { cwd: repo, env: ENV, encoding: "utf8" })
  const write = (file, text) => {
    mkdirSync(path.dirname(path.join(repo, file)), { recursive: true })
    writeFileSync(path.join(repo, file), text)
  }
  try {
    git("init", "-q", "-b", "main")
    for (const [file, text] of Object.entries(files)) write(file, text)
    git("add", "-A")
    git("commit", "-q", "-m", "chore: the base")
    return use({ repo, git, write, remove: (file) => rmSync(path.join(repo, file)) })
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
}

// Lets the case change the repository's working tree, then runs the tool on the base from its root.
function changedCases(files, change, base = "base") {
  return repository(files, ({ repo, git, ...tools }) => {
    git("tag", "base")
    change({ git, ...tools })
    const run = spawnSync(process.execPath, [SCRIPT, ...(base ? [base] : [])], {
      cwd: repo,
      env: ENV,
      encoding: "utf8",
    })
    return { status: run.status, lines: run.stdout.split("\n").filter(Boolean), stderr: run.stderr }
  })
}

test("a case the working tree changed and one it removed are listed, and no other", () => {
  const before = [
    'import { test } from "node:test"',
    "",
    'test("keeps its pieces", () => {',
    "  assert.equal(1, 1)",
    "})",
    "",
    'test("counts the bag", () => {',
    "  assert.equal(count(), 2)",
    "})",
    "",
    'test("names the craft", () => {',
    '  assert.equal(craft(), "kantha")',
    "})",
    "",
  ]
  const after = [
    ...before.slice(0, 7),
    "  assert.equal(count(), 3)",
    "})",
    "",
    'test("a case of its own", () => {})',
    "",
  ]
  const { status, lines } = changedCases(
    { "deploy/bag.test.mjs": before.join("\n") },
    ({ write }) => write("deploy/bag.test.mjs", after.join("\n"))
  )
  assert.equal(status, 0)
  assert.deepEqual(lines, [
    "changed\tdeploy/bag.test.mjs:7\tcounts the bag",
    "removed\tdeploy/bag.test.mjs:11\tnames the craft",
  ])
})

// A shell case is a run of the script under test and the checks of its result; here each is a block,
// named by the comment that heads it.
const HOOK_TEST = [
  "#!/bin/sh",
  "# npm run test:scripts: proves the hook refuses main.",
  "set -eu",
  'cat >"$tmp/bin/npm" <<EOF',
  "#!/bin/sh",
  "",
  'echo "\\$*" >>"$tmp/calls"',
  "EOF",
  "",
  "refuses main",
  "refuses master",
  "# A branch named after main goes.",
  "takes fix/main-menu",
  '[ -z "$(calls)" ] || fail "a check ran"',
  "",
  "# A v* tag is refused.",
  "refuses v1.0.0",
  "",
]

test("a shell test's case is a block, named by the comment that heads it or by its first line", () => {
  const after = [...HOOK_TEST]
  after[6] = 'echo "\\$@" >>"$tmp/calls"'
  after[10] = "refuses develop"
  after[13] = '[ -z "$(calls)" ] || true'
  after.splice(15, 3)
  const { lines } = changedCases({ "scripts/hook.test.sh": HOOK_TEST.join("\n") }, ({ write }) =>
    write("scripts/hook.test.sh", after.join("\n"))
  )
  assert.deepEqual(lines, [
    "changed\tscripts/hook.test.sh:1\tnpm run test:scripts: proves the hook refuses main.",
    "changed\tscripts/hook.test.sh:10\trefuses main",
    "changed\tscripts/hook.test.sh:12\tA branch named after main goes.",
    "removed\tscripts/hook.test.sh:16\tA v* tag is refused.",
  ])
})

const BAG_SPEC = [
  'import { describe, expect, it } from "vitest"',
  "",
  'describe("the bag", () => {',
  '  it("counts its pieces", () => {',
  '    expect(SLUG.test("kantha")).toBe(true)',
  "  })",
  "",
  "  it.each([",
  '    ["one", 1],',
  '    ["two", 2],',
  '  ])("holds %s", (_, count) => {',
  "    expect(count).toBeGreaterThan(0)",
  "  })",
  "})",
  "",
  'describe("the stall", () => {',
  '  it("counts its pieces", () => {',
  "    expect(1).toBe(1)",
  "  })",
  "",
  '  test("opens", async () => {',
  '    await test.step("knocks", () => {})',
  "  })",
  "})",
  "",
  "const sample = 'it(\"a case in a string\", () => {})'",
  "",
]

test("a case in a describe goes by the group's name, a table's rows are its case's, and a call on a value is no case", () => {
  const after = [...BAG_SPEC]
  after[4] = '    expect(SLUG.test("chhau")).toBe(true)'
  after[9] = '    ["three", 3],'
  after[21] = '    await test.step("rings", () => {})'
  after[25] = "const sample = 'it(\"another case in a string\", () => {})'"
  after.splice(16, 4)
  const { lines } = changedCases(
    { "apps/storefront/src/bag.test.tsx": BAG_SPEC.join("\n") },
    ({ write }) => write("apps/storefront/src/bag.test.tsx", after.join("\n"))
  )
  assert.deepEqual(lines, [
    "changed\tapps/storefront/src/bag.test.tsx:4\tthe bag > counts its pieces",
    "changed\tapps/storefront/src/bag.test.tsx:8\tthe bag > holds %s",
    "removed\tapps/storefront/src/bag.test.tsx:17\tthe stall > counts its pieces",
    "changed\tapps/storefront/src/bag.test.tsx:17\tthe stall > opens",
  ])
})

test("a deleted test file's cases are removed, and a moved file's cases are held to it where it went", () => {
  const files = {
    "deploy/gone.test.mjs": 'test("backs up", () => {})\n\ntest("restores", () => {})\n',
    "scripts/hook.test.sh": HOOK_TEST.join("\n"),
  }
  const { lines } = changedCases(files, ({ git, write }) => {
    git("rm", "-q", "deploy/gone.test.mjs")
    git("mv", "scripts/hook.test.sh", "scripts/pre-push.test.sh")
    write(
      "scripts/pre-push.test.sh",
      HOOK_TEST.join("\n").replace("refuses v1.0.0", "takes v1.0.0")
    )
  })
  assert.deepEqual(lines, [
    "removed\tdeploy/gone.test.mjs:1\tbacks up",
    "removed\tdeploy/gone.test.mjs:3\trestores",
    "changed\tscripts/pre-push.test.sh:16\tA v* tag is refused.",
  ])
})

test("a file whose cases it can't read is named, the others are still listed, and it exits 1", () => {
  const files = {
    "apps/storefront/src/note.test.tsx": 'it("says why", () => {\n  render(<p>why</p>)\n})\n',
    "deploy/gone.test.mjs": 'test("backs up", () => {})\n',
  }
  const { status, lines, stderr } = changedCases(files, ({ write, remove }) => {
    write(
      "apps/storefront/src/note.test.tsx",
      files["apps/storefront/src/note.test.tsx"].replace("why<", "don't<")
    )
    remove("deploy/gone.test.mjs")
  })
  assert.equal(status, 1)
  assert.deepEqual(lines, ["removed\tdeploy/gone.test.mjs:1\tbacks up"])
  assert.match(
    stderr,
    /can't read the cases of apps\/storefront\/src\/note\.test\.tsx in the working tree \(a string that never ends\); mend the file, or first scripts\/changed-cases\.mjs in a pull request of its own/
  )
})

test("with no base, or one that names no commit, it says how to run it and exits 2", () => {
  const files = { "deploy/gone.test.mjs": 'test("backs up", () => {})\n' }
  const removed = ({ remove }) => remove("deploy/gone.test.mjs")
  for (const base of [null, "no-such-ref"]) {
    const { status, lines, stderr } = changedCases(files, removed, base)
    assert.equal(status, 2, base)
    assert.deepEqual(lines, [], base)
    assert.match(stderr, /usage: node scripts\/changed-cases\.mjs <base>/, base)
  }
  const { stderr } = changedCases(files, removed, "no-such-ref")
  assert.match(stderr, /no-such-ref names no commit/)
})

test("a comment inside a heredoc names no case", () => {
  const before = [
    'mkdir "$tmp/bin"',
    'cat >"$tmp/bin/gh" <<EOF',
    "#!/bin/sh",
    "# gh api: ahead",
    "EOF",
    "",
  ]
  const after = [...before]
  after[3] = "# gh api: ahead or diverged"
  const { lines } = changedCases({ "scripts/gh.test.sh": before.join("\n") }, ({ write }) =>
    write("scripts/gh.test.sh", after.join("\n"))
  )
  assert.deepEqual(lines, ['changed\tscripts/gh.test.sh:1\tmkdir "$tmp/bin"'])
})

// Each line, read the wrong way, leaves a bracket or a quote that never closes: a slash that divides
// taken for a pattern's first, or a pattern's first taken for one that divides.
const SLASHES = {
  "a ! that ends a value, with a division after it": [
    "expect([owed[0]! / 100, 1]).toEqual([(1)])",
    "expect([left! / 100, 1]).toEqual([(1)])",
    "expect([sum(left)! / 100, 1]).toEqual([(1)])",
    "expect([`${left}`! / 100, 1]).toEqual([(1)])",
    "expect([left!! / 100, 1]).toEqual([(1)])",
  ],
  "a ! that begins an expression, with a pattern after it": [
    "expect(!/don't/.test(note)).toBe(true)",
    "expect(!!/don't/.test(note)).toBe(false)",
    "const quiet = () => { return !/don't/.test(note) }",
    "const plain = () => { return!/don't/.test(note) }",
    "if (note) !/don't/.test(note)",
    "if (note) {}!/don't/.test(note)",
    "const said = note\n  !/don't/.test(note)",
    "expect(note !== /don't/).toBe(true)",
  ],
}

test("a slash after a ! divides when the ! ends a value, and starts a pattern when it begins an expression", () => {
  for (const [kind, lines] of Object.entries(SLASHES)) {
    for (const line of lines) {
      const file = "apps/backend/src/owed.unit.spec.ts"
      const spec = `it("holds", () => {\n  ${line}\n})\n\nit("counts", () => {})\n`
      const found = changedCases({ [file]: spec }, ({ write }) =>
        write(file, spec.replace('"counts", () => {}', '"counts", () => { count() }'))
      )
      const at = spec.split("\n").length - 1
      assert.deepEqual(
        found,
        { status: 0, lines: [`changed\t${file}:${at}\tcounts`], stderr: "" },
        `${kind}: ${line}`
      )
    }
  }
})

test("a case whose call names its types is a case, a table's and one of its own", () => {
  const spec = [
    'it.each<[string, Stall]>([["one", stall]])("opens %s", () => {})',
    'it.each<() => void>([open])("shuts", () => {})',
    'describe.each<Map<string, ">" | "<">>(rows)("the bag", () => {',
    '  it<Stall>("counts", () => {})',
    "})",
    "",
  ]
  const { status, lines } = changedCases(
    { "apps/backend/src/bag.unit.spec.ts": spec.join("\n") },
    ({ remove }) => remove("apps/backend/src/bag.unit.spec.ts")
  )
  assert.equal(status, 0)
  assert.deepEqual(lines, [
    "removed\tapps/backend/src/bag.unit.spec.ts:1\topens %s",
    "removed\tapps/backend/src/bag.unit.spec.ts:2\tshuts",
    "removed\tapps/backend/src/bag.unit.spec.ts:4\tthe bag > counts",
  ])
})

// `pnpm check` runs it so, before the quick job of any pull request has to read them. A file that
// git doesn't hold yet counts too, so a new one is read before its commit.
test("with --all it reads every test file of the working tree, and names each that it can't", () => {
  const spec = 'it("holds", () => {})\n'
  const files = {
    "apps/backend/src/bag.unit.spec.ts": spec,
    "deploy/bag.test.sh": "# holds\ntrue\n",
    "scripts/bag.mjs": "const half = `",
  }
  assert.deepEqual(
    changedCases(files, () => {}, "--all"),
    { status: 0, lines: ["changed-cases: it can read all 2 test files"], stderr: "" }
  )
  const { status, lines, stderr } = changedCases(
    files,
    ({ write, remove }) => {
      remove("deploy/bag.test.sh")
      write("apps/backend/src/bag.unit.spec.ts", spec + "const half = `")
      write("packages/shared/src/new.test.ts", 'it("holds", () => {')
    },
    "--all"
  )
  assert.deepEqual([status, lines], [1, []])
  const unread = stderr.trim().split("\n").sort()
  assert.equal(unread.length, 2, stderr)
  assert.match(unread[0], /bag\.unit\.spec\.ts in the working tree \(a template that never ends\)/)
  assert.match(unread[1], /new\.test\.ts in the working tree \(a bracket that never closes\)/)
})

// The quick job's steps, read as text, as scripts/ci-jobs.test.mjs reads them.
const steps = readFileSync(path.join(ROOT, ".github/workflows/ci.yml"), "utf8")
  .split(/^(?= {2}[a-z][\w-]*:$)/m)
  .find((job) => job.startsWith("  quick:"))
  .split(/^(?= {6}- )/m)
const summaryStep = steps.find((step) => step.includes("changed-cases.mjs"))

/**
 * What the quick job's step says of a pull request: main holds the files and this reader, `branch`
 * changes them, and the step runs on the merge as GitHub's runner runs it. Its RUNNER_TEMP is
 * reached through a link, as /var is on a Mac.
 */
function pullRequest(files, branch) {
  const commands = summaryStep
    ?.match(/^ {8}run: \|\n((?: {10}.*\n)+)/m)?.[1]
    .replace(/^ {10}/gm, "")
  assert.ok(commands, "the quick job has no step that runs changed-cases.mjs")
  const held = { "scripts/changed-cases.mjs": readFileSync(SCRIPT, "utf8"), ...files }
  const main = Object.fromEntries(Object.entries(held).filter(([, text]) => text !== null))
  return repository(main, ({ repo, git, ...tools }) => {
    git("switch", "-q", "-c", "branch")
    branch({ git, ...tools })
    git("add", "-A")
    git("commit", "-q", "-m", "chore: the branch")
    git("switch", "-q", "main")
    git("merge", "-q", "--no-ff", "-m", "chore: the merge", "branch")
    const temp = path.join(repo, ".git/runner")
    mkdirSync(temp)
    symlinkSync(temp, `${temp}-link`)
    const summary = path.join(temp, "summary.md")
    const run = spawnSync("bash", ["--noprofile", "--norc", "-e", "-c", commands], {
      cwd: repo,
      env: { ...ENV, RUNNER_TEMP: `${temp}-link`, GITHUB_STEP_SUMMARY: summary },
      encoding: "utf8",
    })
    return {
      status: run.status,
      log: run.stdout + run.stderr,
      summary: readFileSync(summary, "utf8"),
      left: git("status", "--porcelain"),
    }
  })
}

const HEADING = "## Old test cases that this pull request changes\n\n"
const BAG =
  'test("counts", () => { one() })\n\ntest("names", () => {})\n\ntest("opens", () => {})\n'

test("the quick job writes the old cases that a pull request changes and removes to its summary, and passes", () => {
  const { status, log, summary } = pullRequest({ "deploy/bag.test.mjs": BAG }, ({ write }) => {
    const after = BAG.replace("one()", "two()").replace('test("names", () => {})\n\n', "")
    write("deploy/bag.test.mjs", `${after}\ntest("a case of its own", () => {})\n`)
    // The branch's own copy of the reader, which would list nothing, isn't the one that runs.
    write("scripts/changed-cases.mjs", "")
  })
  assert.equal(
    summary,
    `${HEADING}    changed\tdeploy/bag.test.mjs:1\tcounts\n    removed\tdeploy/bag.test.mjs:3\tnames\n`
  )
  assert.deepEqual({ status, log }, { status: 0, log: "" })
})

test("the quick job says so in one line when a pull request changes no old case", () => {
  const { status, summary } = pullRequest({ "deploy/bag.test.mjs": BAG }, ({ write }) =>
    write("deploy/bag.test.mjs", `${BAG}\ntest("a case of its own", () => {})\n`)
  )
  assert.deepEqual(
    { status, summary },
    { status: 0, summary: `${HEADING}It changes and removes none.\n` }
  )
})

test("the quick job fails on a test file it can't read, after its summary names the file and lists the other cases", () => {
  const files = {
    "deploy/bag.test.mjs": BAG,
    "deploy/note.test.mjs": 'test("says why", () => {})\n',
  }
  const { status, log, summary } = pullRequest(files, ({ write }) => {
    write("deploy/bag.test.mjs", BAG.replace("one()", "two()"))
    write("deploy/note.test.mjs", 'test("says why", () => {\n')
  })
  assert.equal(status, 1)
  assert.equal(
    summary,
    `${HEADING}    changed\tdeploy/bag.test.mjs:1\tcounts\n\n### Not read\n\n` +
      "    changed-cases: can't read the cases of deploy/note.test.mjs in the working tree (a bracket that never closes); mend the file, or first scripts/changed-cases.mjs in a pull request of its own\n"
  )
  assert.match(log, /^::error::[^\n]+ summary says which file[^\n]*\n$/)
})

// As on the pull request that brings the reader: main holds none yet.
test("the quick job reads with the pull request's own copy while main has none", () => {
  const files = { "deploy/bag.test.mjs": BAG, "scripts/changed-cases.mjs": null }
  const { status, summary } = pullRequest(files, ({ write }) => {
    write("deploy/bag.test.mjs", BAG.replace("one()", "two()"))
    write("scripts/changed-cases.mjs", readFileSync(SCRIPT, "utf8"))
  })
  assert.equal(status, 0)
  assert.equal(summary, `${HEADING}    changed\tdeploy/bag.test.mjs:1\tcounts\n`)
})

// The names in the list are main's, and a moved file's path is the pull request's own words. Indented
// by four spaces, a line is code in Markdown, where no tag, table or link counts. A line ends at a
// carriage return there too.
test("a case's name and a moved file's path are plain text in the summary, and reach neither the shell nor the log", () => {
  const words = "::error::a | `b` ``` <img src=x> **c** $(touch ran) `touch ran` ##[error]d"
  const name = words.replaceAll("`", "\\`").replaceAll("$", "\\$")
  const spec = `test(\`${name}\`, () => { one() })\n`
  const { status, log, summary, left } = pullRequest(
    { "deploy/bag.test.mjs": spec },
    ({ write, remove }) => {
      remove("deploy/bag.test.mjs")
      const file = `deploy/${words}\n::error::e\r<b>f\r\n# g.test.mjs`
      write(file, spec.replace("one()", "two()"))
    }
  )
  assert.deepEqual({ status, log, left }, { status: 0, log: "", left: "" })
  assert.equal(
    summary,
    `${HEADING}    changed\tdeploy/${words}\n    ::error::e <b>f \n    # g.test.mjs:1\t${name}\n`
  )
})

// A package's install could change the reader's copy or the git that it asks.
test("the quick job lists the old cases before it installs any package", () => {
  const install = steps.findIndex((step) => /\bpnpm install\b/.test(step))
  assert.ok(steps.indexOf(summaryStep) > 0 && steps.indexOf(summaryStep) < install)
})
