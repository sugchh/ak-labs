import { expect, test } from "../fixtures"
import { faultsOf } from "./checks"

// The checks themselves, on a page made with one of each fault, and on a page made with none. A check
// that stops finding its fault would leave every page green.
const pageOf = (body: string) =>
  `<!doctype html><html lang="en"><title>A page</title><main>${body}</main></html>`

test("each check finds the fault it is there for", async ({ page }) => {
  await page.setContent(
    pageOf(`
      <img src="data:," />
      <div style="width: 200vw">wide</div>
      <button style="border: 0; background: navy; color: white; padding: 1rem">No edge</button>
      <button style="outline: none; box-shadow: 0 0 0 3px navy; padding: 1rem">No focus line</button>`)
  )
  const found = await faultsOf(page)
  const where = (rule: string) => found.find((fault) => fault.rule === rule)?.where.join()
  expect(where("image-alt")).toContain("<img")
  expect(where("sideways-scroll")).toContain("200vw")
  expect(where("forced-colours-edge")).toMatch(/^[^,]*No edge/)
  expect(where("forced-colours-focus")).toMatch(/^[^,]*No focus line/)
  expect(found).toHaveLength(4)
})

// The template's header has faults on every page. One of the same kind in the page itself is new.
test("a fault in the header is told from the same fault in the page's main part", async ({
  page,
}) => {
  const button = `<button style="border: 0; background: navy; padding: 1rem"></button>`
  const inBoth = pageOf(`<p>Words</p>${button}`).replace(
    "<main>",
    `<header>${button}</header><main>`
  )
  await page.setContent(inBoth)
  expect((await faultsOf(page)).map(({ rule }) => rule).sort()).toEqual([
    "button-name",
    "forced-colours-edge",
    "frame: button-name",
    "frame: forced-colours-edge",
  ])
})

test("a page without a fault has none", async ({ page }) => {
  await page.setContent(
    pageOf(`<h1>Fine</h1><button style="border: 1px solid; padding: 1rem">Press</button>`)
  )
  expect(await faultsOf(page)).toEqual([])
})
