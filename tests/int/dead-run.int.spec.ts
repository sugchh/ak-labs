import { spawnSync } from "node:child_process"
import { existsSync, mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

import config from "@payload-config"
import { getPayload } from "payload"
import { expect, it } from "vitest"

import { dropDatabases, namesOfDatabases } from "../stack/database.mjs"
import setup from "./global-setup"

/** What a run of that process holds: a folder for photographs, and a database that Payload made. */
async function runOf(pid: number) {
  const folder = mkdtempSync(path.join(tmpdir(), `ak-int-${pid}-`))
  const database = `${path.basename(folder).toLowerCase().replaceAll("-", "_")}_file`
  await makeDatabase(database)
  return { folder, database }
}
async function makeDatabase(name: string) {
  const payload = await getPayload({ config })
  await payload.db.pool.query(`create database "${name}"`)
}

// Vitest ends at Ctrl+C without its teardown, and the tests' Postgres keeps every database in memory.
it("a run clears what a stopped run left, and nothing of one that still runs", async () => {
  const { pid: ended } = spawnSync(process.execPath, ["--version"])
  const [dead, alive] = [await runOf(ended), await runOf(process.pid)]

  const teardown = await setup()
  const names = await namesOfDatabases("ak_int_")
  expect([existsSync(dead.folder), names.includes(dead.database)]).toEqual([false, false])
  expect([existsSync(alive.folder), names.includes(alive.database)]).toEqual([true, true])

  await teardown()
  await dropDatabases(alive.database)
  rmSync(alive.folder, { recursive: true })
})

// Payload writes src/payload-types.ts by itself, in a process that outlives the run that started it.
it("a run leaves the repo's own files alone", async () => {
  const { typescript } = await config
  expect(typescript.autoGenerate).toBe(false)
})
