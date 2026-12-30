// Holds GitHub's settings for this repo to what the spec asks (DEV-1, DEV-3, DEV-6 and DEV-24), which
// no file of the repo can do. Run it from the repo, signed in to gh as its owner:
//
//   node scripts/github-settings.mjs            says what GitHub holds, and fails on what is wrong
//   node scripts/github-settings.mjs --apply    writes every setting
import { spawnSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { isDeepStrictEqual } from "node:util"

const ruleset = JSON.parse(
  readFileSync(new URL("../.github/rulesets/main.json", import.meta.url), "utf8")
)
const FORKS = "actions/permissions/fork-pr-contributor-approval"
// A squash takes the pull request's title, which the check reads, and lists its commits below.
const SQUASH = {
  squash_merge_commit_title: "PR_TITLE",
  squash_merge_commit_message: "COMMIT_MESSAGES",
}
const SCANNING = {
  secret_scanning: { status: "enabled" },
  secret_scanning_push_protection: { status: "enabled" },
}

/** GitHub's answer, null when it is empty, or undefined when GitHub has nothing there. */
function api(path, method, body) {
  const at = ["repos/{owner}/{repo}", path].filter(Boolean).join("/")
  const args = method ? ["--method", method, ...(body ? ["--input", "-"] : [])] : []
  const ran = spawnSync("gh", ["api", ...args, at], {
    encoding: "utf8",
    input: body && JSON.stringify(body),
  })
  if (ran.status === 0) return ran.stdout.trim() ? JSON.parse(ran.stdout) : null
  if (!method && /HTTP 404/.test(ran.stderr)) return undefined
  throw new Error(`gh api ${at}: ${ran.stderr || ran.error?.message}`)
}

/** Whether GitHub's answer holds what was asked for. It adds fields of its own, and lists rules in
 * an order of its own. */
function holds(live, wanted) {
  if (Array.isArray(wanted)) {
    if (!Array.isArray(live) || live.length !== wanted.length) return false
    return wanted.every((item) => live.some((each) => holds(each, item)))
  }
  if (wanted === null || typeof wanted !== "object") return isDeepStrictEqual(live, wanted)
  return Object.entries(wanted).every(([key, value]) => holds(live?.[key], value))
}

const liveRuleset = () => api("rulesets").find(({ name }) => name === ruleset.name)

const SETTINGS = [
  {
    says: "DEV-1: main takes a pull request with a green check alone, squashed, from everyone",
    isRight() {
      const live = liveRuleset()
      return live !== undefined && holds(api(`rulesets/${live.id}`), ruleset)
    },
    apply() {
      const live = liveRuleset()
      if (live) api(`rulesets/${live.id}`, "PUT", ruleset)
      else api("rulesets", "POST", ruleset)
    },
  },
  {
    says: "DEV-3: a squash is named after its pull request",
    isRight: () => holds(api(""), SQUASH),
    apply: () => api("", "PATCH", SQUASH),
  },
  {
    says: "DEV-6: GitHub looks for keys, and refuses a push that holds one",
    isRight: () => holds(api("").security_and_analysis, SCANNING),
    apply: () => api("", "PATCH", { security_and_analysis: SCANNING }),
  },
  {
    says: "DEV-6: Dependabot tells of each advisory",
    isRight: () => api("vulnerability-alerts") !== undefined,
    apply: () => api("vulnerability-alerts", "PUT"),
  },
  {
    says: "DEV-6: Dependabot proposes each security update",
    isRight: () => holds(api("automated-security-fixes"), { enabled: true, paused: false }),
    apply: () => api("automated-security-fixes", "PUT"),
  },
  {
    says: "DEV-24: an outsider's pull request runs no workflow until the store owner approves it",
    isRight: () => holds(api(FORKS), { approval_policy: "all_external_contributors" }),
    apply: () => api(FORKS, "PUT", { approval_policy: "all_external_contributors" }),
  },
]

if (process.argv.includes("--apply")) for (const setting of SETTINGS) setting.apply()
for (const { says, isRight } of SETTINGS) {
  const right = isRight()
  console.log(`${right ? "right" : "WRONG"}  ${says}`)
  if (!right) process.exitCode = 1
}
