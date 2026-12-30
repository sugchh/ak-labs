import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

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
