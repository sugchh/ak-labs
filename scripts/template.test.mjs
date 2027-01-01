import assert from "node:assert/strict"
import { globSync } from "node:fs"
import path from "node:path"
import { test } from "node:test"

import { TEMPLATE } from "./template.mjs"

const ROOT = path.resolve(import.meta.dirname, "..")
/** "a/{b,c}/**" as "a/b/**" and "a/c/**", so that each name is asked for by itself. */
const names = (pattern) => {
  const [, before, among, after] = /^(.*?)\{(.+?)\}(.*)$/.exec(pattern) ?? []
  return among ? among.split(",").flatMap((name) => names(`${before}${name}${after}`)) : [pattern]
}

// A step that replaces a part would leave its name here, and a new file of that name would be held to nothing.
test("each name on the template's list is still a file or a folder of its", () => {
  const gone = TEMPLATE.flatMap(names).filter((name) => globSync(name, { cwd: ROOT }).length === 0)
  assert.deepEqual(gone, [])
})
