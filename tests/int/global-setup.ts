import { mkdtempSync, readdirSync, rmSync } from "node:fs"
import type { AddressInfo } from "node:net"
import { tmpdir } from "node:os"
import path from "node:path"

import { startFakes } from "../fakes/server.mjs"
import { dropDatabases, namesOfDatabases } from "../stack/database.mjs"

/** A folder's name as the start of its databases' names. */
const wordOf = (folder: string) => path.basename(folder).toLowerCase().replaceAll("-", "_")

/** Whether that process still runs. One of another user's does, and refuses the signal. */
function isAlive(pid: number) {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM"
  }
}

/** Takes away what each run left that was stopped before its teardown, which its process id tells. */
async function clearDeadRuns() {
  const folders = readdirSync(tmpdir()).filter((name) => name.startsWith("ak-int-"))
  const words = [...folders.map(wordOf), ...(await namesOfDatabases("ak_int_"))]
  const runs = new Set(words.flatMap((word) => /^ak_int_(\d+)_/.exec(word)?.[1] ?? []))
  for (const pid of runs) {
    if (isAlive(Number(pid))) continue
    await dropDatabases(`ak_int_${pid}_`)
    for (const name of folders.filter((name) => name.startsWith(`ak-int-${pid}-`))) {
      rmSync(path.join(tmpdir(), name), { recursive: true, force: true })
    }
  }
}

/**
 * Once for each run: the fakes, and what the run's files share, a word that names their databases and
 * the folder that holds their photographs. Both go when the run ends, or as the next one starts.
 */
export default async function setup() {
  await clearDeadRuns()
  const folder = mkdtempSync(path.join(tmpdir(), `ak-int-${process.pid}-`))
  const run = wordOf(folder)
  const fakes = await startFakes(0)
  Object.assign(process.env, {
    AK_RUN: run,
    AK_RUN_FOLDER: folder,
    FAKES: `http://127.0.0.1:${(fakes.address() as AddressInfo).port}`,
  })
  return async () => {
    fakes.close()
    await dropDatabases(run)
    rmSync(folder, { recursive: true, force: true })
  }
}
