import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { POSTGRES } from "../tests/stack/settings.mjs"

const ROOT = fileURLToPath(new URL("..", import.meta.url))

/** pnpm's settings in this repo, as pnpm itself reads them, whichever file sets them. */
const settings = JSON.parse(
  execFileSync("pnpm", ["config", "list", "--json"], { cwd: ROOT, encoding: "utf8" })
)

const WEEK = 7 * 24 * 60
test("pnpm takes a version only once it is 7 days old, and holds the lockfile to it too (DEV-16)", () => {
  assert.equal(settings.minimumReleaseAge, WEEK)
  assert.notEqual(settings.minimumReleaseAgeStrict, false)
  assert.notEqual(settings.trustLockfile, true)
  // What needn't wait is one version of one package, such as a security fix, and never a pattern.
  for (const each of settings.minimumReleaseAgeExclude ?? []) {
    assert.match(each, /^(@[\w.-]+\/)?[\w.-]+@\d+\.\d+\.\d+$/)
  }
})

// pnpm stops an install at a script that this list doesn't name. A package that needs its script
// joins the list and this test, with the reason beside it in pnpm-workspace.yaml.
test("no package's install script runs, for none is on the allowed list (DEV-16)", () => {
  const allowed = Object.entries(settings.allowBuilds ?? {}).filter(([, runs]) => runs !== false)
  assert.deepEqual(allowed, [])
  assert.notEqual(settings.strictDepBuilds, false)
  assert.notEqual(settings.dangerouslyAllowAllBuilds, true)
  assert.equal(settings.permissions, undefined)
})

test("no script of package.json installs past pnpm-workspace.yaml and its rules", () => {
  const { scripts } = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"))
  assert.doesNotMatch(Object.values(scripts).join("\n"), /ignore-workspace|allow-build|trust-lock/)
})

// Read as text: each group starts on a line with six spaces and its name.
const dependabot = readFileSync(path.join(ROOT, ".github/dependabot.yml"), "utf8")
const [npm, actions, images] = dependabot.split(/^ {2}- package-ecosystem: /m).slice(1)

test("Dependabot proposes npm updates weekly, and leaves major versions to the store owner (DEV-17)", () => {
  assert.match(npm, /^npm\n/)
  assert.match(npm, /^ {6}interval: weekly$/m)
  assert.match(npm, /^ {6}default-days: 7$/m)
  assert.match(npm, /^ {6}others:\n {8}patterns: \["\*"\]$/m)
  assert.match(npm, /- dependency-name: "\*"\n {8}update-types: \["version-update:semver-major"\]/)
})

test("Dependabot checks the workflows' actions monthly (DEV-17)", () => {
  assert.match(actions, /^github-actions\n/)
  assert.match(actions, /^ {6}interval: monthly$/m)
  assert.match(actions, /^ {4}groups:\n {6}actions:\n {8}patterns: \["\*"\]$/m)
})

// Dependabot puts a package in the first group that names it. Payload refuses to start on a mix of
// its versions.
test("Payload's packages move together: one group names them all, and they are at one version (DEV-17)", () => {
  const [first, patterns] = npm.match(/^ {4}groups:\n {6}(\w+):\n {8}patterns: \[(.+)\]$/m).slice(1)
  assert.equal(first, "payload")
  const names = patterns.split(", ").map((pattern) => JSON.parse(pattern))
  const inGroup = (name) =>
    names.some((each) => (each.endsWith("*") ? name.startsWith(each.slice(0, -1)) : name === each))

  const { dependencies } = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"))
  const payloads = Object.keys(dependencies).filter((name) => /payload/.test(name))
  assert.ok(payloads.length > 1)
  for (const name of payloads) assert.ok(inGroup(name), `${name} is in no group of Payload's`)
  assert.equal(new Set(payloads.map((name) => dependencies[name])).size, 1)
})

// A publisher can move a tag to another image, and a digest names one for ever (DEV-28).
const compose = readFileSync(path.join(ROOT, "docker-compose.yml"), "utf8")
test("every image is pinned by its digest, and the tests' Postgres is the development one's (DEV-28)", () => {
  const named = [...compose.matchAll(/^ {4}image: (.+)$/gm)].map(([, image]) => image)
  assert.equal(named.length, 2)
  // Postgres stays at version 16, as in the old store (docs/spec/README.md).
  for (const image of named) assert.match(image, /^postgres:16\.\d+-alpine@sha256:[0-9a-f]{64}$/)
  assert.equal(new Set(named).size, 1)
})

test("Dependabot proposes a new image weekly, never of another major version (DEV-28)", () => {
  assert.match(images, /^docker-compose\n/)
  assert.match(images, /^ {6}interval: weekly$/m)
  assert.match(images, /^ {6}default-days: 7$/m)
  assert.match(
    images,
    /- dependency-name: "\*"\n {8}update-types: \["version-update:semver-major"\]/
  )
  assert.match(images, /^ {4}groups:\n {6}images:\n {8}patterns: \["\*"\]$/m)
})

// So `docker compose up` starts your own database alone, and a test's can't outlive its container.
test("the tests' Postgres starts only when it is asked for, and keeps nothing (DEV-13)", () => {
  const service = compose
    .split(/^ {2}(?=[\w-]+:$)/m)
    .find((part) => part.startsWith("test-postgres:"))
  assert.match(service, /^ {4}profiles: \[test\]$/m)
  assert.match(service, /^ {4}tmpfs: \/var\/lib\/postgresql\/data$/m)
  assert.doesNotMatch(service, /^ {4}volumes:/m)
  const { port } = new URL(POSTGRES)
  assert.match(service, new RegExp(`"127\\.0\\.0\\.1:${port}:5432"`))
})

// While a new container sets itself up, its Postgres answers on its own socket and to nobody else. A
// check that asks there says "ready" too soon, and GitHub starts a new container on every run.
test("the tests' Postgres is ready only once it answers as the tests ask it", () => {
  const service = compose
    .split(/^ {2}(?=[\w-]+:$)/m)
    .find((part) => part.startsWith("test-postgres:"))
  assert.match(service, /^ {6}test: \["CMD-SHELL", "pg_isready -h 127\.0\.0\.1 /m)
})
