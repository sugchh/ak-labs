// Stops what leaves a check out without saying why (DEV-26): a test that is skipped and names no
// ticket, a test marked "only", a @ts-ignore, and an eslint-disable with no reason.
// Run it with: node scripts/check-skips.mjs
//
// It reads each file as TypeScript reads it, so words in a string or a comment are no skip.
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, realpathSync } from "node:fs"
import { fileURLToPath } from "node:url"
import ts from "typescript"

const RUNNERS = new Set(["it", "test", "describe", "suite", "bench"])
const WAYS = new Set(["skip", "only", "todo", "fixme", "skipIf", "runIf"])
const SHORT_WAYS = new Set(["xit", "xtest", "xdescribe"])
const HOOKS = new Set(["beforeEach", "beforeAll"])
const TICKET = /^ticket \d+: /

const SOURCE = /\.[cm]?[jt]sx?$/
// The helpers that tests call can skip one too.
const TEST = /\.(test|spec)\.[cm]?[jt]sx?$|^tests\//
// Written by Payload, which puts its own eslint-disable at the top.
const GENERATED = /(^|\/)payload-(types|generated-schema)\.ts$/

const parse = (text, file) => ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
const lineAt = (source, offset) => source.getLineAndCharacterOfPosition(offset).line + 1
const isText = (node) => node !== undefined && ts.isStringLiteralLike(node)

/** The word after a dot or in brackets, as in it.skip and it["skip"]. */
function memberOf(node) {
  if (ts.isPropertyAccessExpression(node)) return node.name.text
  if (ts.isElementAccessExpression(node) && isText(node.argumentExpression)) {
    return node.argumentExpression.text
  }
  return undefined
}

/** Whether a chain of words and calls starts at a test runner, as test.describe.skip does. */
function startsAtRunner(node) {
  let first = node
  while (memberOf(first) !== undefined || ts.isCallExpression(first)) first = first.expression
  return ts.isIdentifier(first) && RUNNERS.has(first.text)
}

/** The calls that a word is part of, from the inside out: it.skipIf(slow)("adds", …) has two. */
function callsOf(node) {
  const calls = []
  let at = node
  while (at.parent?.expression === at) {
    at = at.parent
    if (ts.isCallExpression(at)) calls.push(at)
  }
  return calls
}

// Inside a browser test, Playwright's skip by the run's width: `test.skip(isMobile, "why")` or
// `test.skip(!isMobile, "why")`. The case runs at the other width, so nothing waits, as long as there
// is another width (DEV-29): the test runs at both, and nothing skips the other one too.
const AT_ONE_WIDTH = /^tests\/e2e\/(?!pages\/)/
const byWidthOf = (node) => callsOf(node)[0].arguments[0].getText()

/** The lines of the skips by width that leave their test without a run. */
function neverRun(source, skips, file) {
  const line = (node) => lineAt(source, node.getStart())
  if (AT_ONE_WIDTH.test(file)) {
    const why = "only tests/e2e/pages/ runs at both widths, so a skip by width leaves this out"
    return skips.map((node) => `${line(node)}: ${why}`)
  }
  /** The test, the group or the file that a skip stands in, and leaves out. A hook's skip leaves out each
   * test that the hook runs before, so it stands where the hook does. */
  const scopeOf = (node) => {
    const around = ts.findAncestor(node, ts.isFunctionLike)
    const call = around?.parent
    const isHook = call && ts.isCallExpression(call) && HOOKS.has(memberOf(call.expression))
    return isHook ? scopeOf(call) : (around ?? source)
  }
  const isWithin = (inner, outer) => ts.findAncestor(inner, (each) => each === outer) !== undefined
  const isLeftOut = (node) =>
    skips.some((other) => {
      if (byWidthOf(other) === byWidthOf(node) || !isWithin(node, scopeOf(other))) return false
      return scopeOf(other) !== scopeOf(node) || other.pos < node.pos
    })
  return skips
    .filter(isLeftOut)
    .map((node) => `${line(node)}: skipped at both widths, so it never runs`)
}

function isByWidth(node, [call]) {
  if (node.getText() !== "test.skip" || !call) return false
  const [condition, why] = call.arguments
  return /^!?isMobile$/.test(condition?.getText() ?? "") && isText(why)
}

/** The option of a case that leaves it out, as in test("adds", { skip: true }, …) or { skip }. */
function optionOf(node) {
  if (!ts.isPropertyAssignment(node) && !ts.isShorthandPropertyAssignment(node)) return undefined
  if (!WAYS.has(node.name.text)) return undefined
  if (node.initializer?.kind === ts.SyntaxKind.FalseKeyword) return undefined
  const call = node.parent.parent
  return ts.isCallExpression(call) && startsAtRunner(call.expression) ? node.name.text : undefined
}

/** What a test file leaves out: the lines that break the rule, and how many cases wait for a ticket. */
export function readSkips(text, file = "a.test.tsx") {
  const source = parse(text, file)
  const bad = []
  const byWidth = []
  let waiting = 0
  const leavesOut = (node, way, texts) => {
    const line = lineAt(source, node.getStart())
    if (way === "only") bad.push(`${line}: "only" stops every other test in the file`)
    else if (texts.some((each) => isText(each) && TICKET.test(each.text))) waiting += 1
    else bad.push(`${line}: a skipped test must be named "ticket NN: …"`)
  }
  const read = (node) => {
    const member = memberOf(node)
    const option = optionOf(node)
    if (WAYS.has(member)) {
      const calls = callsOf(node)
      const isCalled = calls[0]?.expression === node
      if (isByWidth(node, calls)) byWidth.push(node)
      else if (startsAtRunner(node) || isCalled) {
        leavesOut(
          node,
          member,
          calls.flatMap((call) => [...call.arguments])
        )
      }
    } else if (option) {
      leavesOut(node, option, [...node.parent.parent.arguments, node.initializer])
    } else if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      // Jest's own short words, or a word taken out of its runner, as in ({ skip }) => skip("…").
      const word = node.expression.text
      if (SHORT_WAYS.has(word) || WAYS.has(word)) leavesOut(node, word, [...node.arguments])
    }
    ts.forEachChild(node, read)
  }
  read(source)
  return { bad: [...bad, ...neverRun(source, byWidth, file)], waiting }
}

/** Every comment of a file. Between two tokens stand only space and comments, and the words
 * between two tags are a token of their own. */
function commentsOf(source) {
  const comments = []
  const read = (node) => {
    if (ts.isJsxText(node) || ts.isJSDoc(node)) return
    const children = node.getChildren(source)
    children.forEach(read)
    if (children.length > 0) return
    const between = source.text.slice(node.pos, node.getStart(source))
    for (const { 0: comment, index } of between.matchAll(/\/\/.*|\/\*[^]*?\*\//g)) {
      const block = comment.startsWith("/*")
      const body = block ? comment.slice(2, -2) : comment.slice(2)
      comments.push({ from: node.pos + index, body, block })
    }
  }
  read(source)
  return comments
}

/** The comments of a file that switch a check off and say no reason. */
export function readSuppressions(text, file) {
  const source = parse(text, file)
  return commentsOf(source).flatMap(({ from, body, block }) => {
    const line = lineAt(source, from)
    if (/^[/*\s]*@ts-(ignore|nocheck)\b/.test(body)) {
      return [`${line}: use @ts-expect-error with its reason, which fails once it isn't needed`]
    }
    const switchesOff =
      /^\s*eslint-disable(-next-line|-line)?(\s|$)/.test(body) ||
      (block && /^\s*eslint\s+["']?[@\w/-]+["']?\s*:/.test(body))
    if (!switchesOff || /\s-{2,}\s+\S/.test(body)) return []
    return [`${line}: give the reason, as in "eslint-disable-next-line <rule> -- <reason>"`]
  })
}

if (realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const listed = execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { encoding: "utf8", maxBuffer: 1 << 28 }
  )
  const files = listed
    .split("\0")
    .filter((file) => SOURCE.test(file) && !GENERATED.test(file) && existsSync(file))
  const tests = files.filter((file) => TEST.test(file))
  let waiting = 0
  for (const file of files) {
    const text = readFileSync(file, "utf8")
    const bad = readSuppressions(text, file)
    if (TEST.test(file)) {
      const skips = readSkips(text, file)
      waiting += skips.waiting
      bad.push(...skips.bad)
    }
    for (const line of bad) console.error(`${file}:${line}`)
    if (bad.length > 0) process.exitCode = 1
  }
  console.log(
    `check-skips: ${files.length} files, ${tests.length} of them tests; ${waiting} cases wait for a ticket`
  )
}
