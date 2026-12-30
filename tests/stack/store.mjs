// The store that the browser tests and the speed budget open (DEV-29): a production build, on a
// database, photographs and made-up keys of its own. Playwright and Lighthouse CI start it, wait until
// it answers, and stop it after their runs. Each start makes the database again, empty but for seed.ts.
import "./sandbox.mjs"

import { spawn } from "node:child_process"
import { once } from "node:events"
import { rmSync } from "node:fs"
import { createServer } from "node:net"
import { tmpdir } from "node:os"
import path from "node:path"

import { addressOf, dropDatabases } from "./database.mjs"
import { FAKES, STORE, STORE_LOCK_PORT } from "./settings.mjs"

const ROOT = path.resolve(import.meta.dirname, "../..")
const NEXT = path.join(ROOT, "node_modules/next/dist/bin/next")
// Two stores can't share a port, so the port names what this one keeps.
const { port } = new URL(STORE)
const media = path.join(tmpdir(), `ak-e2e-${port}`)
// What Next.js keeps here outlives a build: what unstable_cache holds, so a header of your own store could
// come through it, and each photograph that it resized, by its address, so an old one would be sent.
const kept = ["fetch-cache", "images"].map((name) => path.join(ROOT, ".next/cache", name))

const env = {
  ...process.env,
  DATABASE_URL: addressOf(`ak_e2e_${port}`),
  MEDIA_DIR: media,
  FAKES,
  NEXT_PUBLIC_SERVER_URL: STORE,
  PAYLOAD_PUBLIC_SERVER_URL: STORE,
}

/** The step that runs now, so that a stop reaches it: the seed, the build or the store itself. */
let step
/** Runs one step, and gives how it ended. */
function start(args, settings) {
  step = spawn(process.execPath, args, {
    cwd: ROOT,
    env: { ...env, ...settings },
    stdio: "inherit",
  })
  return new Promise((resolve) => step.once("exit", (code, signal) => resolve(signal ?? code)))
}
const forget = () => {
  for (const folder of [media, ...kept]) rmSync(folder, { recursive: true, force: true })
}

let isStopped = false
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    isStopped = true
    step?.kill(signal)
  })
}

// The system lets go of a port when its process ends, however it ends, and not before. The store's own
// port is free until its last step, and the fakes' belongs to whoever started them.
const lock = createServer().listen(STORE_LOCK_PORT, "127.0.0.1")
try {
  await once(lock, "listening")
} catch {
  console.error("store.mjs: another store runs on this machine: stop it, or wait for its end")
  process.exit(1)
}

await dropDatabases(`ak_e2e_${port}`)
forget()
const steps = [
  // Payload makes its tables by itself outside production alone, so the seed does that too.
  [["--import=tsx", "tests/stack/seed.ts"], { NODE_ENV: "test" }],
  [[NEXT, "build"], { NODE_ENV: "production" }],
  [[NEXT, "start", "--hostname", "127.0.0.1", "--port", port], { NODE_ENV: "production" }],
]
for (const [args, settings] of steps) {
  if (isStopped) break
  const end = await start(args, settings)
  if (end !== 0 && !isStopped) {
    console.error(`store.mjs: ${args.slice(0, 2).join(" ")} ended with ${end}`)
    process.exitCode = 1
    break
  }
}
forget()
lock.close()
