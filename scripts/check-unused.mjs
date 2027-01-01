// Stops a file of src/, or a package, that nothing uses, so that each step deletes what it replaces.
// Run it with: node scripts/check-unused.mjs
//
// It starts from what starts by itself: each file that Next.js finds by its name, and each file outside
// src/, such as a config or a script. A test counts too. From there it follows every string that names
// a file, since an import is one, and so is Payload's name for a component of the admin panel. A
// package that nothing asks for yet is an exception in unused-exceptions.json, with its reason.
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import ts from "typescript"

const CODE = /\.[cm]?[jt]sx?$/
const STYLE = /\.s?css$/
/** The names that Next.js looks for in src/app/, and the proxy beside it. */
const NEXT =
  /^src\/(proxy\.[jt]s|app\/(.+\/)?((page|layout|template|loading|error|global-error|not-found|default|route)\.[jt]sx?|(robots|sitemap|manifest|favicon|icon|apple-icon|opengraph-image|twitter-image)\.\w+|(opengraph|twitter)-image\.alt\.txt))$/
const TEST = /\.test\.[cm]?[jt]sx?$/

const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  // A deleted file is listed until its deletion is staged, and an agent's skills are no part of the store.
  .filter((file) => file && existsSync(file) && !file.startsWith(".claude/"))
const known = new Set(files)
const json = (file, otherwise) =>
  existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : otherwise

const { config } = ts.readConfigFile("tsconfig.json", ts.sys.readFile)
const { options } = ts.convertCompilerOptionsFromJson(config.compilerOptions, process.cwd())

/** Every string that a file holds, but for its comments. */
function stringsOf(file) {
  const text = readFileSync(file, "utf8")
  if (STYLE.test(file)) {
    const code = text.replace(/\/\*[^]*?\*\/|^\s*\/\/.*$/gm, "")
    return [...code.matchAll(/(["'])(.*?)\1/g)].map(([, , words]) => words)
  }
  if (!CODE.test(file)) return []
  const strings = []
  const read = (node) => {
    if (ts.isStringLiteralLike(node)) strings.push(node.text)
    ts.forEachChild(node, read)
  }
  read(ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true))
  return strings
}
const strings = new Map(files.map((file) => [file, stringsOf(file)]))

/** The file of the repo that a string in another file names, if it names one. */
function fileNamedBy(words, from) {
  // Payload writes "@/components/Login#Login": the file, and what to take from it.
  const [name] = words.split("#")
  if (!/^(\.{1,2}|@)\//.test(name)) return undefined
  const found = ts.resolveModuleName(name, path.resolve(from), options, ts.sys).resolvedModule
  const beside = path.join(path.dirname(from), name)
  // Sass leaves out the ending of a file, and TypeScript knows no style and no picture.
  return [found && path.relative(process.cwd(), found.resolvedFileName), beside, `${beside}.scss`]
    .filter(Boolean)
    .find((file) => known.has(file))
}

/** The files of src/ that nothing reaches. */
function unusedFiles() {
  const startsByItself = (file) => !file.startsWith("src/") || NEXT.test(file) || TEST.test(file)
  const reached = new Set()
  const queue = files.filter((file) => startsByItself(file) || file === "src/payload.config.ts")
  for (let file = queue.pop(); file; file = queue.pop()) {
    if (reached.has(file)) continue
    reached.add(file)
    queue.push(...strings.get(file).flatMap((words) => fileNamedBy(words, file) ?? []))
  }
  return files.filter((file) => !reached.has(file))
}

const { scripts = {}, dependencies = {}, devDependencies = {} } = json("package.json")
const packages = Object.keys({ ...dependencies, ...devDependencies })

/** The packages that nothing asks for. */
function unusedPackages() {
  const named = new Set(
    [...strings.values()].flat().map((words) => words.replace(/^--import=/, ""))
  )
  // Prettier, ESLint, TypeScript and Next.js run by a command's name, in package.json or a workflow.
  const workflows = files.filter((file) => file.startsWith(".github/workflows/"))
  const commands = new Set([
    ...Object.values(scripts).flatMap((script) => script.split(/\s+/)),
    ...workflows.flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/pnpm exec (\S+)/g)].map(([, command]) => command)
    ),
    ...named,
  ])
  const made = new Map(
    packages.map((name) => [name, json(`node_modules/${name}/package.json`, {})])
  )
  const isAskedFor = (name) => {
    const { bin = {} } = made.get(name)
    const names = typeof bin === "string" ? [name] : Object.keys(bin)
    return (
      [...named].some((words) => words === name || words.startsWith(`${name}/`)) ||
      names.some((command) => commands.has(command))
    )
  }

  const used = new Set(packages.filter(isAskedFor))
  // A package that is used asks for others beside it, and those for others again.
  for (const name of used) {
    const { peerDependencies = {}, peerDependenciesMeta = {} } = made.get(name)
    for (const peer of Object.keys(peerDependencies)) {
      if (made.has(peer) && !peerDependenciesMeta[peer]?.optional) used.add(peer)
    }
  }
  const typed = (name) => /^@types\/(.+)$/.exec(name)?.[1]
  return packages.filter(
    (name) => !used.has(name) && !used.has(typed(name)) && typed(name) !== "node"
  )
}

const EXCEPTIONS = "unused-exceptions.json"
const exceptions = json(EXCEPTIONS, {})
const unused = unusedPackages()
const faults = [
  ...unusedFiles().map((file) => `${file}: nothing uses this file, so delete it`),
  ...unused
    .filter((name) => !(name in exceptions))
    .map((name) => `package.json: nothing uses ${name}, so run: pnpm remove ${name}`),
  ...Object.entries(exceptions).flatMap(([name, reason]) => {
    if (!unused.includes(name))
      return `${EXCEPTIONS}: ${name} needs no exception any more, so take it out`
    return reason.trim() ? [] : `${EXCEPTIONS}: ${name} has no reason`
  }),
]
for (const fault of faults) console.error(fault)
if (faults.length > 0) process.exitCode = 1
else {
  const count = files.filter((file) => file.startsWith("src/")).length
  const inUse = packages.length - unused.length
  console.log(
    `check-unused: ${count} files of src/ and ${inUse} packages in use, ${unused.length} exceptions`
  )
}
