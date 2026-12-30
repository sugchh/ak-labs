import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

const ROOT = fileURLToPath(new URL("..", import.meta.url))
const ruleset = JSON.parse(readFileSync(path.join(ROOT, ".github/rulesets/main.json"), "utf8"))
const ruleOf = (type) => ruleset.rules.find((rule) => rule.type === type)

test("the ruleset holds main for everyone: a pull request, a green check, no force push, no deletion (DEV-1)", () => {
  assert.equal(ruleset.enforcement, "active")
  assert.deepEqual(ruleset.bypass_actors, [])
  assert.deepEqual(ruleset.conditions.ref_name, { include: ["refs/heads/main"], exclude: [] })
  assert.ok(ruleOf("pull_request") && ruleOf("non_fast_forward") && ruleOf("deletion"))
  // So each pull request is one commit on main.
  assert.deepEqual(ruleOf("pull_request").parameters.allowed_merge_methods, ["squash"])
  // The check is the workflow's own job, and only GitHub Actions, app 15368, may report it.
  assert.deepEqual(ruleOf("required_status_checks").parameters.required_status_checks, [
    { context: "check", integration_id: 15368 },
  ])
  assert.match(readFileSync(path.join(ROOT, ".github/workflows/ci.yml"), "utf8"), /^ {2}check:$/m)
})

// What GitHub answers when every setting is right, by the path that the script asks for. The ruleset
// comes back with more fields than were sent.
const RIGHT = {
  rulesets: [{ id: 7, name: ruleset.name }],
  "rulesets/7": { id: 7, ...ruleset, current_user_can_bypass: "never" },
  "": {
    squash_merge_commit_title: "PR_TITLE",
    squash_merge_commit_message: "COMMIT_MESSAGES",
    security_and_analysis: {
      secret_scanning: { status: "enabled" },
      secret_scanning_push_protection: { status: "enabled" },
    },
  },
  "vulnerability-alerts": null,
  "automated-security-fixes": { enabled: true, paused: false },
  "actions/permissions/fork-pr-contributor-approval": {
    approval_policy: "all_external_contributors",
  },
}

/** The script beside a gh that answers so, and writes down each call that changes something, with the
 * body it was handed. The real gh would change the repo, so this one answers as its manual says
 * (https://cli.github.com/manual/gh_api): `--input -` reads the body from stdin, and an answer of 404
 * is printed, named on stderr and exits 1. By GitHub's own (https://docs.github.com/en/rest), a write
 * of a ruleset or of the repo answers with the thing written, and the others with nothing. */
function settings(t, answers, ...args) {
  const folder = mkdtempSync(path.join(tmpdir(), "github-settings-"))
  t.after(() => rmSync(folder, { recursive: true, force: true }))
  mkdirSync(path.join(folder, "bin"))
  const gh = `#!${process.execPath}
const { appendFileSync, readFileSync } = require("node:fs")
const args = process.argv.slice(2)
const answers = ${JSON.stringify(answers)}
const asked = args.find((arg) => arg.startsWith("repos/")).replace("repos/{owner}/{repo}", "").slice(1)
if (args.includes("--method")) {
  const method = args[args.indexOf("--method") + 1]
  const body = args[args.indexOf("--input") + 1] === "-" ? JSON.parse(readFileSync(0, "utf8")) : null
  appendFileSync(${JSON.stringify(path.join(folder, "calls"))}, JSON.stringify([method, asked, body]) + "\\n")
  if (asked === "" || asked.startsWith("rulesets")) console.log(JSON.stringify(body))
} else if (!(asked in answers)) {
  console.log(JSON.stringify({ message: "Not Found", status: "404" }))
  console.error("gh: Not Found (HTTP 404)")
  process.exitCode = 1
} else if (answers[asked]) console.log(JSON.stringify(answers[asked]))
`
  writeFileSync(path.join(folder, "bin/gh"), gh, { mode: 0o755 })
  const ran = spawnSync(process.execPath, ["scripts/github-settings.mjs", ...args], {
    cwd: ROOT,
    env: { ...process.env, PATH: `${path.join(folder, "bin")}:${process.env.PATH}` },
    encoding: "utf8",
  })
  let calls = []
  try {
    calls = readFileSync(path.join(folder, "calls"), "utf8").trim().split("\n").map(JSON.parse)
  } catch {}
  return { status: ran.status, said: ran.stdout + ran.stderr, calls }
}

test("it passes when GitHub holds every setting, and changes nothing", (t) => {
  const { status, said, calls } = settings(t, RIGHT)
  assert.equal(status, 0, said)
  assert.deepEqual(calls, [])
})

const without = (name) => Object.fromEntries(Object.entries(RIGHT).filter(([key]) => key !== name))
const WRONG = {
  "DEV-1, no ruleset": { ...RIGHT, rulesets: [] },
  "DEV-1, a bypass": {
    ...RIGHT,
    "rulesets/7": { ...RIGHT["rulesets/7"], bypass_actors: [{ actor_type: "RepositoryRole" }] },
  },
  "DEV-1, switched off": {
    ...RIGHT,
    "rulesets/7": { ...RIGHT["rulesets/7"], enforcement: "disabled" },
  },
  "DEV-1, no check": {
    ...RIGHT,
    "rulesets/7": {
      ...RIGHT["rulesets/7"],
      rules: ruleset.rules.filter(({ type }) => type !== "required_status_checks"),
    },
  },
  "DEV-3, a squash named after a commit": {
    ...RIGHT,
    "": { ...RIGHT[""], squash_merge_commit_title: "COMMIT_OR_PR_TITLE" },
  },
  "DEV-6, no push protection": {
    ...RIGHT,
    "": { ...RIGHT[""], security_and_analysis: { secret_scanning: { status: "enabled" } } },
  },
  "DEV-6, no alerts": without("vulnerability-alerts"),
  "DEV-6, no security updates": {
    ...RIGHT,
    "automated-security-fixes": { enabled: false, paused: false },
  },
  "DEV-24, first-timers only": {
    ...RIGHT,
    "actions/permissions/fork-pr-contributor-approval": {
      approval_policy: "first_time_contributors",
    },
  },
}

test("it fails on each setting that GitHub doesn't hold, and names its rule", (t) => {
  for (const [what, answers] of Object.entries(WRONG)) {
    const { status, said, calls } = settings(t, answers)
    assert.equal(status, 1, what)
    const wrong = said.split("\n").filter((line) => line.startsWith("WRONG"))
    assert.equal(wrong.length, 1, `${what}: ${said}`)
    assert.ok(wrong[0].includes(what.split(",")[0]), `${what}: ${wrong[0]}`)
    assert.deepEqual(calls, [], what)
  }
})

test("with --apply it writes every setting whole: a new ruleset, or the one that is there", (t) => {
  const others = [
    [
      "PATCH",
      "",
      { squash_merge_commit_title: "PR_TITLE", squash_merge_commit_message: "COMMIT_MESSAGES" },
    ],
    [
      "PATCH",
      "",
      {
        security_and_analysis: {
          secret_scanning: { status: "enabled" },
          secret_scanning_push_protection: { status: "enabled" },
        },
      },
    ],
    ["PUT", "vulnerability-alerts", null],
    ["PUT", "automated-security-fixes", null],
    [
      "PUT",
      "actions/permissions/fork-pr-contributor-approval",
      { approval_policy: "all_external_contributors" },
    ],
  ]
  assert.deepEqual(settings(t, { ...RIGHT, rulesets: [] }, "--apply").calls, [
    ["POST", "rulesets", ruleset],
    ...others,
  ])
  assert.deepEqual(settings(t, RIGHT, "--apply").calls, [["PUT", "rulesets/7", ruleset], ...others])
})
