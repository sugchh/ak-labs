import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import path from "node:path"
import { after, test } from "node:test"

import { DEVELOPMENT_POSTGRES_PORT, KEYS } from "./settings.mjs"

// The sandbox, as a test's process meets it (DEV-13). Each case starts a real process in a folder that
// holds a developer's .env, with a developer's shell around it, and reads what that process can see.
const SANDBOX = new URL("sandbox.mjs", import.meta.url).href
const ROOT = path.resolve(import.meta.dirname, "../..")
const home = mkdtempSync(path.join(tmpdir(), "sandbox-"))
after(() => rmSync(home, { recursive: true, force: true }))
for (const name of [".env", ".env.local", ".env.production", ".env.example"]) {
  writeFileSync(path.join(home, name), `FROM_FILE="${name}"\n`)
}

/** What a script prints as JSON, run in the sandbox by a developer's shell. */
function run(script, env = {}) {
  const child = spawn(
    process.execPath,
    ["--import", SANDBOX, "--input-type=module", "-e", script],
    { cwd: home, env: { PATH: process.env.PATH, ...env }, stdio: ["ignore", "pipe", "pipe"] }
  )
  let said = ""
  child.stdout.on("data", (data) => (said += data))
  child.stderr.on("data", (data) => (said += data))
  return new Promise((resolve, reject) => {
    child.on("close", (status) => {
      if (status === 0) resolve(JSON.parse(said))
      else reject(new Error(said))
    })
  })
}

test("a key that the shell holds is out of sight, and so is any name nobody listed", async () => {
  const shell = {
    STRIPE_SECRET_KEY: "the-real-one",
    DATABASE_URL: "postgres://the-real-one",
    A_LATER_SERVICE_TOKEN: "the-real-one",
    // Lighthouse CI reads each name of its own as an option, and this one is a key.
    LHCI_GITHUB_APP_TOKEN: "the-real-one",
    // Postgres's own client fills in what an address leaves out from these.
    PGPASSWORD: "the-real-one",
    // A name that passes stands inside each of these, at its start, its end or its middle.
    PATH_TO_KEYS: "the-real-one",
    MY_HOME: "the-real-one",
    OUR_CI_TOKEN: "the-real-one",
  }
  const seen = await run(`console.log(JSON.stringify(process.env))`, shell)
  assert.doesNotMatch(JSON.stringify(seen), /the-real-one/)
  assert.equal(seen.PATH, process.env.PATH)
})

test("each service has a made-up key, which says that it is one", async () => {
  const seen = await run(`console.log(JSON.stringify(process.env))`)
  for (const [name, value] of Object.entries(KEYS)) {
    assert.equal(seen[name], value)
    assert.match(value, /not.for.production/i, name)
  }
})

test("an environment file reads as missing, however it is asked for, and the example stays", async () => {
  const seen = await run(`
    import fs, { existsSync, readFileSync, statSync } from "node:fs"
    import { readFile } from "node:fs/promises"
    import { createRequire } from "node:module"
    import path from "node:path"
    const code = (read) => { try { read(); return "read" } catch (error) { return error.code } }
    const later = (promise) => promise.then(() => "read", (error) => error.code)
    console.log(JSON.stringify([
      existsSync(".env"),
      code(() => readFileSync(".env")),
      code(() => readFileSync(path.resolve(".env.local"), "utf8")),
      code(() => statSync(new URL("file://" + path.resolve(".env.production")))),
      code(() => fs.openSync(".env")),
      code(() => fs.copyFileSync(".env", "copy")),
      code(() => createRequire(import.meta.url)("fs").readFileSync(".env")),
      code(() => process.loadEnvFile()),
      await later(readFile(".env")),
      await later(fs.promises.open(".env")),
      await new Promise((done) => fs.readFile(".env", (error) => done(error?.code ?? "read"))),
      // A stream opens its file by the function that takes a callback.
      await new Promise((done) =>
        fs.createReadStream(".env").on("error", (error) => done(error.code)).on("data", () => done("read"))
      ),
      readFileSync(".env.example", "utf8"),
    ]))
  `)
  assert.deepEqual(seen, [false, ...Array(11).fill("ENOENT"), 'FROM_FILE=".env.example"\n'])
})

// The two readers that would fill a missing setting from the file: Next.js's own, and dotenv.
test("neither Next.js nor dotenv finds a setting in the files", async () => {
  const from = createRequire(path.join(ROOT, "package.json"))
  const nextEnv = createRequire(from.resolve("next/package.json")).resolve("@next/env")
  const seen = await run(`
    import { createRequire } from "node:module"
    const require = createRequire(import.meta.url)
    const { loadEnvConfig } = require(${JSON.stringify(nextEnv)})
    const { loadedEnvFiles } = loadEnvConfig(process.cwd(), false, { info() {}, error() {} })
    require(${JSON.stringify(from.resolve("dotenv"))}).config()
    console.log(JSON.stringify([loadedEnvFiles.length, process.env.FROM_FILE ?? null]))
  `)
  assert.deepEqual(seen, [0, null])
})

const CONNECT = `
  import http from "node:http"
  import https from "node:https"
  import net from "node:net"
  const words = (error) => error.cause?.message ?? error.message
  const socket = (...to) => new Promise((done) => {
    const made = net.connect(...to, () => { made.destroy(); done("connected") })
    made.on("error", (error) => done(words(error)))
  })
  const get = (client, url) => new Promise((done) => {
    client.get(url, (answer) => { answer.resume(); done(answer.statusCode) }).on("error", (error) => done(words(error)))
  })
  const asked = (url) => fetch(url).then((answer) => answer.status, words)
`

test("nothing outside this machine is reached, by any client", async () => {
  const seen = await run(`${CONNECT}
    console.log(JSON.stringify([
      await asked("https://example.com/"),
      await get(https, "https://example.com/"),
      await get(http, "http://example.com/"),
      await socket(443, "example.com"),
      await socket({ port: 443, host: "93.184.215.14" }),
      // Another machine of this network, and names that only start or end as this one's does.
      await socket({ port: 5432, host: "192.168.0.1" }),
      await socket({ port: 5432, host: "10.0.0.1" }),
      await socket({ port: 5432, host: "localhost.example.com" }),
      await socket({ port: 5432, host: "127.0.0.1.example.com" }),
      await socket({ port: 5432, host: "notlocalhost" }),
    ]))
  `)
  for (const words of seen) assert.match(words, /^The tests reach nothing outside this machine/)
  assert.equal(seen.length, 10)
})

test("a server on this machine answers, and the development database doesn't", async (t) => {
  const server = createServer((_, response) => response.end("here"))
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
  t.after(() => server.close())
  const { port } = server.address()
  const [own, named, development] = await run(`${CONNECT}
    console.log(JSON.stringify([
      await asked("http://127.0.0.1:${port}/"),
      await socket(${port}, "localhost"),
      await socket(${DEVELOPMENT_POSTGRES_PORT}, "127.0.0.1"),
    ]))
  `)
  assert.equal(own, 200)
  assert.equal(named, "connected")
  assert.match(development, /^The tests never reach the development database/)
})

test("the port that is refused is the one docker-compose.yml gives the development database", () => {
  const compose = readFileSync(path.join(ROOT, "docker-compose.yml"), "utf8")
  const development = compose
    .split(/^ {2}(?=[\w-]+:$)/m)
    .find((part) => part.startsWith("postgres:"))
  assert.match(development, new RegExp(`"127\\.0\\.0\\.1:${DEVELOPMENT_POSTGRES_PORT}:5432"`))
})

test("a process that a test starts is in the sandbox too, with what the test set for it", async () => {
  const seen = await run(`
    import { execFileSync } from "node:child_process"
    process.env.DATABASE_URL = "the-tests-own"
    const script = "import{existsSync}from'node:fs';console.log(JSON.stringify([existsSync('.env'),process.env.DATABASE_URL]))"
    console.log(execFileSync(process.execPath, ["--input-type=module", "-e", script], { encoding: "utf8" }))
  `)
  assert.deepEqual(seen, [false, "the-tests-own"])
})

// Stripe's package takes no other address from the shop plugin, so the sandbox sends its calls on.
test("a call to Stripe goes to the fake at FAKES, by either client", async (t) => {
  const asked = []
  const server = createServer((request, response) => {
    asked.push(`${request.method} ${request.url} ${request.headers.authorization}`)
    response.setHeader("content-type", "application/json")
    response.end(JSON.stringify({ object: "list", data: [] }))
  })
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
  t.after(() => server.close())
  const stripe = createRequire(path.join(ROOT, "package.json")).resolve("stripe")
  await run(`
    import { createRequire } from "node:module"
    process.env.FAKES = "http://127.0.0.1:${server.address().port}"
    const Stripe = createRequire(import.meta.url)(${JSON.stringify(stripe)})
    const headers = { authorization: "Bearer by-fetch" }
    await fetch("https://api.stripe.com/v1/customers?limit=1", { headers })
    await new Stripe("by-the-package").customers.list({ limit: 2 })
    console.log("[]")
  `)
  assert.deepEqual(asked, [
    "GET /stripe/v1/customers?limit=1 Bearer by-fetch",
    "GET /stripe/v1/customers?limit=2 Bearer by-the-package",
  ])
})

// Each command starts another way, so each is asked (DEV-13).
test("every command that tests is in the sandbox", async () => {
  assert.equal(process.env.AK_SANDBOX, "on", "node --test, in pnpm test:unit")
  for (const config of [
    "vitest.unit.config.mts",
    "vitest.config.mts",
    "playwright.config.ts",
    "tests/lhci/run.mjs",
    "tests/stack/store.mjs",
  ]) {
    const text = readFileSync(path.join(ROOT, config), "utf8")
    const [first] = text.match(/^import .+$/m)
    assert.match(first, /^import "\.{1,2}\/(tests\/)?(stack\/)?sandbox\.mjs"$/, config)
  }
})
