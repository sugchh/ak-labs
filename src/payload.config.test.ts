// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

import configPromise from "@payload-config"
import { generateImportMap } from "payload"
import { generateTypes } from "payload/node"
import { afterAll, afterEach, describe, expect, it, vi } from "vitest"

const PANEL = path.join(import.meta.dirname, "app/(payload)/admin")

// Payload writes two files from its config, and `pnpm dev` alone writes them by itself. Old types hide an error
// from TypeScript, and the admin panel leaves out a part that its import map doesn't name.
describe("the files that Payload writes from its config", () => {
  const scratch = mkdtempSync(path.join(tmpdir(), "payload-files-"))
  const written = (name: string) => readFileSync(path.join(scratch, name), "utf8")
  afterEach(() => vi.unstubAllEnvs())
  afterAll(() => rmSync(scratch, { recursive: true, force: true }))

  it("hold the types that `pnpm generate:types` writes", async () => {
    vi.stubEnv("PAYLOAD_TS_OUTPUT_PATH", path.join(scratch, "types.ts"))
    await generateTypes(await configPromise, { log: false })
    const committed = readFileSync(path.join(import.meta.dirname, "payload-types.ts"), "utf8")
    expect(committed).toBe(written("types.ts"))
  })

  it("hold the parts of the admin panel that `pnpm generate:importmap` writes", async () => {
    const config = await configPromise
    // A part that is named from the repo's own folder is written by its way from the map, so that stays the same.
    const way = path.relative(PANEL, config.admin.importMap.baseDir ?? process.cwd())
    const importMap = {
      ...config.admin.importMap,
      baseDir: path.resolve(scratch, way),
      importMapFile: path.join(scratch, "importMap.js"),
    }
    await generateImportMap(
      { ...config, admin: { ...config.admin, importMap } },
      { force: true, log: false }
    )
    expect(readFileSync(path.join(PANEL, "importMap.js"), "utf8")).toBe(written("importMap.js"))
  })
})
