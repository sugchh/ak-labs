import { execFileSync } from "node:child_process"
import { appendFileSync, realpathSync } from "node:fs"
import { fileURLToPath } from "node:url"

// Which of the check's slow jobs a pull request's files can reach (DEV-11). The places below are the
// safe ones, so a file anywhere else, in a new place too, runs every job.

// Docs: docs/, and Markdown at the root, in .claude/ or in .github/. Not Markdown in src/, which may
// be a page's words, nor in a place a build might read it from.
const isDocs = (file) =>
  file.startsWith("docs/") || /^(\.claude\/.*|\.github\/.*|[^/]*)\.md$/.test(file)

// Where nothing is that the speed budget reads. Not tests/lhci/, which holds it, nor the store it loads
// and the fakes beside that, nor the mirror that its job pulls Postgres from.
const NO_PAGE = /^(tests\/(e2e|int|helpers)|scripts(?!\/docker-mirror\.)|\.claude)\//

/** Whether each slow part runs: the tests on Postgres and in the browser, and the speed budget. No
 * file at all runs both. */
export function outputsOf(files) {
  const none = files.length === 0
  return {
    tests: none || !files.every(isDocs),
    speed: none || !files.every((file) => isDocs(file) || NO_PAGE.test(file)),
  }
}

// Run as a script, from any folder: the check runs main's copy from $RUNNER_TEMP, and a module's own
// address is its real path, so argv's must be one too.
if (realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" })
  // On a pull request the check runs on GitHub's merge of the branch into main, whose first parent
  // is main: the diff between the two is what the pull request changes, a rename at both its ends.
  try {
    git("rev-parse", "--verify", "--quiet", "HEAD^2")
  } catch {
    throw new Error("ci-scope: HEAD is not a merge: run it on a pull request, with fetch-depth: 2")
  }
  const files = git("diff", "--name-only", "--no-renames", "-z", "HEAD^1", "HEAD")
    .split("\0")
    .filter(Boolean)
  console.log(`ci-scope: ${files.length} ${files.length === 1 ? "file" : "files"} changed`)
  // Quoted, so no file's name can start a line that the runner reads as a command, or hold the
  // older kind, which it reads anywhere in one.
  for (const file of files) console.log(`  ${JSON.stringify(file).replaceAll("##[", "## [")}`)
  for (const [name, runs] of Object.entries(outputsOf(files))) {
    console.log(`ci-scope: ${name} ${runs ? "runs" : "is skipped"}`)
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${runs}\n`)
  }
}
