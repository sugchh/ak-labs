// The speed budget (DEV-11): it starts the browser tests' store, loads every page of budgets.mjs in two
// passes of Lighthouse CI (lighthouserc.cjs says why), prints each load's numbers and holds them to the
// rows. Run it with: pnpm test:speed. LHCI_PART=2/4 loads one part of four, as a job on GitHub does.
import "../stack/sandbox.mjs"

import { spawn } from "node:child_process"
import { rmSync } from "node:fs"
import path from "node:path"

import { startFakes } from "../fakes/server.mjs"
import { FAKES } from "../stack/settings.mjs"
import { PAGES, pagesOfPart, STOREFRONT_URL } from "./budgets.mjs"
import { calibrate } from "./calibrate.mjs"
import { faultsOf, loadLines, readReports } from "./reports.mjs"

const ROOT = path.resolve(import.meta.dirname, "../..")
const REPORTS = path.join(ROOT, ".lighthouseci")
const CONFIG = path.join(import.meta.dirname, "lighthouserc.cjs")
const START_MINUTES = 5

const answers = () => fetch(STOREFRONT_URL).then(Boolean, () => false)

// What this run started and has still to end, so that a stop reaches it.
const running = new Set()
let isStopped = false
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    isStopped = true
    for (const child of running) child.kill(signal)
  })
}

/** Starts a program, and gives it with how it ends: its exit code, or the signal that ended it. */
function start(command, args, env = {}) {
  const child = spawn(command, args, {
    cwd: ROOT,
    env: { ...process.env, ...env },
    stdio: "inherit",
  })
  running.add(child)
  const ended = new Promise((resolve) => {
    child.once("exit", (code, signal) => {
      running.delete(child)
      resolve(signal ?? code)
    })
  })
  return { child, ended }
}

/** Starts the store, and gives a way to stop it. An address that answers already is another's store. */
async function startStore() {
  if (await answers()) {
    throw new Error(`Something answers at ${STOREFRONT_URL} already: stop it first`)
  }
  const { child, ended } = start(process.execPath, ["tests/stack/store.mjs"])
  const stop = () => {
    child.kill("SIGTERM")
    return ended
  }
  const deadline = Date.now() + START_MINUTES * 60_000
  while (!(await answers())) {
    if (child.exitCode !== null || isStopped) {
      await ended
      throw new Error("The store didn't start: its own words are above")
    }
    if (Date.now() > deadline) {
      await stop()
      throw new Error(`The store didn't answer within ${START_MINUTES} minutes`)
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  return stop
}

/** Runs the lockfile's Lighthouse CI, and says whether it passed. */
async function lhci(command, env, ...flags) {
  if (isStopped) return false
  const args = ["exec", "lhci", command, `--config=${CONFIG}`, ...flags]
  return (await start("pnpm", args, env).ended) === 0
}

// The fakes' port is taken from the start, by this run or by one of the browser tests. So a second run
// ends here, before it deletes the first one's reports.
const fakes = await startFakes(Number(new URL(FAKES).port))
rmSync(REPORTS, { recursive: true, force: true })
const pages = pagesOfPart(PAGES, process.env.LHCI_PART)
let stop
try {
  const env = { LHCI_CPU_SLOWDOWN: String(await calibrate()) }
  stop = await startStore()
  const loaded =
    (await lhci("collect", { ...env, LHCI_THROTTLING: "simulate" })) &&
    (await lhci("collect", { ...env, LHCI_THROTTLING: "devtools" }, "--additive"))
  const reports = loaded ? readReports(REPORTS) : []
  console.log(
    "\nEach load: LCP and TBT in ms, CLS, and KB as sent. A page with a #slowed line takes"
  )
  console.log("its LCP from that line, and every other number from its first.")
  for (const line of loadLines(reports)) console.log(line)
  const faults = faultsOf(reports, pages)
  for (const fault of faults) console.error(fault)
  if (!(await lhci("assert", env)) || faults.length > 0) process.exitCode = 1
} finally {
  await stop?.()
  fakes.close()
}
