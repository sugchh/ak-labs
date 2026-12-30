import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"

// The check's jobs (DEV-8 to DEV-11). The workflow is read as text: each job
// starts on a line with two spaces and its id, and its keys sit four spaces in.
const workflow = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8")
const jobs = new Map(
  workflow
    .split(/^jobs:\n/m)[1]
    .split(/^(?= {2}[a-z][\w-]*:$)/m)
    .filter((block) => /^ {2}[a-z]/.test(block))
    .map((block) => [block.match(/^ {2}([\w-]+):$/m)[1], block])
)
/** The value of a job's own key, four spaces in, so never a key of one of its steps. */
const key = (id, name) => jobs.get(id)?.match(new RegExp(`^ {4}${name}: (.+)$`, "m"))?.[1]
const others = [...jobs.keys()].filter((id) => id !== "check")

// A job that check doesn't wait for could fail, and the pull request would still read green. A
// check that a cancel skips reads green too: GitHub counts a skipped job as a pass.
test("check waits for every other job, and runs always", () => {
  assert.deepEqual(key("check", "needs"), `[${others.join(", ")}]`)
  assert.equal(key("check", "if"), "${{ always() }}")
})

// The step itself, run as the runner runs it, with what GitHub's expressions write into its env for
// the jobs that check waits for.
test("check is red when a job failed or was cancelled, and green when the scope skipped a slow one", () => {
  const block = jobs.get("check")
  assert.match(block, /^ {10}SCOPE: \$\{\{ needs\.scope\.result \}\}$/m)
  assert.match(block, /^ {10}QUICK: \$\{\{ needs\.quick\.result \}\}$/m)
  assert.match(block, /^ {10}RESULTS: \$\{\{ join\(needs\.\*\.result, ' '\) \}\}$/m)
  const script = block.match(/^ {8}run: \|\n((?: {10}.*\n?)+)/m)[1].replace(/^ {10}/gm, "")
  const needs = key("check", "needs").slice(1, -1).split(", ")
  /** Whether check ends green when that job ended so and every other one passed. */
  const green = (job, result) => {
    const resultOf = (id) => (id === job ? result : "success")
    const env = {
      PATH: process.env.PATH,
      SCOPE: resultOf("scope"),
      QUICK: resultOf("quick"),
      RESULTS: needs.map(resultOf).join(" "),
    }
    return spawnSync("bash", ["--noprofile", "--norc", "-e", "-c", script], { env }).status === 0
  }
  for (const id of others) {
    assert.equal(green(id, "success"), true, id)
    assert.equal(green(id, "failure"), false, id)
    assert.equal(green(id, "cancelled"), false, id)
    assert.equal(green(id, "skipped"), !["scope", "quick"].includes(id), id)
  }
})

// The scope job holds the audit, so no job installs a package before it passes (DEV-12).
test("every job but the scope waits for the scope, which audits and installs nothing", () => {
  assert.match(jobs.get("scope"), /^ {8}run: node scripts\/check-audit\.mjs$/m)
  assert.doesNotMatch(jobs.get("scope"), /pnpm (install|i|add|check)\b|npm (ci|install)/)
  for (const id of others.filter((id) => id !== "scope")) {
    assert.equal(key(id, "needs"), "scope", id)
  }
})

test("the quick job runs the command that a Mac runs, on the lockfile's packages (DEV-10)", () => {
  const runs = [...jobs.get("quick").matchAll(/^ {8}run: (?!\|)(.+)$/gm)].map(([, run]) => run)
  assert.deepEqual(runs, ["pnpm install --frozen-lockfile", "pnpm check"])
  const { scripts } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
  for (const part of [
    "pnpm run format:check",
    "node scripts/check-skips.mjs",
    "node scripts/changed-cases.mjs --all",
    "pnpm run typecheck",
    "pnpm run lint",
    "pnpm run test:unit",
    "pnpm run build:check",
    "node tests/lhci/first-load.mjs",
  ]) {
    assert.ok(scripts.check.split(" && ").includes(part), `pnpm check leaves out ${part}`)
  }
})

test("every job ends within a limit of its own, 25 minutes at most (DEV-10)", () => {
  for (const id of jobs.keys()) {
    const minutes = Number(key(id, "timeout-minutes"))
    assert.ok(minutes > 0 && minutes <= 25, `${id}: ${key(id, "timeout-minutes")}`)
  }
})

// GitHub runs a draft's workflows too, unless a type or a condition leaves drafts out.
test("it runs on every pull request into main, a draft too, and a newer push cancels the older run (DEV-8)", () => {
  const before = workflow.split(/^permissions:/m)[0]
  assert.match(before, /^on:\n {2}pull_request:\n {4}branches: \[main\]\n$/m)
  assert.doesNotMatch(workflow.replace(/^\s*#.*$/gm, ""), /draft|types:/)
  assert.match(
    workflow,
    /^concurrency:\n {2}group: ci-\$\{\{ github\.ref \}\}\n {2}cancel-in-progress: true$/m
  )
})

/** The quick job's step of that name, run as the runner runs it, in that folder. */
function runStep(name, cwd, env) {
  const step = jobs.get("quick").split(/^(?= {6}- )/m)
  const text = step.find((each) => each.startsWith(`      - name: ${name}\n`))
  const script = text.match(/^ {8}run: \|\n((?: {10}.*\n?)+)/m)[1].replace(/^ {10}/gm, "")
  const ran = spawnSync("bash", ["--noprofile", "--norc", "-e", "-c", script], {
    cwd,
    env,
    encoding: "utf8",
  })
  return { status: ran.status, said: ran.stdout + ran.stderr }
}

test("the quick job reads each commit of the pull request with main's copy of the rules (DEV-25)", (t) => {
  const repo = mkdtempSync(path.join(tmpdir(), "ci-jobs-"))
  t.after(() => rmSync(repo, { recursive: true, force: true }))
  const env = {
    ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_"))),
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_CONFIG_NOSYSTEM: "1",
  }
  const git = (...args) =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...args], {
      cwd: repo,
      env,
      stdio: "pipe",
    })
  const commit = (subject, text) => {
    writeFileSync(path.join(repo, "scripts/check-commits.mjs"), text)
    git("add", "-A")
    git("commit", "-q", "--allow-empty", "-m", subject)
  }
  const rules = readFileSync(new URL("check-commits.mjs", import.meta.url), "utf8")
  mkdirSync(path.join(repo, "scripts"))
  mkdirSync(path.join(repo, ".git-runner"))
  writeFileSync(path.join(repo, ".gitignore"), ".git-runner\n")
  const checked = () =>
    runStep("Commits", repo, { ...env, RUNNER_TEMP: path.join(repo, ".git-runner") })
  const merge = () => {
    git("switch", "-q", "main")
    git("merge", "-q", "--no-ff", "-m", "Merge the branch", "branch")
  }

  git("init", "-q", "-b", "main")
  commit("chore: start", rules)
  git("switch", "-q", "-c", "branch")
  commit("feat: a right subject", rules)
  merge()
  assert.deepEqual(checked(), {
    status: 0,
    said: "check-commits: 1 commits read, nothing wrong\n",
  })

  // The branch's own copy, which would find nothing wrong, isn't the one that runs.
  git("reset", "-q", "--hard", "HEAD^1")
  git("switch", "-q", "branch")
  commit("A wrong subject", "")
  merge()
  const { status, said } = checked()
  assert.equal(status, 1)
  assert.match(said, /the subject must read/)
})

// A checkout that keeps its token leaves it in the runner's git settings, where any later step of
// the pull request's code could read it.
test("every checkout keeps no token", () => {
  const checkouts = workflow.match(/uses: actions\/checkout@/g) ?? []
  const without = workflow.match(/^ {10}persist-credentials: false$/gm) ?? []
  assert.ok(checkouts.length > 0)
  assert.equal(without.length, checkouts.length)
})
