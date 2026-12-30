import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"

const SCRIPT = path.join(import.meta.dirname, "docker-mirror.sh")
const MIRRORS = ["https://mirror.gcr.io"]

/**
 * Runs the script on those settings of Docker's, with stand-ins for the commands that need a server:
 * sudo runs what it is given, and `systemctl restart docker` (systemctl(1)) says nothing. This one writes
 * down the settings that Docker would start with, and `docker info` answers from them, each mirror with
 * the slash that Docker puts at its end (docs.docker.com/docker-hub/image-library/mirror).
 */
function run(t, settings, { mode = 0o644, restarts = true } = {}) {
  const folder = mkdtempSync(path.join(tmpdir(), "docker-mirror-"))
  t.after(() => rmSync(folder, { recursive: true, force: true }))
  const file = path.join(folder, "etc/docker/daemon.json")
  if (settings !== undefined) {
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, settings)
    chmodSync(file, mode)
  }
  const seen = path.join(folder, "restarted-with.json")
  const stand = (name, script) => {
    writeFileSync(path.join(folder, name), `#!/bin/sh\n${script}\n`)
    chmodSync(path.join(folder, name), 0o755)
  }
  stand("sudo", 'exec "$@"')
  const restart = restarts ? `cp "${file}" "${seen}"` : `echo '{}' > "${seen}"`
  stand("systemctl", `[ "$*" = "restart docker" ] && ${restart}`)
  stand(
    "docker",
    `[ "$1 $2 $3" = "info --format {{json .RegistryConfig.Mirrors}}" ] &&
    jq -c '[."registry-mirrors"[]? + "/"]' "${seen}"`
  )
  const env = { PATH: `${folder}:${process.env.PATH}`, DOCKER_SETTINGS: file, TMPDIR: folder }
  const { status, stdout, stderr } = spawnSync("sh", [SCRIPT], { env, encoding: "utf8" })
  const read = (path) => (existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : undefined)
  if (existsSync(file)) chmodSync(file, 0o644)
  return { status, said: stdout + stderr, settings: read(file), startedWith: read(seen) }
}

test("Docker starts again with the mirror, and keeps the settings it had (DEV-28)", (t) => {
  // As GitHub's Ubuntu image writes them.
  const settings = {
    "exec-opts": ["native.cgroupdriver=cgroupfs"],
    "cgroup-parent": "/actions_job",
  }
  const { status, said, startedWith } = run(t, JSON.stringify(settings))
  assert.equal(status, 0, said)
  assert.deepEqual(startedWith, { ...settings, "registry-mirrors": MIRRORS })
  assert.match(said, /https:\/\/mirror\.gcr\.io/, "the log says which mirror Docker has")
})

test("a Docker with no settings gets the mirror alone", (t) => {
  const { status, said, startedWith } = run(t, undefined)
  assert.equal(status, 0, said)
  assert.deepEqual(startedWith, { "registry-mirrors": MIRRORS })
})

// Root may still write such a file, so an empty one would take the place of what it held.
test("settings that can't be read stop the script, and stay as they were", (t) => {
  const settings = { "cgroup-parent": "/actions_job" }
  const { status, startedWith, ...left } = run(t, JSON.stringify(settings), { mode: 0o200 })
  assert.notEqual(status, 0)
  assert.equal(startedWith, undefined, "Docker isn't started again")
  assert.deepEqual(left.settings, settings)
})

// Docker asks Docker Hub in its place, without a word, and the job would look the same.
test("a Docker that starts without the mirror fails the job", (t) => {
  const { status, said } = run(t, undefined, { restarts: false })
  assert.notEqual(status, 0)
  assert.match(said, /Docker doesn't use the mirror/)
})
