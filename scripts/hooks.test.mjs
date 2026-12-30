import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import {
  accessSync,
  constants,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { GIT_ENV } from "./git-env.mjs"

const ROOT = fileURLToPath(new URL("..", import.meta.url))

// git runs a hook from .githooks only when the file may be executed (DEV-5).
test("git can run each hook", () => {
  for (const hook of ["commit-msg", "pre-commit", "pre-push"]) {
    accessSync(path.join(ROOT, ".githooks", hook), constants.X_OK)
  }
})

// A clone of the repo with the hooks, their script and package.json's own scripts, and no package.
test("installing the packages switches the hooks on", (t) => {
  const clone = mkdtempSync(path.join(tmpdir(), "hooks-"))
  t.after(() => rmSync(clone, { recursive: true, force: true }))
  const git = (...args) => spawnSync("git", args, { cwd: clone, env: GIT_ENV, encoding: "utf8" })
  for (const kept of [".githooks", "scripts"]) {
    cpSync(path.join(ROOT, kept), path.join(clone, kept), { recursive: true })
  }
  const { name, scripts, packageManager } = JSON.parse(
    readFileSync(path.join(ROOT, "package.json"), "utf8")
  )
  writeFileSync(path.join(clone, "package.json"), JSON.stringify({ name, scripts, packageManager }))
  git("init", "-q", "-b", "main")
  const commit = (subject) => git("commit", "--allow-empty", "-m", subject).status

  assert.equal(commit("Before the hooks"), 0)
  // As an earlier install left it.
  git("config", "core.hooksPath", ".githooks")
  execFileSync("pnpm", ["install", "--offline"], { cwd: clone, env: GIT_ENV, stdio: "pipe" })
  assert.equal(commit("After the hooks"), 1)
  assert.equal(commit("chore: after the hooks"), 0)

  // A pull request's branch may hold a hook of its own, and git runs post-checkout at the checkout.
  git("switch", "-q", "-c", "stranger")
  writeFileSync(path.join(clone, ".githooks/post-checkout"), "#!/bin/sh\ntouch ran\n", {
    mode: 0o755,
  })
  git("add", ".githooks")
  assert.equal(commit("feat: a hook of a stranger's"), 0)
  git("switch", "-q", "main")
  assert.equal(git("switch", "stranger").status, 0)
  assert.equal(existsSync(path.join(clone, "ran")), false, "checking a branch out ran its hook")

  // Another worktree's branch may be older than the hooks' script. It commits as before.
  git("rm", "-q", "-r", "-f", "scripts")
  rmSync(path.join(clone, "scripts"), { recursive: true, force: true })
  assert.equal(commit("A branch from before the hooks"), 0)
})

/** A repository of its own with the hooks and their scripts, and the installer to run in it. */
function repository(t, settings = {}) {
  const repo = realpathSync(mkdtempSync(path.join(tmpdir(), "hooks-install-")))
  t.after(() => rmSync(repo, { recursive: true, force: true }))
  for (const kept of [".githooks", "scripts"]) {
    cpSync(path.join(ROOT, kept), path.join(repo, kept), { recursive: true })
  }
  const env = { ...GIT_ENV, ...settings }
  const git = (...args) => spawnSync("git", args, { cwd: repo, env, encoding: "utf8" })
  git("init", "-q", "-b", "main")
  const install = () => {
    const ran = spawnSync("sh", ["scripts/install-hooks.sh"], { cwd: repo, env, encoding: "utf8" })
    return { status: ran.status, said: ran.stdout + ran.stderr }
  }
  const commit = (subject) => git("commit", "-q", "--allow-empty", "-m", subject)
  return { repo, hooks: path.join(repo, ".git/hooks"), git, install, commit }
}

test("a hook that someone wrote themselves is kept under another name, and the install says so", (t) => {
  const { repo, hooks, git, install, commit } = repository(t)
  const theirs = "#!/bin/sh\necho theirs\n"
  const mine = path.join(hooks, "pre-commit")
  writeFileSync(mine, theirs, { mode: 0o755 })
  const first = install()
  assert.equal(first.status, 0, first.said)
  assert.equal(readFileSync(`${mine}.kept`, "utf8"), theirs)
  assert.match(first.said, /pre-commit\.kept/)
  assert.equal(commit("A wrong subject").status, 1)

  // A second one doesn't take the first one's place.
  writeFileSync(mine, "#!/bin/sh\necho another\n")
  assert.match(install().said, /pre-commit\.kept\.2/)
  assert.equal(readFileSync(`${mine}.kept`, "utf8"), theirs)

  // An older hook of the repo's own is in its history, so nothing is lost and nothing said.
  git("add", "-A")
  assert.equal(commit("chore: the hooks").status, 0)
  assert.deepEqual(install(), { status: 0, said: "" })
  writeFileSync(path.join(repo, ".githooks/pre-commit"), "#!/bin/sh\nexit 0\n")
  assert.deepEqual(install(), { status: 0, said: "" })
  assert.equal(readFileSync(mine, "utf8"), "#!/bin/sh\nexit 0\n")
})

test("a hook that is a link to someone's own file leaves that file as it was", (t) => {
  const { repo, hooks, install } = repository(t)
  const theirs = path.join(repo, "theirs.sh")
  writeFileSync(theirs, "#!/bin/sh\necho theirs\n")
  symlinkSync(theirs, path.join(hooks, "pre-push"))
  assert.equal(install().status, 0)
  assert.equal(readFileSync(theirs, "utf8"), "#!/bin/sh\necho theirs\n")

  // A link to the repo's own hook would run a branch's: a copy takes its place.
  const linked = path.join(hooks, "pre-commit")
  rmSync(linked)
  symlinkSync(path.join(repo, ".githooks/pre-commit"), linked)
  assert.deepEqual(install(), { status: 0, said: "" })
  assert.ok(!lstatSync(linked).isSymbolicLink())
})

// Its words are in git, as those of a tool that the repo holds may be, but it is no hook of the repo's.
test("a hook of someone's own is kept too when git holds the same words elsewhere", (t) => {
  const { repo, hooks, git, install, commit } = repository(t)
  const theirs = "#!/bin/sh\necho theirs\n"
  writeFileSync(path.join(repo, "tool.sh"), theirs)
  git("add", "-A")
  assert.equal(commit("chore: a tool").status, 0)
  writeFileSync(path.join(hooks, "pre-push"), theirs)
  assert.match(install().said, /pre-push\.kept/)
  assert.equal(readFileSync(path.join(hooks, "pre-push.kept"), "utf8"), theirs)
})

test("a hooks folder that is a link is kept as it was, and git gets a folder of its own", (t) => {
  const { repo, hooks, install, commit } = repository(t)
  const shared = path.join(repo, "shared")
  mkdirSync(shared)
  for (const target of [path.join(repo, ".githooks"), shared]) {
    rmSync(hooks, { recursive: true, force: true })
    symlinkSync(target, hooks)
    const before = readdirSync(target)
    const { status, said } = install()
    assert.equal(status, 0, said)
    assert.match(said, /hooks\.kept/)
    assert.deepEqual(readdirSync(target), before)
    assert.ok(!lstatSync(hooks).isSymbolicLink())
    assert.equal(commit("A wrong subject").status, 1)
  }
})

test("each odd core.hooksPath is put right: a relative one, two at once, and an empty one", (t) => {
  const SETTINGS = {
    // Right in the main checkout alone: another worktree has no folder .git.
    relative: (git) => git("config", "core.hooksPath", ".git/hooks"),
    "from two installs": (git) => {
      git("config", "--add", "core.hooksPath", ".githooks")
      git("config", "--add", "core.hooksPath", ".githooks")
    },
    "two others": (git) => {
      git("config", "--add", "core.hooksPath", "one")
      git("config", "--add", "core.hooksPath", "two")
    },
    empty: (git) => git("config", "core.hooksPath", ""),
  }
  for (const [what, set] of Object.entries(SETTINGS)) {
    const { repo, git, install, commit } = repository(t)
    set(git)
    const { status, said } = install()
    assert.equal(status, 0, `${what}: ${said}`)
    assert.equal(commit("A wrong subject").status, 1, what)
    git("add", "-A")
    assert.equal(commit("chore: start").status, 0, what)
    git("worktree", "add", "-q", "other")
    const other = git("-C", path.join(repo, "other"), "commit", "--allow-empty", "-m", "Wrong too")
    assert.equal(other.status, 1, `${what}, in another worktree`)
    assert.deepEqual(install(), { status: 0, said: "" }, what)
  }
})

test("the hooks run where git reads them from another folder, and never from .githooks itself", (t) => {
  const home = mkdtempSync(path.join(tmpdir(), "hooks-global-"))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const config = path.join(home, "gitconfig")
  writeFileSync(config, `[core]\n\thooksPath = ${home}\n`)
  const { hooks, git, install, commit } = repository(t, { GIT_CONFIG_GLOBAL: config })
  const { status, said } = install()
  assert.equal(status, 0, said)
  assert.ok(said.includes(home), said)
  assert.equal(commit("A wrong subject").status, 1)
  assert.equal(git("config", "--get", "core.hooksPath").stdout.trim(), hooks)
  assert.deepEqual(install(), { status: 0, said: "" })
  // Another worktree has the same hooks.
  assert.equal(commit("chore: start").status, 0)
  const other = path.join(home, "other")
  assert.equal(git("worktree", "add", "-q", other).status, 0)
  cpSync(path.join(ROOT, "scripts"), path.join(other, "scripts"), { recursive: true })
  assert.equal(git("-C", other, "commit", "--allow-empty", "-m", "A wrong subject").status, 1)
})

test("the install fails when git still reads its hooks from somewhere else", (t) => {
  const { repo, install } = repository(t, {
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: "core.hooksPath",
    GIT_CONFIG_VALUE_0: "/dev/null",
  })
  const { status, said } = install()
  assert.equal(status, 1, repo)
  assert.match(said, /\/dev\/null/)
})

// An app that no terminal started, as GitHub Desktop from the Dock, has the system's own PATH. On the
// store owner's Mac node comes from fnm, which only a terminal puts on it.
test("a commit from an app finds fnm's node, and says in plain words when there is none", (t) => {
  const home = mkdtempSync(path.join(tmpdir(), "hooks-app-"))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const repo = path.join(home, "repo")
  const bin = path.join(home, "bin")
  for (const folder of [bin, path.join(repo, "scripts")]) mkdirSync(folder, { recursive: true })
  cpSync(path.join(ROOT, "scripts/check-commits.mjs"), path.join(repo, "scripts/check-commits.mjs"))
  const real = execFileSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).trim()
  writeFileSync(path.join(bin, "git"), `#!/bin/sh\nexec "${real}" "$@"\n`, { mode: 0o755 })
  const env = { ...GIT_ENV, PATH: bin, HOME: home }
  const git = (...args) => spawnSync(real, args, { cwd: repo, env, encoding: "utf8" })
  git("init", "-q", "-b", "main")
  const commit = (subject) => git("commit", "-q", "--allow-empty", "-m", subject)

  for (const hook of ["commit-msg", "pre-commit"]) {
    const installed = path.join(repo, ".git/hooks", hook)
    cpSync(path.join(ROOT, ".githooks", hook), installed)
    const { status, stderr } = commit("feat: a change")
    assert.equal(status, 1, hook)
    assert.match(stderr, new RegExp(`^${hook}: .*Node\\.js`, "m"))
    rmSync(installed)
  }

  const fnm = path.join(home, ".local/share/fnm/aliases/default/bin")
  mkdirSync(fnm, { recursive: true })
  symlinkSync(process.execPath, path.join(fnm, "node"))
  for (const hook of ["commit-msg", "pre-commit"]) {
    cpSync(path.join(ROOT, ".githooks", hook), path.join(repo, ".git/hooks", hook))
  }
  const taken = commit("feat: a change")
  assert.equal(taken.status, 0, taken.stderr)
  assert.match(commit("A wrong subject").stderr, /the subject must read/)
})
