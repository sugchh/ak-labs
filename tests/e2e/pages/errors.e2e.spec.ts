import { spawn } from "node:child_process"
import { randomUUID } from "node:crypto"
import { once } from "node:events"

import type { APIRequestContext } from "@playwright/test"

import { expect, type Page, test } from "../fixtures"
import { expectKnownFaults } from "./pages"

// The store's own error pages (DEV-29), which no link leads to.

test("an address that names nothing shows the page not found, once", async ({ page }, info) => {
  let loads = 0
  page.on("load", () => (loads += 1))
  const answer = await page.goto("/no-such-page")
  expect(answer?.status()).toBe(404)
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible()
  // The template's page loaded itself again for ever, several times a second.
  await page.waitForTimeout(1_000)
  expect(loads).toBe(1)

  await expectKnownFaults(page, info.project.name, ["forced-colours-edge"])

  await page.getByRole("link", { name: "Go home" }).click()
  await expect(page).toHaveURL("/")
})

/**
 * A page that the store owner saved with more products than Postgres can count to, so it fails as the
 * server reads them. It gives the page's address, and a way to mend it.
 */
async function failingPage(
  request: APIRequestContext,
  { email, password }: { email: string; password: string },
  name: string
) {
  const slug = `${name}-${randomUUID()}`
  const signedIn = await request.post("/api/users/login", { data: { email, password } })
  const headers = { Authorization: `JWT ${(await signedIn.json()).token}` }
  const words = { type: "text", version: 1, text: "Sorted by the river" }
  const root = {
    ...{ type: "root", version: 1, format: "", indent: 0, direction: null },
    children: [{ type: "paragraph", version: 1, children: [words] }],
  }
  const products = (limit: number) => ({
    layout: [
      { blockType: "content", columns: [{ size: "full", richText: { root } }] },
      { blockType: "archive", populateBy: "collection", relationTo: "products", limit },
    ],
  })
  const made = await request.post("/api/pages", {
    headers,
    data: { title: slug, slug, _status: "published", hero: { type: "none" }, ...products(1e30) },
  })
  expect(made).toBeOK()
  const { id } = (await made.json()).doc
  return {
    address: `/${slug}`,
    mend: async () =>
      expect(await request.patch(`/api/pages/${id}`, { headers, data: products(1) })).toBeOK(),
  }
}

test("a page whose products can't be read says so, in the store's own frame", async ({
  page,
  request,
  admin,
}, info) => {
  const { address } = await failingPage(request, admin, "too-many")
  await page.goto(address)
  await expect(
    page.getByRole("heading", { name: "Something went wrong on our side" })
  ).toBeVisible()
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible()
  await expect(page.getByRole("link", { name: "Go to the home page" })).toHaveAttribute("href", "/")
  await expect(page.getByRole("link", { name: "Find my order" })).toBeVisible()
  // A screen reader hears the page's one h1 after a page change.
  await expect(page.locator("main h1")).toHaveText(["Something went wrong on our side"])
  // FRM-14: nobody pays on this page.
  await expect(page.getByText("Were you paying?")).toBeHidden()

  await expectKnownFaults(page, info.project.name, ["forced-colours-edge"])
})

// FRM-39
test("a page that failed names itself in the tab, until it is asked for again and answers", async ({
  page,
  request,
  admin,
}) => {
  const { address, mend } = await failingPage(request, admin, "mended")
  await page.goto(address)
  await expect(page).toHaveTitle("Something went wrong")
  await mend()
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByText("Sorted by the river")).toBeVisible()
  await expect(page).toHaveTitle(/^mended-/)
})

/**
 * Answers an address with its real page, but for the page's own part: in its place stands what Next.js
 * sends when that part throws on the server while the page is on its way, a digest and no words.
 */
const failOnTheWay = (page: Page, address: string) =>
  page.route(address, async (route) => {
    const answer = await route.fetch()
    const pushed: string[] = []
    // A page holds its parts twice: drawn, and as rows in its scripts, which React reads.
    const html = (await answer.text()).replace(
      /self\.__next_f\.push\(\[1,(".*?")\]\)(?=<\/script>)/g,
      (_, rows) => `self.__next_f.push([1,ROWS${pushed.push(JSON.parse(rows)) - 1}])`
    )
    const rows = pushed.join("")
    // The last folder of the address holds the page itself, and names the row that it is in.
    const name = rows.match(/"s":"__PAGE__".*?"children":\["\$L([\da-f]+)"/)![1]
    const failed = rows.replace(new RegExp(`^${name}:.*$`, "m"), `${name}:E{"digest":"2199386493"}`)
    expect(failed).not.toBe(rows)
    const body = html.replace(/ROWS(\d+)/g, (_, at) =>
      at === "0" ? JSON.stringify(failed).replaceAll("<", "\\u003c") : '""'
    )
    await route.fulfill({ response: answer, body })
  })

// FRM-12, FRM-14 and FRM-39
test("a page in the store's own design that failed keeps the store around it, and opens at Try again", async ({
  page,
}, info) => {
  await failOnTheWay(page, "/about")
  await page.goto("/about")
  const failed = page.getByRole("heading", { name: "Something went wrong on our side" })
  await expect(failed).toBeVisible()
  await expect(page).toHaveTitle("Something went wrong | ArtisanKatha")
  await expect(page.locator("main h1")).toHaveCount(1)
  await expect(page.getByRole("banner")).toBeVisible()
  await expect(page.getByRole("region", { name: "Announcements" })).toBeHidden()
  await expect(page.getByRole("main")).toContainText("We answer from 8 am to 8 pm IST, every day.")
  await expect(page.getByRole("link", { name: "Go to the home page" })).toHaveAttribute("href", "/")
  await expect(page.getByText("Were you paying?")).toBeHidden()

  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByRole("heading", { name: "About the store" })).toBeVisible()
  await expect(failed).toBeHidden()
  await expect(page.getByText("We answer from")).toBeHidden()
  await expect(page).toHaveTitle("About | ArtisanKatha")

  await page.reload()
  await expect(failed).toBeVisible()
  await expectKnownFaults(page, info.project.name)
})

// FRM-12 and FRM-39. The header asks what the browser's stylesheets support, and nothing of the page's
// own stands when the header fails.
test("a page that couldn't load at all has the logo, a way home and another try", async ({
  page,
}, info) => {
  await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS) as (...asked: string[]) => boolean
    CSS.supports = (...asked: string[]) => {
      if (asked[0] === "container-type" && !("isMended" in window)) throw new Error("No header")
      return supports(...asked)
    }
  })
  await page.goto("/about")
  const failed = page.getByRole("heading", { name: "Something went wrong on our side" })
  await expect(failed).toBeVisible()
  await expect(page).toHaveTitle("Something went wrong | ArtisanKatha")
  const logo = page.getByRole("link", { name: "artisankatha, home" })
  await expect(logo.locator("svg")).toBeVisible()
  await expect(logo).toHaveAttribute("href", "/")
  await expect(page.getByRole("contentinfo")).toBeHidden()

  await page.evaluate(() => Object.assign(window, { isMended: true }))
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByRole("heading", { name: "About the store" })).toBeVisible()
  await expect(page).toHaveTitle("About | ArtisanKatha")

  await page.reload()
  await expect(failed).toBeVisible()
  await expectKnownFaults(page, info.project.name)
})

// FRM-12. What a visitor meets while the store starts again: the same build, served with no database behind
// it. Every root layout reads one, and the panel's is never kept from an earlier visit.
test("a root layout that fails on the server has the same page, and never a blank one", async ({
  page,
}, { parallelIndex }) => {
  const port = String(3110 + parallelIndex)
  const store = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", port],
    {
      env: {
        ...process.env,
        NODE_ENV: "production",
        DATABASE_URL: "postgres://nobody@127.0.0.1:1/none",
      },
      stdio: "ignore",
    }
  )
  try {
    await expect
      .poll(() =>
        fetch(`http://127.0.0.1:${port}/favicon.ico`).then(
          ({ ok }) => ok,
          () => false
        )
      )
      .toBe(true)
    const answer = await page.goto(`http://localhost:${port}/admin/login`)
    expect(answer!.status()).toBe(500)
    await expect(
      page.getByRole("heading", { name: "Something went wrong on our side" })
    ).toBeVisible()
    await expect(page.getByRole("link", { name: "artisankatha, home" })).toBeVisible()
    await expect(page.getByRole("link", { name: "Go to the home page" })).toHaveAttribute(
      "href",
      "/"
    )
  } finally {
    store.kill()
    await once(store, "exit")
  }
})

// FRM-12. The template keeps its pages invisible until its script marks the page, and a browser that
// blocks every cookie refuses the store its settings, so the page stayed blank.
test("a page of the template's that couldn't load at all is never blank", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get: () => {
        throw new DOMException("The page may keep nothing", "SecurityError")
      },
    })
  })
  await page.goto("/login")
  await expect(
    page.getByRole("heading", { name: "Something went wrong on our side" })
  ).toBeVisible()
  await expect(page.locator("html")).toHaveCSS("opacity", "1")
  await expect(page.getByRole("link", { name: "artisankatha, home" })).toBeVisible()
})
