// Stops the check while pnpm audit finds an advisory of high or critical severity that no entry in
// audit-exceptions.json covers (DEV-12). It reads the lockfile alone, so it runs before any package
// is installed. Run it with: node scripts/check-audit.mjs
import { spawnSync } from "node:child_process"
import { readFileSync, realpathSync } from "node:fs"
import { fileURLToPath } from "node:url"

const STOPS = new Set(["high", "critical"])

const isDay = (text) =>
  /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(`${text}T00:00:00Z`))

/** Whether an exception says all that it must: the advisory, the reason, the owner and its last day. */
const isWhole = ({ advisory, reason, owner, ends }) =>
  Boolean(advisory && reason && owner) && isDay(ends)

/** One line for each advisory or exception that stops the check, or for an audit that couldn't run. */
export function judge(report, exceptions, today) {
  if (!report.advisories) {
    return [`pnpm audit couldn't run: ${report.error?.message ?? "it gave no report"}`]
  }
  const lines = exceptions
    .filter((each) => !isWhole(each))
    .map((each) => `The exception for ${each.advisory} needs a reason, an owner and a last day`)
  for (const found of Object.values(report.advisories)) {
    if (!STOPS.has(found.severity)) continue
    const id = found.github_advisory_id
    const exception = exceptions.filter(isWhole).find((each) => each.advisory === id)
    if (exception && today <= exception.ends) continue
    const why = exception ? `its exception ended on ${exception.ends}` : found.title
    lines.push(`${id} (${found.severity}, ${found.module_name}): ${why}`)
  }
  return lines
}

if (realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // pnpm-workspace.yaml can ignore an advisory, or a whole level, and pnpm then leaves it out of its
  // report. The last flags have it read no such setting.
  const flags = ["--json", "--audit-level", "low", "--ignore-workspace"]
  const audit = spawnSync("pnpm", ["audit", ...flags], { encoding: "utf8", maxBuffer: 1 << 28 })
  const report = JSON.parse(audit.stdout || "{}")
  const exceptions = JSON.parse(readFileSync("audit-exceptions.json", "utf8"))
  const lines = judge(report, exceptions, new Date().toISOString().slice(0, 10))
  for (const line of lines) console.error(line)
  const total = Object.keys(report.advisories ?? {}).length
  console.log(`check-audit: ${total} advisories, ${lines.length} stop the check`)
  if (lines.length > 0) process.exitCode = 1
}
