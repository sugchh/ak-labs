import { expect, it } from "vitest"

import { deepMerge } from "@/utilities/deepMerge"

it("puts the source's fields on top, object by object, and changes neither", () => {
  const target = { name: "link", admin: { hidden: false, width: "50%" }, fields: [1, 2] }
  const source = { admin: { hidden: true }, fields: [3], label: "Link" }
  expect(deepMerge(target, source)).toEqual({
    name: "link",
    admin: { hidden: true, width: "50%" },
    fields: [3],
    label: "Link",
  })
  expect(target.admin.hidden).toBe(false)
})

it("keeps the source's object where the target holds something else", () => {
  expect(deepMerge({ admin: null }, { admin: { hidden: true } })).toEqual({
    admin: { hidden: true },
  })
  expect(deepMerge({ label: false }, { label: { en: "Link" } })).toEqual({ label: { en: "Link" } })
})
