import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import {
  accessSync,
  constants,
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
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
