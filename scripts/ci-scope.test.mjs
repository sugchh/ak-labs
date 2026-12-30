import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { outputsOf } from "./ci-scope.mjs"
import { GIT_ENV } from "./git-env.mjs"

const NONE = { tests: false, speed: false }
const NO_SPEED = { tests: true, speed: false }
const EVERY = { tests: true, speed: true }

test("a pull request that changes only docs skips every slow job", () => {
  const files = [
    "docs/adr/0002-a.md",
    "docs/spec/README.md",
    "README.md",
    ".claude/skills/pr/SKILL.md",
    ".github/pull_request_template.md",
  ]
  assert.deepEqual(outputsOf(files), NONE)
})

test("Markdown outside those places isn't docs", () => {
  assert.deepEqual(outputsOf(["tests/e2e/notes.md"]), NO_SPEED)
  assert.deepEqual(outputsOf(["public/notes.md"]), EVERY)
})

test("Markdown in src/ may be a page's words, so it runs every job", () => {
  assert.deepEqual(outputsOf(["src/content/help.md"]), EVERY)
})

test("the tests, scripts and .claude/ skip only the speed budget", () => {
  const files = [
    "tests/e2e/frontend.e2e.spec.ts",
    "tests/int/api.int.spec.ts",
    "scripts/check-audit.mjs",
    ".claude/settings.json",
  ]
  for (const file of files) assert.deepEqual(outputsOf([file]), NO_SPEED, file)
  assert.deepEqual(outputsOf(files), NO_SPEED)
})

test("the speed budget's own files run it, the store it loads and its mirror too", () => {
  for (const file of [
    "tests/lhci/budgets.mjs",
    "tests/stack/store.mjs",
    "tests/fakes/server.mjs",
    "scripts/docker-mirror.sh",
  ]) {
    assert.deepEqual(outputsOf([file]), EVERY, file)
  }
})

test("a file anywhere else runs every job, in a new folder too", () => {
  for (const file of [
    "package.json",
    "pnpm-lock.yaml",
    "docker-compose.yml",
    "src/payload.config.ts",
    ".github/workflows/ci.yml",
    "infra/main.tf",
  ]) {
    assert.deepEqual(outputsOf([file]), EVERY, file)
  }
})

test("a mix runs what its widest file needs", () => {
  assert.deepEqual(outputsOf(["docs/a.md", "tests/e2e/admin.e2e.spec.ts"]), NO_SPEED)
  assert.deepEqual(outputsOf(["docs/a.md", "src/plugins/index.ts"]), EVERY)
})

test("a pull request with no changed file runs every job", () => {
  assert.deepEqual(outputsOf([]), EVERY)
})

// The script on a merge, as GitHub checks a pull request: a repo of its own, a branch merged into
// main, and the outputs file that the workflow's later steps read.
const SCRIPT = fileURLToPath(new URL("ci-scope.mjs", import.meta.url))
const WORKFLOW = new URL("../.github/workflows/ci.yml", import.meta.url)

/** What the script writes and says on the merge of a branch with that change. */
function runOnMerge(change) {
  const home = mkdtempSync(path.join(tmpdir(), "ci-scope-"))
  const repo = path.join(home, "repo")
  const git = (...args) => execFileSync("git", args, { cwd: repo, env: GIT_ENV })
  const write = (file) => {
    mkdirSync(path.dirname(path.join(repo, file)), { recursive: true })
    writeFileSync(path.join(repo, file), file)
  }
  try {
    write("src/content/help.md")
    git("init", "-q", "-b", "main")
    git("add", "-A")
    git("commit", "-q", "-m", "main")
    git("switch", "-q", "-c", "branch")
    change({ git, write })
    git("commit", "-q", "-am", "branch")
    git("switch", "-q", "main")
    git("merge", "-q", "--no-ff", "-m", "merge", "branch")
    // As the workflow runs main's copy: from a folder of its own, here reached through a link, as
    // /var is on a Mac.
    mkdirSync(path.join(home, "script"))
    symlinkSync(path.join(home, "script"), path.join(home, "link"))
    copyFileSync(SCRIPT, path.join(home, "script", "ci-scope.mjs"))
    const output = path.join(home, "output")
    const said = execFileSync(process.execPath, [path.join(home, "link", "ci-scope.mjs")], {
      cwd: repo,
      env: { ...GIT_ENV, GITHUB_OUTPUT: output },
      encoding: "utf8",
    })
    const lines = readFileSync(output, "utf8").trim().split("\n")
    return { outputs: Object.fromEntries(lines.map((line) => line.split("="))), said }
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
}

/** Every output the script writes on the merge of a branch with that change. */
const outputsOfMerge = (change) => runOnMerge(change).outputs

test("on a merge of docs alone, it writes every output false", () => {
  const outputs = outputsOfMerge(({ git, write }) => {
    write("docs/notes.md")
    git("add", "-A")
  })
  assert.deepEqual(outputs, { tests: "false", speed: "false" })
})

test("a page moved out of src/ counts where it left, so it runs every job", () => {
  const outputs = outputsOfMerge(({ git }) => {
    git("mv", "src/content/help.md", "help.md")
  })
  assert.deepEqual(outputs, { tests: "true", speed: "true" })
})

// GitHub's runner obeys a line of the log that starts with "::", and "##[" anywhere in one.
test("a file's name can't write a command into the log", () => {
  const { said } = runOnMerge(({ git, write }) => {
    write("docs/a\n::error::b ##[error]c.md")
    git("add", "-A")
  })
  assert.match(said, /1 file changed/)
  assert.doesNotMatch(said, /^::|##\[/m)
})

test("the workflow passes on the outputs that the script writes, and its jobs read no other", () => {
  const workflow = readFileSync(WORKFLOW, "utf8")
  const names = (pattern) => [...new Set([...workflow.matchAll(pattern)].map(([, name]) => name))]
  const outputs = ["speed", "tests"]
  assert.deepEqual(names(/steps\.scope\.outputs\.(\w+)/g).sort(), outputs)
  for (const name of names(/needs\.scope\.outputs\.(\w+)/g)) assert.ok(outputs.includes(name), name)
})
