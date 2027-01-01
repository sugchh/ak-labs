import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { GIT_ENV } from "./git-env.mjs"

const SCRIPT = fileURLToPath(new URL("check-unused.mjs", import.meta.url))
const PAGE = "src/app/(app)/page.tsx"

/**
 * Runs the script, as `pnpm check` does, in a repository with those files. `packages` are what
 * package.json lists, each with the package.json that pnpm installed for it.
 */
function check(t, files, { packages = {}, scripts = {}, exceptions } = {}) {
  const repo = mkdtempSync(path.join(tmpdir(), "check-unused-"))
  t.after(() => rmSync(repo, { recursive: true, force: true }))
  const write = (file, text) => {
    mkdirSync(path.dirname(path.join(repo, file)), { recursive: true })
    writeFileSync(path.join(repo, file), typeof text === "string" ? text : JSON.stringify(text))
  }
  const dependencies = Object.fromEntries(Object.keys(packages).map((name) => [name, "1.0.0"]))
  write("package.json", { scripts, dependencies })
  write("tsconfig.json", { compilerOptions: { baseUrl: ".", paths: { "@/*": ["./src/*"] } } })
  write(".gitignore", "node_modules/\n")
  if (exceptions) write("unused-exceptions.json", exceptions)
  for (const [file, text] of Object.entries(files)) write(file, text)
  execFileSync("git", ["init", "-q"], { cwd: repo, env: GIT_ENV })
  execFileSync("git", ["add", "-A"], { cwd: repo, env: GIT_ENV })
  for (const [name, made] of Object.entries(packages)) {
    write(`node_modules/${name}/package.json`, { name, ...made })
  }
  const ran = spawnSync(process.execPath, [SCRIPT], { cwd: repo, env: GIT_ENV, encoding: "utf8" })
  return { status: ran.status, said: (ran.stdout + ran.stderr).trim().split("\n") }
}
const fileFault = (file) => `${file}: nothing uses this file, so delete it`
const packageFault = (name) => `package.json: nothing uses ${name}, so run: pnpm remove ${name}`

test("a file is in use when a page reaches it, in whatever way it is named", (t) => {
  const { status, said } = check(t, {
    [PAGE]: `import { A } from "@/parts/A"
      export { b } from "../../parts/b"
      const c = import("@/parts/c")
      export default A`,
    "src/parts/A.tsx": 'import "./a.scss"\nimport type { T } from "./types"\nexport const A = 1',
    "src/parts/a.scss": '@use "./mixins";\n.a { src: url("./a.woff2") }',
    "src/parts/mixins.scss": "",
    "src/parts/a.woff2": "",
    "src/parts/types.ts": "export type T = 1",
    "src/parts/b/index.ts": 'export const b = new URL("./picture.png", import.meta.url)',
    "src/parts/b/picture.png": "",
    "src/parts/c.ts": "export const c = 1",
    // Payload finds a component of the admin panel by a string.
    "src/payload.config.ts": 'export default { beforeLogin: ["@/parts/Login#Login"] }',
    "src/parts/Login.tsx": "export const Login = 1",
  })
  assert.deepEqual(
    [status, said],
    [0, ["check-unused: 11 files of src/ and 0 packages in use, 0 exceptions"]]
  )
})

test("Next.js finds a file by its name, in src/app/ alone", (t) => {
  const files = ["layout.tsx", "shop/loading.tsx", "api/route.ts", "robots.ts", "favicon.ico"]
  const own = Object.fromEntries(files.map((file) => [`src/app/${file}`, ""]))
  assert.equal(check(t, own).status, 0)
  const { status, said } = check(t, { ...own, "src/parts/layout.tsx": "" })
  assert.deepEqual([status, said], [1, [fileFault("src/parts/layout.tsx")]])
})

// Next.js puts the words of the one beside the other (its docs, "opengraph-image and twitter-image").
test("Next.js finds the words of a page's card by their name too, and of no other picture", (t) => {
  const own = { [PAGE]: "", "src/app/opengraph-image.jpg": "" }
  assert.equal(check(t, { ...own, "src/app/opengraph-image.alt.txt": "" }).status, 0)
  assert.equal(check(t, { ...own, "src/app/shop/twitter-image.alt.txt": "" }).status, 0)
  for (const file of ["src/app/icon.alt.txt", "src/parts/opengraph-image.alt.txt"]) {
    const { status, said } = check(t, { ...own, [file]: "" })
    assert.deepEqual([status, said], [1, [fileFault(file)]])
  }
})

// Next.js runs it before a page (its docs, "proxy.js"), and looks for it beside src/app alone.
test("Next.js finds the proxy by its name, beside src/app/ and nowhere else", (t) => {
  assert.equal(check(t, { [PAGE]: "", "src/proxy.ts": "" }).status, 0)
  for (const file of ["src/app/proxy.ts", "src/parts/proxy.ts", "src/proxy.css"]) {
    const { status, said } = check(t, { [PAGE]: "", [file]: "" })
    assert.deepEqual([status, said], [1, [fileFault(file)]])
  }
})

test("a file that nothing reaches fails, and so does one that only such a file uses", (t) => {
  const { status, said } = check(t, {
    [PAGE]: `// import "@/parts/Old"
      export const old = "https://example.com/parts/hat.png"`,
    "src/parts/Old.tsx": 'import "./part"',
    "src/parts/part.ts": "",
    "src/parts/hat.png": "",
  })
  assert.equal(status, 1)
  assert.deepEqual(said, [
    fileFault("src/parts/Old.tsx"),
    fileFault("src/parts/hat.png"),
    fileFault("src/parts/part.ts"),
  ])
})

test("a test, a config and a script use what they name", (t) => {
  const { status, said } = check(t, {
    "src/sum.test.ts": 'import { sum } from "./sum"',
    "src/sum.ts": "",
    "next.config.ts": 'import "./src/headers"',
    "src/headers.ts": "",
    "tests/stack/seed.ts": 'import config from "@/payload.config"',
    "src/payload.config.ts": "",
  })
  assert.equal(status, 0, said.join("\n"))
})

test("a package is in use when code, a style, a command or another package asks for it", (t) => {
  const { status, said } = check(
    t,
    {
      [PAGE]: 'import "react/jsx-runtime"\nimport { a } from "@scope/parts/a"\nimport "./page.css"',
      "src/app/(app)/page.css": '@import "a-style";\n@plugin "@scope/plugin";',
      "vitest.config.mts": 'export default { environment: "a-dom" }',
      "run.mjs": 'spawn("node", ["--import=a-loader", "x.ts"]); spawn("pnpm", ["exec", "speed"])',
      ".github/workflows/ci.yml": "      - run: pnpm exec look install --with-deps\n",
    },
    {
      scripts: { lint: "cross A=1 tidy . --fix" },
      packages: {
        react: { peerDependencies: { "a-peer": "*", "an-option": "*" } },
        "@types/react": {},
        "@types/node": {},
        "@scope/parts": {},
        "a-style": {},
        "@scope/plugin": {},
        "a-dom": {},
        "a-loader": {},
        "cross-the-shells": { bin: { cross: "x.js" } },
        tidy: { bin: "x.js" },
        "speed-cli": { bin: { speed: "x.js" } },
        "look-test": { bin: { look: "x.js" } },
        "a-peer": {},
      },
    }
  )
  assert.deepEqual(
    [status, said],
    [0, ["check-unused: 2 files of src/ and 13 packages in use, 0 exceptions"]]
  )
})

test("a package that nothing asks for fails, whatever a comment says, and so do its types", (t) => {
  const { status, said } = check(
    t,
    { [PAGE]: '// import "gone"\nimport "gone-too/part"\nexport const words = "a gone day"' },
    {
      packages: {
        gone: { bin: { "gone-cli": "x.js" } },
        "@types/gone": {},
        // Neither is installed for anything: one package may use it, and the other is unused itself.
        "an-option": {},
        "only-gones-peer": {},
        "gone-too": {
          peerDependencies: { "an-option": "*" },
          peerDependenciesMeta: { "an-option": { optional: true } },
        },
        "gone-as-well": { peerDependencies: { "only-gones-peer": "*" } },
      },
    }
  )
  const names = ["gone", "@types/gone", "an-option", "only-gones-peer", "gone-as-well"]
  assert.deepEqual([status, said], [1, names.map(packageFault)])
})

test("a package that waits for its step is an exception, with its reason", (t) => {
  const files = { [PAGE]: "" }
  const packages = { waits: {} }
  const exceptions = { waits: "step 1 builds on it" }
  assert.equal(check(t, files, { packages, exceptions }).status, 0)
  assert.deepEqual(check(t, files, { packages, exceptions: { waits: " " } }).said, [
    "unused-exceptions.json: waits has no reason",
  ])
  // An exception goes once its package is in use, or gone.
  const used = { [PAGE]: 'import "waits"' }
  const stale = ["unused-exceptions.json: waits needs no exception any more, so take it out"]
  assert.deepEqual(check(t, used, { packages, exceptions }).said, stale)
  assert.deepEqual(check(t, files, { exceptions }).said, stale)
})

test("pnpm check runs it", () => {
  const { scripts } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
  assert.ok(scripts.check.split(" && ").includes("node scripts/check-unused.mjs"))
})
