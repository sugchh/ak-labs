import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

const ROOT = fileURLToPath(new URL("..", import.meta.url))
const { scripts } = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"))

/** Runs the compiler as `pnpm typecheck` does, and gives its exit code and what it said. */
function typecheck(project) {
  const [typegen, tsc, ...rest] = scripts.typecheck.split(" && ")
  assert.deepEqual([typegen, rest], ["next typegen", []])
  const PATH = [path.join(ROOT, "node_modules/.bin"), process.env.PATH].join(path.delimiter)
  const env = { ...process.env, PATH }
  const ran = spawnSync("sh", ["-c", tsc], { cwd: project, env, encoding: "utf8" })
  return { status: ran.status, said: (ran.stdout + ran.stderr).trim() }
}

// With `incremental`, TypeScript keeps its answers on disk. When a package goes, it looks again at the
// package that needed it, but not at our files that use that one. A Mac that has checked before then
// passes what fails on GitHub, as it did when nodemailer went, which Payload's types need. The setting
// is false in tsconfig.json and not left out, for Next.js writes `true` where it finds none.
test("the type check finds what a removed package breaks, though it passed just before", (t) => {
  const project = mkdtempSync(path.join(tmpdir(), "typecheck-"))
  t.after(() => rmSync(project, { recursive: true, force: true }))
  const write = (file, text) => {
    mkdirSync(path.dirname(path.join(project, file)), { recursive: true })
    writeFileSync(path.join(project, file), text)
  }
  copyFileSync(path.join(ROOT, "tsconfig.json"), path.join(project, "tsconfig.json"))
  write("node_modules/post/index.d.ts", "export interface Post { to: string }")
  write(
    "node_modules/cms/index.d.ts",
    'import type { Post } from "post"\nexport interface Email extends Post { id: number }'
  )
  write(
    "src/order.ts",
    'import type { Email } from "cms"\nexport const to = (email: Email) => email.to'
  )
  assert.deepEqual(typecheck(project), { status: 0, said: "" })

  rmSync(path.join(project, "node_modules/post"), { recursive: true })
  assert.deepEqual(typecheck(project), {
    status: 2,
    said: "src/order.ts(2,43): error TS2339: Property 'to' does not exist on type 'Email'.",
  })
})
