// @vitest-environment node
import { readdirSync } from "node:fs"
import path from "node:path"

import { describe, expect, it } from "vitest"

import { OWN_PAGES } from "./own-pages"
import { isInStoreFrame } from "./store-pages"

// A link of the frame shows only when its page exists, and it is fetched ahead only when its page has the
// same frame. So the lists of the pages have to hold the files of src/app, and no other.
const APP = path.resolve(import.meta.dirname, "../app")

/** The address of each page file in a folder, but for those that take any name, such as /products/[slug]. */
const written = (folder = ".") =>
  readdirSync(path.join(APP, folder), { recursive: true, encoding: "utf8" })
    .filter((file) => path.basename(file) === "page.tsx")
    .map((file) => path.dirname(file).split(path.sep))
    // The admin panel's own page answers /admin and everything under it.
    .map((parts) => parts.filter((part) => !/^(\.|\(.+\)|\[\[\.\.\..+\]\])$/.test(part)))
    .map((parts) => `/${parts.join("/")}`)
    .filter((address) => !address.includes("["))

describe("the pages that the code draws", () => {
  // The words of About are a page of the admin panel, so it exists only while that one is published.
  it("are those with a page file", () => {
    expect([...OWN_PAGES, "/about"].sort()).toEqual(written().sort())
  })

  it("are in the store's frame when their file is in its folder, whatever a link adds to the path", () => {
    const inFrame = written("(store)")
    expect(inFrame).toContain("/about")
    expect(written().filter(isInStoreFrame).sort()).toEqual(inFrame.sort())
    expect(isInStoreFrame("/about?from=menu#start")).toBe(true)
    expect(isInStoreFrame("/abouts")).toBe(false)
    expect(isInStoreFrame("https://example.com/about")).toBe(false)
  })
})
