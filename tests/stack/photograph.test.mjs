import assert from "node:assert/strict"
import { test } from "node:test"

import { photograph } from "./photograph.mjs"

// The speed budget holds its weight to a limit with no slack, so a photograph that weighed something
// else on each run would fail the budget by chance.
test("the photograph is the same, byte for byte, each time a store is filled", async () => {
  const [first, second] = [await photograph(28), await photograph(28)]
  assert.ok(first.equals(second), `${first.length} bytes, and then ${second.length}`)
})

// Without its grain it is one flat colour of 3 KB, and every page would keep a budget that is too easy.
test("the photograph weighs what a real one does", async () => {
  const kb = (await photograph(28)).length / 1024
  assert.ok(kb > 200, `${kb.toFixed(1)} KB`)
})
