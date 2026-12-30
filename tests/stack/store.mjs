// The store that the browser tests and the speed budget open (DEV-29): a production build, on a
// database, photographs and made-up keys of its own. Playwright and Lighthouse CI start it, wait until
// it answers, and stop it after their runs. Each start makes the database again, empty but for seed.ts.
import "./sandbox.mjs"

import { spawn, spawnSync } from "node:child_process"
import { rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

import { addressOf, dropDatabases } from "./database.mjs"
import { FAKES, STORE } from "./settings.mjs"

const ROOT = path.resolve(import.meta.dirname, "../..")
const NEXT = path.join(ROOT, "node_modules/next/dist/bin/next")
// Two stores can't share a port, so the port names what this one keeps.
const { port } = new URL(STORE)
const media = path.join(tmpdir(), `ak-e2e-${port}`)
// What unstable_cache holds outlives a build, so a header of your own store could come through it.
const kept = path.join(ROOT, ".next/cache/fetch-cache")

const env = {
  ...process.env,
  DATABASE_URL: addressOf(`ak_e2e_${port}`),
  MEDIA_DIR: media,
  FAKES,
  NEXT_PUBLIC_SERVER_URL: STORE,
  PAYLOAD_PUBLIC_SERVER_URL: STORE,
}

function run(args, settings) {
  const options = { cwd: ROOT, env: { ...env, ...settings }, stdio: "inherit" }
  const { status, signal } = spawnSync(process.execPath, args, options)
  if (status !== 0) throw new Error(`${path.basename(args.at(-1))} ended with ${signal ?? status}`)
}

await dropDatabases(`ak_e2e_${port}`)
for (const folder of [media, kept]) rmSync(folder, { recursive: true, force: true })
// Payload makes its tables by itself outside production alone, so the seed does that too.
run(["--import=tsx", "tests/stack/seed.ts"], { NODE_ENV: "test" })
run([NEXT, "build"], { NODE_ENV: "production" })

const store = spawn(process.execPath, [NEXT, "start", "--hostname", "127.0.0.1", "--port", port], {
  cwd: ROOT,
  env: { ...env, NODE_ENV: "production" },
  stdio: "inherit",
})
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => store.kill(signal))
store.on("exit", (code) => {
  for (const folder of [media, kept]) rmSync(folder, { recursive: true, force: true })
  process.exit(code ?? 0)
})
