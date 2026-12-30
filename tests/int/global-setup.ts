import { mkdtempSync, rmSync } from "node:fs"
import type { AddressInfo } from "node:net"
import { tmpdir } from "node:os"
import path from "node:path"

import { startFakes } from "../fakes/server.mjs"
import { dropDatabases } from "../stack/database.mjs"

/**
 * Once for each run: the fakes, and what the run's files share, a word that names their databases and
 * the folder that holds their photographs. Both go when the run ends.
 */
export default async function setup() {
  const folder = mkdtempSync(path.join(tmpdir(), "ak-int-"))
  const run = path.basename(folder).toLowerCase().replaceAll("-", "_")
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
