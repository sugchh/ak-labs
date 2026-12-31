// @vitest-environment node
import { readdirSync } from "node:fs"
import path from "node:path"

import { describe, expect, it } from "vitest"

import { OWN_PAGES } from "./own-pages"

// A link of the frame shows only when its page exists, so the list of the pages that the code draws has
// to hold each of them, and no other.
const APP = path.resolve(import.meta.dirname, "../app")

/** The address of each page file, but for those that take any name, such as /products/[slug]. */
const written = readdirSync(APP, { recursive: true, encoding: "utf8" })
  .filter((file) => path.basename(file) === "page.tsx")
  .map((file) => path.dirname(file).split(path.sep))
  // The admin panel's own page answers /admin and everything under it.
  .map((parts) => parts.filter((part) => !/^(\.|\(.+\)|\[\[\.\.\..+\]\])$/.test(part)))
  .map((parts) => `/${parts.join("/")}`)
  .filter((address) => !address.includes("["))

// Its words are a page of the admin panel, so it exists only while that one is published.
const FROM_THE_PANEL = ["/about"]

describe("the pages that the code draws", () => {
  it("are those with a page file", () => {
    expect([...OWN_PAGES, ...FROM_THE_PANEL].sort()).toEqual(written.sort())
  })
})
