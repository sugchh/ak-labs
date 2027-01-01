import { spawn } from "node:child_process"
import { randomUUID } from "node:crypto"
import { once } from "node:events"

import type { APIRequestContext, Route } from "@playwright/test"

import { line, richText, say } from "../../stack/rich-text"
import { expect, type Page, test } from "../fixtures"
import { waitForStillPage } from "./checks"
import { expectKnownFaults } from "./pages"

// The store's own error pages (DEV-29), which no link leads to. The numbers are those of their drawings:
// ErrorLaptop, ErrorPhone, ErrorTryingPhone and CouldNotLoadPhone.

const tryAgain = (page: Page) => page.getByRole("main").getByRole("button")
const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name })
/** The words that say what happened, under the heading. */
const sentence = (page: Page) => page.getByRole("main").getByRole("status")
const FIRST = "This page didn’t load, and it’s nothing you did. Try again in a moment."
const STILL = "It still didn’t load."
const boxOf = async (page: Page, place: string) => {
  const { x, y, width, height } = (await page.locator(place).boundingBox())!
  return { x, y, width, height, bottom: y + height }
}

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
  const products = (limit: number) => ({
    layout: [
      {
        blockType: "content",
        columns: [{ size: "full", richText: richText(line(say("Sorted by the river"))) }],
      },
      { blockType: "archive", populateBy: "collection", relationTo: "products", limit },
    ],
  })
  const made = await request.post("/api/pages", {
    headers,
    data: { title: slug, slug, _status: "published", hero: { type: "none" }, ...products(1e30) },
  })
  await expect(made).toBeOK()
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

  // FRM-64 and FRM-68, where the store itself fails again.
  const failed = heading(page, "Something went wrong on our side")
  await expect(failed).toBeFocused()
  await expect(sentence(page)).toHaveText(FIRST)
  await tryAgain(page).click()
  await expect(sentence(page)).toHaveText(STILL)
  await expect(tryAgain(page)).toHaveAccessibleName("Try again")
  await expect(failed).toBeFocused()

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
  await expect(page.getByRole("region", { name: "Announcements" })).toBeVisible()
  await expect(page.getByRole("main")).toContainText("We answer from 8 am to 8 pm IST, every day.")
  await expect(page.getByRole("link", { name: "Go to the home page" })).toHaveAttribute("href", "/")
  await expect(page.getByText("Were you paying?")).toBeHidden()

  await tryAgain(page).click()
  await expect(page.getByRole("heading", { name: "About the stall" })).toBeVisible()
  await expect(failed).toBeHidden()
  await expect(page.getByRole("main").getByText("We answer from")).toBeHidden()
  await expect(page).toHaveTitle("About the stall | ArtisanKatha")
  // The next Tab goes on from the page's top, though "Try again" is gone.
  await expect(page.getByRole("main")).toBeFocused()

  await page.reload()
  await expect(failed).toBeVisible()
  await expectKnownFaults(page, info.project.name)
})

test("its sheet lies on cloth between the header and the footer, as it is drawn", async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1440, height: 900 })
  await failOnTheWay(page, "/about")
  await page.goto("/about")
  await expect(heading(page, "Something went wrong on our side")).toBeVisible()
  await waitForStillPage(page)
  await expect(page.getByRole("main")).toHaveCSS("background-color", "rgb(249, 242, 229)")
  const [main, sheet, thread, title, words, first, home] = await Promise.all(
    [
      "main",
      "main [data-route-error] > div > div",
      "main [data-route-error] svg",
      "main h1",
      "main [role=status]",
      "main button",
      "main a[href='/']",
    ].map((place) => boxOf(page, place))
  )
  const footer = await boxOf(page, "footer")
  const drawn = isMobile
    ? { x: 20, width: 350, above: 20, below: 40, inside: 32, thread: [245, 42, 24], size: 30 }
    : { x: 360, width: 720, above: 72, below: 96, inside: 48, thread: [280, 48, 32], size: 40 }
  expect([sheet!.x, sheet!.width]).toEqual([drawn.x, drawn.width])
  expect(sheet!.y - main!.y).toBeCloseTo(drawn.above, 0)
  expect(footer.y - sheet!.bottom).toBeCloseTo(drawn.below, 0)
  expect(thread!.y - sheet!.y).toBeCloseTo(drawn.inside, 0)
  expect([thread!.width, thread!.height]).toEqual(drawn.thread.slice(0, 2))
  expect(title!.y - thread!.bottom).toBeCloseTo(drawn.thread[2]!, 0)
  const size = await page.locator("main h1").evaluate((each) => getComputedStyle(each).fontSize)
  expect(parseFloat(size)).toBeCloseTo(drawn.size, 1)
  expect(words!.y - title!.bottom).toBeCloseTo(16, 0)
  expect(first!.y - words!.bottom).toBeCloseTo(32, 0)
  expect([first!.height, home!.height]).toEqual([52, 52])
  if (isMobile) {
    expect([first!.x, first!.width, home!.x, home!.width]).toEqual([36, 318, 36, 318])
    expect(home!.y - first!.bottom).toBeCloseTo(12, 0)
  } else {
    expect(home!.y).toBe(first!.y)
    expect(home!.x - first!.x - first!.width).toBeCloseTo(12, 0)
  }
})

/** Answers what "Try again" on About asks of the store, and not what is fetched ahead of a press. */
const answerTry = (page: Page, answer: (route: Route) => Promise<unknown>) =>
  page.route("**/about?_rsc=*", async (route) =>
    (await route.request().headerValue("next-router-prefetch")) ? route.continue() : answer(route)
  )

// FRM-64 and FRM-36
test("Try again says that it tries, keeps its size and its colour, and takes one press", async ({
  page,
}) => {
  await failOnTheWay(page, "/about")
  await page.goto("/about")
  const button = tryAgain(page)
  await expect(button).toHaveAccessibleName("Try again")
  await waitForStillPage(page)
  const before = await button.boundingBox()
  const { promise: isTime, resolve: goOn } = Promise.withResolvers<void>()
  let asked = 0
  await answerTry(page, async (route) => {
    asked += 1
    await isTime
    await route.continue()
  })
  await button.dblclick()
  await expect(button).toHaveAccessibleName("Trying again")
  await expect(button).toHaveAttribute("aria-busy", "true")
  await expect(button).toHaveAttribute("aria-disabled", "true")
  await expect(button).toBeFocused()
  await expect(button.locator("[data-slot=spinner]")).toBeVisible()
  await expect(button).toHaveCSS("background-color", "rgb(242, 176, 53)")
  await waitForStillPage(page)
  expect(await button.boundingBox()).toEqual(before)
  expect(asked).toBe(1)
  goOn()
  await expect(heading(page, "About the stall")).toBeVisible()
})

// FRM-65 and FRM-68. The line is cut before the press, after the store has answered, and goes quiet.
for (const [when, words, cut] of [
  [
    "is cut before the press",
    "You’re offline.",
    async (page: Page) => page.context().setOffline(true),
  ],
  [
    "is cut after the store has answered",
    "That page didn’t open. Check your connection and try again.",
    (page: Page) =>
      answerTry(page, async (route) => {
        await route.fetch()
        await route.abort("connectionreset")
      }),
  ],
  [
    "goes quiet",
    "That page didn’t open. Check your connection and try again.",
    (page: Page) => answerTry(page, () => new Promise(() => {})),
  ],
] as const) {
  test(`a second try whose line ${when} ends, says so, and can be made again`, async ({ page }) => {
    await failOnTheWay(page, "/about")
    await page.goto("/about")
    const failed = heading(page, "Something went wrong on our side")
    await expect(failed).toBeFocused()
    await cut(page)
    await tryAgain(page).click()
    await expect(page.getByText(words)).toBeVisible()
    await expect(sentence(page)).toHaveText(STILL)
    await expect(tryAgain(page)).toHaveAccessibleName("Try again")
    await expect(tryAgain(page)).not.toHaveAttribute("aria-disabled")
    await expect(failed).toBeFocused()

    await page.context().setOffline(false)
    await page.unroute("**/about?_rsc=*")
    await tryAgain(page).click()
    await expect(heading(page, "About the stall")).toBeVisible()
    await expect(page.getByText(words)).toHaveCount(0)
  })
}

// FRM-65. A try that gets no answer leaves the router without the frame of every page, so the browser loads the
// next one whole.
test.describe("after a second try that came to nothing", () => {
  const NOT_OPENED = "That page didn’t open. Check your connection and try again."
  const home = (page: Page) =>
    page.getByRole("main").getByRole("link", { name: "Go to the home page" })
  const isHome = async (page: Page) => {
    await expect(page).toHaveURL("/")
    await expect(heading(page, "Payload Ecommerce Template")).toBeVisible()
  }
  /**
   * Opens a page that failed, from Find my order, and answers each page change from then on. The shop can't
   * read the products of a category that is no number, and says so in its own place, with no page load.
   */
  async function openFailed(page: Page, answer: (route: Route) => Promise<unknown>) {
    await page.goto("/find-order")
    await waitForStillPage(page)
    await page.evaluate(() =>
      (window as unknown as { next: { router: { push: (to: string) => void } } }).next.router.push(
        "/shop?category=none"
      )
    )
    await expect(heading(page, "Something went wrong on our side")).toBeVisible()
    await page.waitForLoadState("networkidle")
    await page.route("**/*?*_rsc=*", async (route) =>
      (await route.request().headerValue("next-router-prefetch")) ? route.fallback() : answer(route)
    )
  }
  const lost = (route: Route) => route.abort("connectionreset")

  test("a link opens its page", async ({ page }) => {
    await openFailed(page, lost)
    await tryAgain(page).click()
    await expect(page.getByText(NOT_OPENED)).toBeVisible()
    await page.unrouteAll({ behavior: "wait" })
    await home(page).click()
    await isHome(page)
  })

  test("a link opens its page, where the store itself failed again", async ({ page }) => {
    await openFailed(page, (route) => route.fulfill({ status: 500, body: "Internal Server Error" }))
    await tryAgain(page).click()
    await expect(sentence(page)).toHaveText(STILL)
    await page.unrouteAll({ behavior: "wait" })
    await home(page).click()
    await isHome(page)
  })

  test("Back opens the page before it", async ({ page }) => {
    await openFailed(page, lost)
    await tryAgain(page).click()
    await expect(page.getByText(NOT_OPENED)).toBeVisible()
    await page.unrouteAll({ behavior: "wait" })
    await page.goBack()
    await expect(page).toHaveURL("/find-order")
    await expect(heading(page, "Find my order")).toBeVisible()
  })

  test("a link pressed while it still waits opens its page", async ({ page }) => {
    await openFailed(page, () => Promise.resolve())
    await tryAgain(page).click()
    await expect(tryAgain(page)).toHaveAccessibleName("Trying again")
    await home(page).click()
    await isHome(page)
  })

  test("a link pressed while it still waits, whose page doesn't come either, leaves the button to be pressed", async ({
    page,
  }) => {
    await openFailed(page, () => Promise.resolve())
    await tryAgain(page).click()
    await expect(tryAgain(page)).toHaveAccessibleName("Trying again")
    await page.route("**/", lost)
    await home(page).click()
    await expect(page.getByText(NOT_OPENED)).toBeVisible()
    await expect(tryAgain(page)).toHaveAccessibleName("Try again")
    await expect(tryAgain(page)).not.toHaveAttribute("aria-disabled")
    await expect(heading(page, "Something went wrong on our side")).toBeVisible()
  })
})

// FRM-5, FRM-6 and FRM-68. No link leads to a page of the store's frame yet but the one that is shown, so a
// search's page stands here for the next one.
test("a page that a link leads to and that stops gives the focus to its heading, and not to its main part", async ({
  page,
  request,
  admin,
}) => {
  const { address } = await failingPage(request, admin, "stopped")
  await page.goto("/care-notes")
  await waitForStillPage(page)
  await page.getByRole("main").evaluate((main, to) => {
    const link = Object.assign(document.createElement("a"), { href: to, textContent: "Stopped" })
    main.append(link)
  }, address)
  await page.evaluate(
    (to) =>
      (window as unknown as { next: { router: { push: (to: string) => void } } }).next.router.push(
        to
      ),
    address
  )
  await expect(page).toHaveURL(address)
  await expect(heading(page, "Something went wrong on our side")).toBeFocused()
})

// FRM-12 and FRM-39. The header follows the page's scroll, and nothing of the page's own stands when the
// header fails.
/** Holds the page to CouldNotLoadPhone, and to ErrorLaptop's sheet on a laptop, where it isn't drawn. */
async function expectDrawnSheet(page: Page, isMobile: boolean) {
  const { width, height } = isMobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  await page.setViewportSize({ width, height })
  await expect(page.locator("body")).toHaveCSS("margin", "0px")
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(249, 242, 229)")
  const [sheet, mark, title, first, home] = await Promise.all(
    ["main", "main svg", "h1", "main button", ".ways a"].map((place) => boxOf(page, place))
  )
  expect([sheet!.x, sheet!.width]).toEqual(isMobile ? [20, 350] : [360, 720])
  expect(sheet!.y + sheet!.height / 2).toBeCloseTo(height / 2, 0)
  expect([mark!.y - sheet!.y, mark!.width]).toEqual([isMobile ? 36 : 48, 72])
  expect(first!.y - title!.bottom).toBeCloseTo(28, 0)
  expect([first!.height, home!.height]).toEqual([52, 52])
  if (isMobile) {
    expect(title!.height).toBeCloseTo(33, 0)
    expect([first!.x, first!.width, home!.x, home!.width]).toEqual([36, 318, 36, 318])
    expect(home!.y - first!.bottom).toBe(12)
  } else expect(home!.y).toBe(first!.y)
}

test("a page that couldn't load at all has the logo, a way home and another try", async ({
  page,
  isMobile,
}, info) => {
  await page.addInitScript(() => {
    const listen = window.addEventListener.bind(window) as (...asked: unknown[]) => void
    window.addEventListener = (...asked: unknown[]) => {
      if (asked[0] === "scroll" && !("isMended" in window)) throw new Error("No header")
      listen(...asked)
    }
  })
  await page.goto("/about")
  const failed = heading(page, "This page couldn’t load.")
  await expect(failed).toBeFocused()
  await expect(page).toHaveTitle("Something went wrong | ArtisanKatha")
  const logo = page.getByRole("link", { name: "artisankatha, home" })
  await expect(logo.locator("svg")).toBeVisible()
  await expect(logo).toHaveAttribute("href", "/")
  await expect(page.getByRole("contentinfo")).toBeHidden()
  // The store's typeface, which its stylesheet left behind under the name of fonts.ts.
  await expect(failed).toHaveCSS("font-family", /^ui,/)
  expect(
    await page.evaluate(() =>
      [...document.fonts].map(({ family, status }) => `${family} ${status}`)
    )
  ).toContain("ui loaded")
  await expectDrawnSheet(page, isMobile)

  // FRM-11 and FRM-65. Nothing else keeps this page while the line is cut, before the press or after it.
  await expect(sentence(page)).toHaveText("")
  await page.route("/about", (route) => route.abort("connectionreset"))
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByText("Check your connection and try again.")).toBeVisible()
  await expect(sentence(page)).toHaveText("Check your connection and try again.")
  await expect(failed).toBeFocused()
  await page.unroute("/about")
  await page.context().setOffline(true)
  for (const press of [
    page.getByRole("link", { name: "Go to the home page" }),
    page.getByRole("button", { name: "Try again" }),
  ]) {
    await press.click()
    await expect(page.getByText("You’re offline.")).toBeVisible()
    await expect(failed).toBeFocused()
    await expect(page).toHaveURL("/about")
  }
  await page.context().setOffline(false)

  await page.evaluate(() => Object.assign(window, { isMended: true }))
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByRole("heading", { name: "About the stall" })).toBeVisible()
  await expect(page).toHaveTitle("About the stall | ArtisanKatha")

  await page.reload()
  await expect(failed).toBeVisible()
  await expectKnownFaults(page, info.project.name)
})

// FRM-65. A server in front of the store answers in its place while the store starts again.
test("another try on a page that couldn't load at all stays there while another server answers for the store", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get: () => {
        throw new DOMException("The page may keep nothing", "SecurityError")
      },
    })
  })
  await page.goto("/login")
  const failed = heading(page, "This page couldn’t load.")
  await expect(failed).toBeVisible()
  for (const status of [502, 503, 504]) {
    await page.route("/login", (route) => route.fulfill({ status, body: "Bad Gateway" }))
    await tryAgain(page).click()
    await expect(sentence(page)).toHaveText("Check your connection and try again.")
    await expect(failed).toBeFocused()
    await page.unrouteAll({ behavior: "wait" })
    // Its own answer says no such thing.
    await tryAgain(page).click()
    await expect(sentence(page)).toHaveText("")
  }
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
    await expect(heading(page, "This page couldn’t load.")).toBeVisible()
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
  await expect(heading(page, "This page couldn’t load.")).toBeVisible()
  await expect(page.locator("html")).toHaveCSS("opacity", "1")
  await expect(page.getByRole("link", { name: "artisankatha, home" })).toBeVisible()
})
