import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import {
  accessSync,
  constants,
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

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
  const env = {
    ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_"))),
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_CONFIG_NOSYSTEM: "1",
  }
  const git = (...args) =>
    spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...args], {
      cwd: clone,
      env,
      encoding: "utf8",
    })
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
  execFileSync("pnpm", ["install", "--offline"], { cwd: clone, env, stdio: "pipe" })
  assert.equal(commit("After the hooks"), 1)
  assert.equal(commit("chore: after the hooks"), 0)
})
