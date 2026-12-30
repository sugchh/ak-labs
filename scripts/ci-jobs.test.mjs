import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import playwright from "../playwright.config.ts"
import { GIT_ENV } from "./git-env.mjs"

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
  assert.match(jobs.get("scope"), /^ {6}- name: Audit$/m)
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

/** The one-line commands of a job's steps, in their order. */
const runsOf = (id) => [...jobs.get(id).matchAll(/^ {8}run: (?!\|)(.+)$/gm)].map(([, run]) => run)
const MIRROR = "sh scripts/docker-mirror.sh"
const BROWSER = "pnpm exec playwright install --with-deps chromium"
const SLOW = {
  integration: { reached: "tests", runs: [MIRROR, 'pnpm test:int --shard="$SHARD"'] },
  browser: { reached: "tests", runs: [BROWSER, MIRROR, "pnpm test:e2e"] },
  speed: { reached: "speed", runs: [BROWSER, MIRROR, "pnpm test:speed"] },
}

test("a slow job runs unless the scope says that no file reaches it (DEV-11)", () => {
  assert.deepEqual(
    others.filter((id) => !["scope", "quick"].includes(id)),
    Object.keys(SLOW)
  )
  for (const [id, { reached }] of Object.entries(SLOW)) {
    assert.equal(key(id, "if"), `needs.scope.outputs.${reached} != 'false'`, id)
  }
})

// The mirror comes before the command, which starts Postgres itself (DEV-28). Docker Compose reads this
// machine's .env by itself, stops at a line it can't read, and prints a part of a value that holds a $.
test("a slow job runs the command that a Mac runs, on the lockfile's packages (DEV-10)", () => {
  const { scripts } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
  for (const [id, { runs }] of Object.entries(SLOW)) {
    assert.deepEqual(runsOf(id), ["pnpm install --frozen-lockfile", ...runs], id)
    const script = runs.at(-1).split(" ")[1]
    const start = "docker compose --env-file /dev/null up --wait test-postgres && "
    assert.ok(scripts[script].startsWith(start), script)
  }
})

test("a slow job's parts run side by side, and one that fails leaves the others running", () => {
  const parts = {
    integration: ["shard", "SHARD"],
    browser: ["projects", "E2E_PROJECTS"],
    speed: ["part", "LHCI_PART"],
  }
  for (const [id, [name, setting]] of Object.entries(parts)) {
    const block = jobs.get(id)
    assert.match(block, /^ {4}strategy:\n(?: {6}#.*\n)* {6}fail-fast: false$/m, id)
    const listed = block.match(new RegExp(`^ {8}${name}: \\[(.+)\\]$`, "m"))[1].split(", ")
    assert.ok(listed.length > 1, id)
    assert.match(block, new RegExp(`^ {6}${setting}: \\$\\{\\{ matrix\\.${name} \\}\\}$`, "m"), id)
  }
  const [first, ...rest] = [...jobs.get("integration").matchAll(/"(\d)\/(\d)"/g)]
  assert.deepEqual(
    [first, ...rest].map(([, part]) => Number(part)),
    Array.from({ length: Number(first[2]) }, (_, i) => i + 1)
  )
})

// Each of these would leave a job green that tested nothing: a step or a part that is left out, and a
// failure that doesn't count.
test("no step or part of a job is left out, and no failure is let through", () => {
  const code = workflow.replace(/^\s*#.*$/gm, "")
  assert.doesNotMatch(code, /continue-on-error|^ +(ex|in)clude:/m)
  assert.deepEqual(
    [...code.matchAll(/^ {6,}(?:- )?if: (.+)$/gm)].map(([, condition]) => condition),
    ["${{ failure() }}"],
    "only the traces wait for a condition"
  )
  for (const id of ["scope", "quick"]) assert.equal(key(id, "if"), undefined, id)
  for (const id of jobs.keys()) assert.equal(key(id, "runs-on"), "ubuntu-latest", id)
})

test("a failed browser job keeps its traces for 7 days, and no other job keeps a file (DEV-32)", () => {
  const steps = [...jobs].flatMap(([id, block]) =>
    block
      .split(/^(?= {6}- )/m)
      .filter((step) => step.includes("actions/upload-artifact@"))
      .map((step) => [id, step])
  )
  assert.equal(steps.length, 1)
  const [[id, step]] = steps
  assert.equal(id, "browser")
  assert.match(step, /^ {8}if: \$\{\{ failure\(\) \}\}$/m)
  assert.match(step, /^ {10}path: test-results\/$/m)
  // Two groups that fail would clash on one name, and one would lose its traces.
  assert.match(step, /^ {10}name: .*\$\{\{ matrix\.projects \}\}/m)
  assert.match(step, /^ {10}retention-days: 7$/m)
  // Without a trace there is nothing to keep, and the step above says nothing of it.
  assert.equal(playwright.use.trace, "retain-on-failure")
  assert.equal(playwright.outputDir, undefined, "Playwright's own is test-results/")
  // A job that runs out of time is cancelled, which is no failure. So the tests' own step ends first.
  const tests = jobs
    .get("browser")
    .split(/^(?= {6}- )/m)
    .find((each) => /test:e2e$/m.test(each))
  const minutes = Number(tests.match(/^ {8}timeout-minutes: (\d+)$/m)?.[1])
  assert.ok(minutes <= Number(key("browser", "timeout-minutes")) - 3, `${minutes}`)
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
  assert.match(before, /^on:\n {2}pull_request:\n {4}branches: \[main\]$/m)
  // GitHub's own three, and an edit, so a mended title gets a run of its own.
  assert.match(before, /^ {4}types: \[opened, synchronize, reopened, edited\]$/m)
  assert.doesNotMatch(workflow.replace(/^\s*#.*$/gm, ""), /draft/)
  assert.match(
    workflow,
    /^concurrency:\n {2}group: ci-\$\{\{ github\.ref \}\}\n {2}cancel-in-progress: true$/m
  )
})

/** A step of that name, run as the runner runs it, in that folder. */
function runStep(name, cwd, env) {
  const steps = [...jobs.values()].flatMap((job) => job.split(/^(?= {6}- )/m))
  const text = steps.find((each) => each.startsWith(`      - name: ${name}\n`))
  const script = text.match(/^ {8}run: \|\n((?: {10}.*\n?)+)/m)[1].replace(/^ {10}/gm, "")
  const ran = spawnSync("bash", ["--noprofile", "--norc", "-e", "-c", script], {
    cwd,
    env,
    encoding: "utf8",
  })
  return { status: ran.status, said: ran.stdout + ran.stderr }
}

/** Runs a step on GitHub's merge of a branch into main, where each holds its own scripts. */
function stepOnMerge(t, name, { main, branch, subject = "feat: a change", title = subject }) {
  const repo = mkdtempSync(path.join(tmpdir(), "ci-jobs-"))
  t.after(() => rmSync(repo, { recursive: true, force: true }))
  const git = (...args) => execFileSync("git", args, { cwd: repo, env: GIT_ENV, stdio: "pipe" })
  const commit = (scripts, words) => {
    mkdirSync(path.join(repo, "scripts"), { recursive: true })
    for (const [file, text] of Object.entries(scripts)) {
      writeFileSync(path.join(repo, "scripts", file), text)
    }
    git("add", "-A")
    git("commit", "-q", "--allow-empty", "-m", words)
  }
  git("init", "-q", "-b", "main")
  commit(main, "chore: start")
  git("switch", "-q", "-c", "branch")
  commit(branch, subject)
  git("switch", "-q", "main")
  git("merge", "-q", "--no-ff", "-m", "Merge the branch", "branch")
  const temp = path.join(repo, ".git/runner")
  mkdirSync(temp)
  return runStep(name, repo, { ...GIT_ENV, RUNNER_TEMP: temp, TITLE: title })
}

test("the quick job reads each commit of the pull request, by its subject too (DEV-25)", (t) => {
  const rules = readFileSync(new URL("check-commits.mjs", import.meta.url), "utf8")
  const main = { "check-commits.mjs": rules }
  assert.deepEqual(stepOnMerge(t, "Commits", { main, branch: {} }), {
    status: 0,
    said: "check-commits: 1 commits read, nothing wrong\n",
  })
  const { status, said } = stepOnMerge(t, "Commits", { main, branch: {}, subject: "A wrong one" })
  assert.equal(status, 1)
  assert.match(said, /the subject must read/)
})

// A squash makes the title the subject of the one commit on main.
test("the quick job reads the pull request's title as a commit's subject (DEV-3)", (t) => {
  assert.match(jobs.get("quick"), /^ {10}TITLE: \$\{\{ github\.event\.pull_request\.title \}\}$/m)
  const rules = readFileSync(new URL("check-commits.mjs", import.meta.url), "utf8")
  const main = { "check-commits.mjs": rules }
  for (const title of ["Add the bag", "$(touch ran) `touch ran`"]) {
    const { status, said } = stepOnMerge(t, "Commits", { main, branch: {}, title })
    assert.equal(status, 1, title)
    assert.match(said, /the subject must read/, title)
    assert.match(said, /^::error::.*pull request's title/m, title)
  }
  const { status } = stepOnMerge(t, "Commits", { main, branch: {}, title: "feat: add the bag" })
  assert.equal(status, 0)
})

// git writes these on a commit of a branch, where they pass, and a squash would put one on main.
test("a title that reads as a merge or an autosquash is refused, and GitHub's own revert passes (DEV-3)", (t) => {
  const rules = readFileSync(new URL("check-commits.mjs", import.meta.url), "utf8")
  const main = { "check-commits.mjs": rules }
  for (const title of [
    "Merge branch 'main' into bag",
    "fixup! feat: add the bag",
    "squash! feat: add the bag",
    "amend! feat: add the bag",
  ]) {
    const { status, said } = stepOnMerge(t, "Commits", { main, branch: {}, title })
    assert.equal(status, 1, title)
    assert.match(said, /^::error::.*pull request's title/m, title)
  }
  const title = 'Revert "feat: add the bag"'
  assert.equal(stepOnMerge(t, "Commits", { main, branch: {}, title }).status, 0)
})

// So a pull request can't choose its own jobs or loosen its own check (DEV-11).
test("a step that judges the pull request runs main's copy of its script", (t) => {
  const JUDGES = {
    Scope: "ci-scope.mjs",
    Audit: "check-audit.mjs",
    Commits: "check-commits.mjs",
  }
  const says = (word) => `console.log(${JSON.stringify(word)})\n`
  for (const [name, file] of Object.entries(JUDGES)) {
    const branch = { [file]: says("the branch's") }
    const judged = stepOnMerge(t, name, { main: { [file]: says("main's") }, branch })
    assert.equal(judged.status, 0, name)
    assert.match(judged.said, /^(main's\n)+$/, name)
    // The pull request that brings the script: every slow job runs, and the others judge themselves.
    const first = stepOnMerge(t, name, { main: {}, branch })
    assert.equal(first.status, 0, name)
    assert.equal(first.said.includes("the branch's"), name !== "Scope", name)
  }
})

// A checkout that keeps its token leaves it in the runner's git settings, where any later step of
// the pull request's code could read it.
test("every checkout keeps no token", () => {
  const folder = new URL("../.github/workflows/", import.meta.url)
  for (const name of readdirSync(folder)) {
    const text = readFileSync(new URL(name, folder), "utf8")
    const checkouts = text.match(/uses: actions\/checkout@/g) ?? []
    const without = text.match(/^ {10}persist-credentials: false$/gm) ?? []
    assert.ok(checkouts.length > 0, name)
    assert.equal(without.length, checkouts.length, name)
  }
})
