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
// git writes these itself: a revert, and the marks of an autosquash. A merge has its own too.
const GITS_SUBJECT = /^(Revert "|fixup! |squash! |amend! )/

/** What is wrong with a commit's message: its subject's form, or a key in it, since GitHub shows a
 * message as it shows a file. */
function wrongMessage(subject, message, mayMerge) {
  const isRight =
    OWN_SUBJECT.test(subject) || GITS_SUBJECT.test(subject) || (mayMerge && /^Merge /.test(subject))
  const form = `the subject must read "<type>: <short description>", with one of ${TYPES.join(", ")} (DEV-3)`
  return [
    ...(isRight ? [] : [form]),
    ...(message.split("\n").some((line, i, lines) => holdsKey(line, lines[i - 1]))
      ? ["the message holds what looks like a key (DEV-25)"]
      : []),
  ]
}

// A key that its service gives a shape of its own.
const KEY = new RegExp(
  [
    "-----BEGIN [A-Z ]*PRIVATE KEY( BLOCK)?-----",
    "A[KS]IA[0-9A-Z]{16}", // Amazon
    "rzp_(live|test)_[A-Za-z0-9]{6,}", // Razorpay
    "([prs]k_(live|test)|whsec)_[A-Za-z0-9+/=]{10,}", // Stripe
    "AIza[A-Za-z0-9_-]{35}|GOCSPX-[A-Za-z0-9_-]{20,}", // Google
    "gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{20,}", // GitHub
    "sntry[su]_[A-Za-z0-9+/=_]{20,}", // Sentry
    "cf(k|ut|at|oat)_[A-Za-z0-9_-]{40,}|(?<![A-Za-z0-9+/])0x4[A-Za-z0-9_-]{28,}", // Cloudflare, and its Turnstile
  ].join("|")
)

// A key without such a shape: a long value, in quotes or on its own, set to a name that says secret,
// or the value to fall back on where that name isn't set. A line's end may stand before a value in
// quotes: without them, the line after an empty setting is a setting of its own. It reads each name of
// a line, also one that stands in the value before it.
const NAME =
  /[\w-]{0,80}(?:secret|token|passw(?:or)?d|pass(?![a-z])|credential|api_?key|private_?key|access_?key|_KEY)\w{0,40}/
const VALUE = /(?:\s*(["'`])([\w+/=.~-]{16,})\2|[^\S\n]*([\w+/=.~-]{16,})(?=[\s,;]|$))/
const SET_SECRET = [
  /["'`]?\s*(?:=|:|\|\||\?\?)/,
  // With a type between the two, as in `secret: string = "…"`. It is read apart, so that a key right
  // after the colon is never taken for a type.
  /[?!]?:[\w.<>[\]| ]{1,80}=/,
].map((sets) => new RegExp(`(?<![\\w-])(?=(${NAME.source})${sets.source}${VALUE.source})`, "dgi"))
// What NEXT_PUBLIC_ names, every page shows, so it is no secret, unless its name says that it is one.
const PUBLIC = /^NEXT_PUBLIC_(?!.*(secret|pass|private|credential))/i
const BEARER = /\bBearer\s+([\w+/=.~-]{16,})/g
// A password in an address, as in postgres://user:password@host. One on this machine, or on a
// container beside it, whose name has no dot, opens nothing.
const ADDRESS = /\w:\/\/[^\s:/@]*:[^\s:/@$<{]+@(?!127\.0\.0\.1\b)[\w-]+\.[\w.-]+/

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

/** Whether a line holds what looks like a key. Its name may stand at the end of the line above. */
function holdsKey(line, above = "") {
  if (KEY.test(line) || ADDRESS.test(line)) return true
  if ([...line.matchAll(BEARER)].some(([, value]) => isRandom(value))) return true
  const start = /[=:|?]\s*$/.test(above) ? `${above}\n` : ""
  const sets = SET_SECRET.flatMap((way) => [...`${start}${line}`.matchAll(way)])
  return sets.some(({ 1: name, 3: quoted, 4: bare, indices }) => {
    const [from] = indices[3] ?? indices[4]
    return from >= start.length && !PUBLIC.test(name) && isRandom(quoted ?? bare)
  })
}

const ENVIRONMENT_FILE = /(^|\/)\.env(\.[^/]*)?$/
const ENVIRONMENT_EXAMPLE = /(^|\/)\.env\.example$/
// Tests and the fakes hold stand-ins shaped like keys.
const HOLDS_STAND_INS =
  /(^|\/)(__tests__|integration-tests)\/|\.(test|spec)\.[^/]*$|^tests\/fakes\//

// What a diff is read with: no rename, so a moved file's lines count where they land, and no
// setting or attribute of the repo that hides a file's lines.
// Every status but a deletion counts, so a file that takes a link's place does too.
const PLAIN = [
  "--diff-filter=d",
  "--no-renames",
  "--no-color",
  "--no-ext-diff",
  "--no-textconv",
  "--text",
]
// The lines themselves, each with the line above it, which may name what the line sets.
const LINES = [...PLAIN, "-U1", "--src-prefix=a/", "--dst-prefix=b/"]
const git = (...args) =>
  execFileSync("git", ["-c", "core.quotePath=false", ...args], {
    encoding: "utf8",
    maxBuffer: 1 << 30,
  })

/** Every line a diff adds, with its file, its number there and the line above it. A hunk's own counts
 * say where it ends, so an added line that reads like a header is a line. */
function* addedLines(diff) {
  const lines = diff.split("\n")
  let file = ""
  for (let i = 0; i < lines.length; i += 1) {
    const named = lines[i].match(/^\+\+\+ (?:b\/(.*?)|"b\/(.*)")\t?$/s)
    if (named) file = named[1] ?? named[2]
    const hunk = lines[i].match(/^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/)
    if (!hunk) continue
    let [removed, number, added] = [hunk[1] ?? 1, hunk[2], hunk[3] ?? 1].map(Number)
    let above = ""
    while (removed > 0 || added > 0) {
      i += 1
      const [mark, text] = [lines[i][0], lines[i].slice(1)]
      // git's own word: no newline at the end of the file.
      if (mark === "\\") continue
      if (mark !== "+") removed -= 1
      if (mark === "-") continue
      if (mark === "+") yield { file, number, text, above }
      above = text
      number += 1
      added -= 1
    }
  }
}

/** A file's name as the log may hold it: on one line, and no command to GitHub's runner. */
const shown = (name) => JSON.stringify(name).slice(1, -1).replaceAll("##[", "## [")

/** What a change puts at risk: an environment file it holds, and each added line that holds a key. */
function wrongFiles(names, diff) {
  const wrong = names
    .split("\0")
    .filter((name) => ENVIRONMENT_FILE.test(name) && !ENVIRONMENT_EXAMPLE.test(name))
    .map(
      (name) =>
        `${shown(name)} is an environment file; its values stay in files that git ignores (DEV-4)`
    )
  for (const { file, number, text, above } of addedLines(diff)) {
    if (HOLDS_STAND_INS.test(file) || !holdsKey(text, above)) continue
    wrong.push(
      `${shown(file)}:${number} holds what looks like a key; move its value into a file that git ignores (DEV-4)`
    )
  }
  return wrong
}

function readStaged() {
  const diff = git("diff", "--cached", ...LINES)
  // The store's code handles passwords and tokens by name on most commits, so such a line is
  // pointed at for a look, and refuses nothing.
  const named = [...addedLines(diff)].filter(({ text }) =>
    /password|secret|api_key|token/i.test(text)
  )
  if (named.length > 0) {
    const places = named.slice(0, 10).map(({ file, number }) => `  ${shown(file)}:${number}`)
    const what =
      "added line(s) name a password, secret, api_key or token; check that none holds one"
    console.error([`pre-commit: ${named.length} ${what}:`, ...places].join("\n"))
  }
  const names = git("diff", "--cached", ...PLAIN, "--name-only", "-z")
  return wrongFiles(names, diff).map((line) => `pre-commit: ${line}`)
}

// Below this line `git commit -v` shows the diff in the editor, and git then drops both. It starts with
// the character that git's settings give a comment.
const SCISSORS = /^\S+ -{24} >8 -{24}$/m

function readMessage(file) {
  // As git hands it over, an editor's comments and all. With no editor, as for `git commit -m`, git
  // sets GIT_EDITOR to ":", shows no diff and keeps every line.
  const whole = readFileSync(file, "utf8")
  const message = process.env.GIT_EDITOR === ":" ? whole : whole.split(SCISSORS)[0]
  const subject = message.split("\n").find((line) => line.trim() !== "" && !line.startsWith("#"))
  return wrongMessage(subject ?? "", message, true).map((line) => `commit-msg: ${line}`)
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
    const said = git("show", "-s", "--format=%P%n%B", commit, "--")
    const [parents, subject] = said.split("\n")
    const merged = parents.split(" ").length
    const found = wrongMessage(subject, said, merged > 1)
    if (merged > 2)
      found.push("it merges more than two branches, and git can't show what it changes")
    // A merge is read for what it changes beside the merge that git would make.
    const show = ["show", "--format=", "--diff-merges=remerge"]
    const diff = git(...show, ...LINES, commit, "--")
    const names = git(...show, ...PLAIN, "--name-only", "-z", commit, "--")
    const files = wrongFiles(names, diff)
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
