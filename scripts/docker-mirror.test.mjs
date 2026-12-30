import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"

const SCRIPT = path.join(import.meta.dirname, "docker-mirror.sh")
const MIRRORS = ["https://mirror.gcr.io"]

/**
 * Runs the script on those settings of Docker's, with stand-ins for the two commands that need a
 * server: sudo runs what it is given, and `systemctl restart docker` (systemctl(1)) says nothing. This
 * one writes down the settings that Docker would start with.
 */
function run(t, settings) {
  const folder = mkdtempSync(path.join(tmpdir(), "docker-mirror-"))
  t.after(() => rmSync(folder, { recursive: true, force: true }))
  const file = path.join(folder, "etc/docker/daemon.json")
  if (settings !== undefined) {
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, settings)
  }
  const seen = path.join(folder, "restarted-with.json")
  const stand = (name, script) => {
    writeFileSync(path.join(folder, name), `#!/bin/sh\n${script}\n`)
    chmodSync(path.join(folder, name), 0o755)
  }
  stand("sudo", 'exec "$@"')
  stand("systemctl", `[ "$*" = "restart docker" ] && cp "${file}" "${seen}"`)
  const env = { PATH: `${folder}:${process.env.PATH}`, DOCKER_SETTINGS: file, TMPDIR: folder }
  const { status, stderr } = spawnSync("sh", [SCRIPT], { env, encoding: "utf8" })
  assert.equal(status, 0, stderr)
  return JSON.parse(readFileSync(seen, "utf8"))
}

test("Docker starts again with the mirror, and keeps the settings it had (DEV-28)", (t) => {
  // As GitHub's Ubuntu image writes them.
  const settings = {
    "exec-opts": ["native.cgroupdriver=cgroupfs"],
    "cgroup-parent": "/actions_job",
  }
  assert.deepEqual(run(t, JSON.stringify(settings)), { ...settings, "registry-mirrors": MIRRORS })
})

test("a Docker with no settings gets the mirror alone", (t) => {
  assert.deepEqual(run(t, undefined), { "registry-mirrors": MIRRORS })
})
