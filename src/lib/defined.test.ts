import { expect, it } from "vitest"

import { defined } from "./defined"

it("only what is undefined is left out, and not what is empty", () => {
  const values = defined({ gone: undefined, none: null, zero: 0, empty: "", no: false })
  expect(Object.entries(values)).toEqual([
    ["none", null],
    ["zero", 0],
    ["empty", ""],
    ["no", false],
  ])
})
