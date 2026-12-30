import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { judge } from "./check-audit.mjs"

const ROOT = fileURLToPath(new URL("..", import.meta.url))

// As `pnpm audit --json` of pnpm 12.31 writes it. No registry is asked here, so nothing holds it to
// the real answer but the check itself, which fails on a report of another form.
const report = (severity) => ({
  advisories: {
    1139529: {
      module_name: "picomatch",
      severity,
      title: "A glob blocks Node",
      github_advisory_id: "GHSA-fc5q-39xc-vjpf",
      findings: [{ version: "2.3.0", paths: [".>vitest>picomatch"] }],
    },
  },
})
const exception = {
  advisory: "GHSA-fc5q-39xc-vjpf",
  reason: "No fix yet",
  owner: "sugchh",
  ends: "2026-12-31",
}

test("a moderate advisory doesn't stop the check", () => {
  assert.deepEqual(judge(report("moderate"), [], "2026-11-27"), [])
})

test("a high advisory stops the check, with its id and package", () => {
  assert.deepEqual(judge(report("high"), [], "2026-11-27"), [
    "GHSA-fc5q-39xc-vjpf (high, picomatch): A glob blocks Node",
  ])
})

test("an exception lets a critical advisory through until the day it ends", () => {
  assert.deepEqual(judge(report("critical"), [exception], "2026-12-31"), [])
  assert.equal(judge(report("critical"), [exception], "2027-01-01").length, 1)
})

test("an audit that couldn't run never passes", () => {
  const error = { code: "ERR_PNPM_AUDIT_BAD_RESPONSE", message: "request failed" }
  assert.equal(judge({ error }, [], "2026-11-27").length, 1)
  assert.equal(judge({}, [], "2026-11-27").length, 1)
})

test("an exception that leaves out its reason, its owner or a real day stops the check", () => {
  for (const missing of ["advisory", "reason", "owner", "ends"]) {
    const { [missing]: _, ...rest } = exception
    assert.equal(judge(report("moderate"), [rest], "2026-11-27").length, 1, missing)
  }
  // Text sorts after every day, so an exception until "soon" would never end.
  for (const ends of ["soon", "2099", "31-12-2026", "2026-13-45"]) {
    const lines = judge(report("critical"), [{ ...exception, ends }], "2026-11-27")
    assert.equal(lines.length, 2, ends)
  }
})

/** The script on a project of its own, with a pnpm that answers with the report. */
function audit(t, answer, exceptions = []) {
  const folder = mkdtempSync(path.join(tmpdir(), "check-audit-"))
  t.after(() => rmSync(folder, { recursive: true, force: true }))
  copyFileSync(path.join(ROOT, "scripts/check-audit.mjs"), path.join(folder, "check-audit.mjs"))
  writeFileSync(path.join(folder, "audit-exceptions.json"), JSON.stringify(exceptions))
  writeFileSync(path.join(folder, "answer"), answer)
  const pnpm = `#!/bin/sh\necho "$*" >"${folder}/asked"\ncat "${folder}/answer"\nexit 1\n`
  writeFileSync(path.join(folder, "pnpm"), pnpm, { mode: 0o755 })
  const ran = spawnSync(process.execPath, ["check-audit.mjs"], {
    cwd: folder,
    env: { ...process.env, PATH: `${folder}:${process.env.PATH}` },
    encoding: "utf8",
  })
  return { ...ran, asked: readFileSync(path.join(folder, "asked"), "utf8").trim() }
}

test("the script fails on a high advisory, passes under an exception, and fails on no answer", (t) => {
  const high = JSON.stringify(report("high"))
  const stopped = audit(t, high)
  assert.equal(stopped.status, 1)
  assert.match(stopped.stderr, /GHSA-fc5q-39xc-vjpf/)
  assert.equal(audit(t, high, [{ ...exception, ends: "2999-12-31" }]).status, 0)
  assert.notEqual(audit(t, "").status, 0)
})

// Tried with pnpm 12.31: an advisory on the ignore list of pnpm-workspace.yaml, or under its audit
// level, is left out of the report, with no reason and no end. These two flags bring it back.
test("it asks pnpm for every advisory, whatever pnpm-workspace.yaml leaves out", (t) => {
  const { asked } = audit(t, JSON.stringify(report("moderate")))
  assert.equal(asked, "audit --json --audit-level low --ignore-workspace")
})

test("every exception in audit-exceptions.json is whole", () => {
  const exceptions = JSON.parse(readFileSync(path.join(ROOT, "audit-exceptions.json"), "utf8"))
  assert.deepEqual(judge({ advisories: {} }, exceptions, "2026-01-01"), [])
})
