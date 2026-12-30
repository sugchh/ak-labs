import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { test } from "node:test"

// A run on a pull request that Dependabot or a fork opened gets no Actions secret, and a
// Dependabot run executes the packages it updates. So no workflow reads a secret or a token by
// name, and each one's token can only read the repo (DEV-9). The release's, in step 18, will need
// a rule of its own.
const folder = new URL("../.github/workflows/", import.meta.url)
const workflows = readdirSync(folder)
  .filter((name) => /\.ya?ml$/.test(name))
  .map((name) => ({ name, text: readFileSync(new URL(name, folder), "utf8") }))

test("no workflow reads a secret", () => {
  assert.deepEqual(workflows.map(({ name }) => name).sort(), ["audit.yml", "ci.yml"])
  for (const { name, text } of workflows) {
    assert.doesNotMatch(text, /\bsecrets\b|github\.token/, name)
    // This one runs a stranger's pull request with the repo's own rights.
    assert.doesNotMatch(text, /pull_request_target|workflow_run/, name)
  }
})

test("each workflow's token only reads", () => {
  for (const { name, text } of workflows) {
    const lines = text.split("\n")
    // Every line that sets permissions, at any level and in any spelling: the top one only.
    const set = lines.filter((line) => /^\s*["']?permissions["']?\s*:/.test(line))
    assert.deepEqual(set, ["permissions:"], name)
    // The top block runs to the next line that starts in the first column.
    const start = lines.indexOf("permissions:") + 1
    const end = lines.findIndex((line, i) => i >= start && /^\S/.test(line))
    const entries = lines.slice(start, end).filter((line) => line.trim() !== "")
    assert.deepEqual(entries, ["  contents: read"], name)
  }
})

// A tag can be moved to other code, and a commit can't.
test("every action is pinned to a commit, with its version beside it", () => {
  for (const { name, text } of workflows) {
    const uses = text.split("\n").filter((line) => /^\s*(-\s+)?["']?uses["']?\s*:/.test(line))
    assert.ok(uses.length > 0, name)
    for (const line of uses) {
      assert.match(line, /uses: [\w-]+\/[\w/-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/, name)
    }
  }
})

test("the audit runs every day on main, by the check's own command (DEV-27)", () => {
  const { text } = workflows.find(({ name }) => name === "audit.yml")
  assert.match(text, /^on:\n {2}schedule:\n(?: {4}#.*\n)* {4}- cron: "\d+ \d+ \* \* \*"$/m)
  assert.match(text, /^ {8}run: node scripts\/check-audit\.mjs$/m)
})
