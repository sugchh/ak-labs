import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"

import * as lucide from "lucide-react"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import * as drawn from "./drawn"

// An icon that the server draws is lucide's own to the last line.
it.each(Object.keys(drawn) as (keyof typeof drawn)[])("%s is drawn as lucide draws it", (name) => {
  const [Drawn, Lucide] = [drawn[name], lucide[name]]
  const look = { size: 20, className: "size-5", focusable: false }
  // Lucide adds a class for each older name of an icon.
  const own = renderToStaticMarkup(<Lucide {...look} />).replace(
    /class="(lucide \S+)[^"]*"/,
    'class="$1 size-5"'
  )
  expect(renderToStaticMarkup(<Drawn {...look} />)).toBe(own)
})

// lucide's own part is one that a browser runs. Drawn by the server, it came with every page all the same.
it("no part of the store's frame that the server draws asks lucide for its own", () => {
  const asking = execFileSync("git", ["grep", "-l", "--untracked", 'from "lucide-react"', "src"], {
    encoding: "utf8",
  })
  const FRAME = /^src\/components\/(editorial|feedback|information|layout|ui)\//
  const theirs = asking
    .split("\n")
    .filter((file) => FRAME.test(file) && !readFileSync(file, "utf8").startsWith('"use client"'))
  // The menu's own code, which comes at the first press, and the template's parts.
  expect(theirs).toEqual([
    "src/components/layout/menu-account.tsx",
    "src/components/layout/menu-drawer.tsx",
  ])
})
