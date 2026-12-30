// Reads commits for what must not reach GitHub: a subject of another form (DEV-3), an environment
// file or a key (DEV-4 and DEV-25). The hooks run it on a commit as it is made, and the check on
// GitHub runs it again on every commit of a pull request, since --no-verify skips a hook.
//
//   node scripts/check-commits.mjs --message <file>    .githooks/commit-msg
//   node scripts/check-commits.mjs --staged            .githooks/pre-commit
//   node scripts/check-commits.mjs <base> <head>       the check: each commit of <head> not in <base>
//
// It says the file and the line's number, and never the line. The check runs main's copy of this
// file alone, so it imports nothing from the repo.
import { execFileSync } from "node:child_process"
import { readFileSync, realpathSync } from "node:fs"
import { fileURLToPath } from "node:url"

const TYPES = ["feat", "fix", "refactor", "test", "docs", "chore"]
const OWN_SUBJECT = new RegExp(`^(${TYPES.join("|")}): \\S`)
// git writes these itself: a merge, a revert, and the marks of an autosquash.
const GITS_SUBJECT = /^(Merge |Revert "|fixup! |squash! |amend! )/

/** What is wrong with a commit's subject, or null. */
function wrongSubject(subject) {
  if (OWN_SUBJECT.test(subject) || GITS_SUBJECT.test(subject)) return null
  return `the subject must read "<type>: <short description>", with one of ${TYPES.join(", ")} (DEV-3)`
}

/** The subject of a message as git hands it to the hook: its first line that isn't empty or a comment. */
const subjectOf = (message) =>
  message.split("\n").find((line) => line.trim() !== "" && !line.startsWith("#")) ?? ""

/** What is wrong with the rest of a commit's message, or null: GitHub shows it as it shows a file. */
const wrongMessage = (message) =>
  message.split("\n").some(holdsKey) ? "the message holds what looks like a key (DEV-25)" : null

// A key that its service gives a shape of its own.
const KEY = new RegExp(
  [
    "-----BEGIN [A-Z ]*PRIVATE KEY-----",
    "A[KS]IA[0-9A-Z]{16}", // Amazon
    "rzp_(live|test)_[A-Za-z0-9]{6,}", // Razorpay
    "([prs]k_(live|test)|whsec)_[A-Za-z0-9+/=]{10,}", // Stripe
    "AIza[A-Za-z0-9_-]{35}|GOCSPX-[A-Za-z0-9_-]{20,}", // Google
    "gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{20,}", // GitHub
    "sntry[su]_[A-Za-z0-9+/=_]{20,}", // Sentry
    "cf(k|ut|at|oat)_[A-Za-z0-9_-]{40,}|0x4[A-Za-z0-9_-]{28,}", // Cloudflare, and its Turnstile
  ].join("|")
)

// A key without such a shape: a long value, in quotes or on its own, set to a name that says secret.
const SET_SECRET =
  /(?:secret|token|passw(?:or)?d|credential|api_?key|private_?key|access_?key|_KEY)\w*["'`]?\s*(?:=|:)\s*(?:(["'`])([\w+/=.~-]{16,})\1|([\w+/=.~-]{16,})(?=[\s,;]|$))/i

/** Whether a value reads as random: its runs of one kind, as in "Set" or "2026", are short. A
 * setting's name, as in values.S3_ACCESS_KEY_ID, has short runs too, and is none. */
function isRandom(value) {
  return value.split(".").some((part) => {
    if (part.length < 16 || /^[A-Z\d]+(_[A-Z\d]+)+$/.test(part)) return false
    const runs = part.match(/[A-Z]?[a-z]+|[A-Z]+|\d+/g) ?? []
    const mixed = [/\d/, /[a-z]/, /[A-Z]/].filter((kind) => kind.test(part)).length > 1
    return mixed && runs.join("").length / runs.length < 3.5
  })
}

/** Whether a line holds what looks like a key. What NEXT_PUBLIC_ names, every page shows. */
function holdsKey(line) {
  if (KEY.test(line)) return true
  const set = line.match(SET_SECRET)
  return set !== null && !line.includes("NEXT_PUBLIC_") && isRandom(set[2] ?? set[3])
}

const ENVIRONMENT_FILE = /(^|\/)\.env(\.[^/]*)?$/
const ENVIRONMENT_EXAMPLE = /(^|\/)\.env\.example$/
// Tests and the fakes hold stand-ins shaped like keys.
const HOLDS_STAND_INS =
  /(^|\/)(__tests__|integration-tests)\/|\.(test|spec)\.[^/]*$|^tests\/fakes\//

// What a diff is read with: no rename, so a moved file's lines count where they land, and no
// setting or attribute of the repo that hides a file's lines.
const PLAIN = ["--no-renames", "--no-color", "--no-ext-diff", "--no-textconv", "--text"]
const git = (...args) =>
  execFileSync("git", ["-c", "core.quotePath=false", ...args], {
    encoding: "utf8",
    maxBuffer: 1 << 30,
  })

/** Every line a diff adds, with its file and its number there. A hunk's own counts say where it
 * ends, so an added line that reads like a header is a line. */
function* addedLines(diff) {
  const lines = diff.split("\n")
  let file = ""
  for (let i = 0; i < lines.length; i += 1) {
    const named = lines[i].match(/^\+\+\+ (?:b\/(.*?)|"b\/(.*)")\t?$/)
    if (named) file = named[1] ?? named[2]
    const hunk = lines[i].match(/^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/)
    if (!hunk) continue
    let [removed, number, added] = [hunk[1] ?? 1, hunk[2], hunk[3] ?? 1].map(Number)
    while (removed > 0 || added > 0) {
      i += 1
      if (lines[i][0] === "-") removed -= 1
      if (lines[i][0] !== "+") continue
      yield { file, number, text: lines[i].slice(1) }
      number += 1
      added -= 1
    }
  }
}

/** What a change puts at risk: an environment file it holds, and each added line that holds a key. */
function wrongFiles(names, diff) {
  const wrong = names
    .split("\0")
    .filter((name) => ENVIRONMENT_FILE.test(name) && !ENVIRONMENT_EXAMPLE.test(name))
    .map(
      (name) => `${name} is an environment file; its values stay in files that git ignores (DEV-4)`
    )
  for (const { file, number, text } of addedLines(diff)) {
    if (HOLDS_STAND_INS.test(file) || !holdsKey(text)) continue
    wrong.push(
      `${file}:${number} holds what looks like a key; move its value into a file that git ignores (DEV-4)`
    )
  }
  return wrong
}

function readStaged() {
  const change = ["diff", "--cached", "--diff-filter=ACMR", ...PLAIN]
  const diff = git(...change, "-U0", "--src-prefix=a/", "--dst-prefix=b/")
  // The store's code handles passwords and tokens by name on most commits, so such a line is
  // pointed at for a look, and refuses nothing.
  const named = [...addedLines(diff)].filter(({ text }) =>
    /password|secret|api_key|token/i.test(text)
  )
  if (named.length > 0) {
    const places = named.slice(0, 10).map(({ file, number }) => `  ${file}:${number}`)
    const what =
      "added line(s) name a password, secret, api_key or token; check that none holds one"
    console.error([`pre-commit: ${named.length} ${what}:`, ...places].join("\n"))
  }
  return wrongFiles(git(...change, "--name-only", "-z"), diff).map((line) => `pre-commit: ${line}`)
}

function readMessage(file) {
  const message = readFileSync(file, "utf8")
  const wrong = [wrongSubject(subjectOf(message)), wrongMessage(message)]
  return wrong.filter(Boolean).map((line) => `commit-msg: ${line}`)
}

/** Every commit of a pull request. A key that a later commit removes is still on GitHub. */
function readRange(base, head) {
  // A shallow clone would cut the range short, and an empty one would pass what nobody read.
  const shallow = git("rev-parse", "--is-shallow-repository").trim() === "true"
  const commits = git("rev-list", "--reverse", `${base}..${head}`, "--").split("\n").filter(Boolean)
  if (shallow || commits.length === 0) {
    return [`check-commits: no whole range of commits from ${base} to ${head}`]
  }
  const wrong = commits.flatMap((commit) => {
    // A merge is read for what it changes beside the merge that git would make.
    const show = ["show", "--format=", "--diff-merges=remerge", "--diff-filter=ACMR", ...PLAIN]
    const diff = git(...show, "-U0", "--src-prefix=a/", "--dst-prefix=b/", commit, "--")
    const message = git("show", "-s", "--format=%B", commit, "--")
    const found = [wrongSubject(subjectOf(message)), wrongMessage(message)].filter(Boolean)
    const files = wrongFiles(git(...show, "--name-only", "-z", commit, "--"), diff)
    return [...found, ...files].map((line) => `check-commits: ${commit.slice(0, 10)}: ${line}`)
  })
  if (wrong.length === 0)
    console.log(`check-commits: ${commits.length} commits read, nothing wrong`)
  return wrong
}

function main([first, second]) {
  if (first === "--message" && second) return readMessage(second)
  if (first === "--staged") return readStaged()
  if (first && second) return readRange(first, second)
  process.exitCode = 2
  return ["usage: node scripts/check-commits.mjs --message <file>, --staged, or <base> <head>"]
}

if (realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const lines = main(process.argv.slice(2))
  for (const line of lines) console.error(line)
  if (lines.length > 0) process.exitCode ||= 1
}
