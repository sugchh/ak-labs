import type { Route } from "@playwright/test"

import { expect, type Page, test, WAYS_BACK } from "../fixtures"
import { faultsOf, openAbout, openMenu, storeFaultsOf, waitForStillPage } from "./checks"

// A press that finds the line cut (docs/spec/01-store-frame.md, "When the line drops or the store fails"):
// before the press, when the browser knows that it is offline, and after the store has acted, when only
// its answer is lost.

// The menu's code comes at the press that opens it, so these cases have a time limit of their own, with room
// for a busy runner (CODING_STANDARDS.md).
test.describe.configure({ timeout: 90_000 })

const OFFLINE = "You’re offline."
const CHECK = "Check your connection and try again."
const NOT_OPENED = `That page didn’t open. ${CHECK}`

/** Waits until the frame says these words of a press, and marks them, so that the next press needs its own. */
async function expectSaid(page: Page, words: string) {
  const said = page
    .getByText(words, { exact: true })
    .and(page.locator(":not([data-heard])"))
    .filter({ visible: true })
  await expect(said).toBeVisible()
  await said.evaluate((each) => each.setAttribute("data-heard", ""))
  // The message before it has left.
  await expect(again(page)).toHaveCount(1)
}
/** The message's own button, which presses the lost thing again. */
const again = (page: Page) => page.getByRole("button", { name: "Try again" })
/** A link in the header of the template's frame. */
const inHeader = (page: Page, name: string) =>
  page.getByRole("navigation").first().getByRole("link", { name, exact: true })

/** Cuts the line until it is told to mend it, which says that both presses found it cut. */
const CUTS = {
  "before the press": async (page: Page) => {
    await page.context().setOffline(true)
    return () => page.context().setOffline(false)
  },
  // The store has acted by then, and its answer to the page change is lost.
  "after the store has answered": async (page: Page) => {
    let lost = 0
    await page.route("**/*", async (route) => {
      const isPageChange = await route.request().headerValue("rsc")
      if (!isPageChange || (await route.request().headerValue("next-router-prefetch"))) {
        return route.continue()
      }
      await route.fetch({ maxRedirects: 0 })
      await route.abort("connectionreset")
      lost += 1
    })
    return async () => {
      // A route that goes while it still answers a request would fail the case.
      await page.unrouteAll({ behavior: "wait" })
      expect(lost).toBe(2)
    }
  },
}

// FRM-11 and FRM-65. Each press finds the line cut, and so does "Try again", which then finds it back. Only a
// browser that knows that it is offline says so.
const PRESSES = [
  { what: "a link", from: "/shop", press: ["link", /Apron/], to: "/products/apron" },
  { what: "a filter", from: "/shop", press: ["button", "Textiles"], to: /category=\d+/ },
  { what: "a sort", from: "/shop", press: ["link", "Latest arrivals"], to: /sort=-createdAt/ },
  // The next page's loader stands ready, so it takes the page's place before the answer comes.
  { what: "a link to a loader", from: "/care-notes", press: ["link", "Shop"], to: "/shop" },
  // A page in the other frame loads whole.
  {
    what: "a link out of the store's own design",
    from: "/about",
    press: ["link", "care notes"],
    to: "/care-notes",
  },
] as const
for (const [when, cut] of Object.entries(CUTS)) {
  for (const { what, from, press, to } of PRESSES) {
    test(`${what} pressed with the line cut ${when} leaves the page as it is, and says so`, async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, "a phone holds the header's links and the sorts in a menu")
      await page.goto(from)
      await waitForStillPage(page)
      // A page that was being fetched ahead as the line was cut opens on its error page.
      await page.waitForLoadState("networkidle")
      const [role, name] = press
      const pressed = page.getByRole(role, { name }).first()
      await expect(pressed).toBeVisible()
      const before = await page.getByRole("main").innerText()
      await page.evaluate(() => Object.assign(window, { isSamePage: true }))

      const mend = await cut(page)
      for (const press of [pressed, again(page)]) {
        await press.click()
        await expectSaid(page, when === "before the press" ? OFFLINE : NOT_OPENED)
        await expect(page).toHaveURL(from)
        // A loader that took the page's place gives it back a moment after the address.
        await expect.poll(() => page.getByRole("main").innerText()).toBe(before)
      }
      expect(await page.evaluate(() => "isSamePage" in window)).toBe(true)

      await mend()
      await again(page).click()
      await expect(page).toHaveURL(to)
      await expect(page.getByRole("main")).not.toBeEmpty()
      await expect(again(page)).toHaveCount(0)
    })
  }
}

// FRM-65. A line can go quiet too, and nothing fails then.
test("a page that doesn't come in ten seconds is given up, and one that comes later changes nothing", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "a phone holds the header's links in a menu")
  await page.goto("/shop")
  await waitForStillPage(page)
  const before = await page.getByRole("main").innerText()
  const { promise: isTime, resolve: goOn } = Promise.withResolvers<void>()
  let asked = 0
  await page.route("**/products/apron?_rsc=*", async (route) => {
    if (await route.request().headerValue("next-router-prefetch")) return route.continue()
    asked += 1
    const answer = await route.fetch()
    if (asked === 1) await isTime
    await route.fulfill({ response: answer })
  })
  const pressed = Date.now()
  await page.getByRole("link", { name: /Apron/ }).first().click()
  await expectSaid(page, NOT_OPENED)
  expect(Date.now() - pressed).toBeGreaterThan(9_900)
  expect(Date.now() - pressed).toBeLessThan(12_000)
  goOn()
  await page.waitForTimeout(1_000)
  await expect(page).toHaveURL("/shop")
  expect(await page.getByRole("main").innerText()).toBe(before)

  await again(page).click()
  await expect(page).toHaveURL("/products/apron")
  await expect(again(page)).toHaveCount(0)
})

// FRM-65. What a shopper has left has nothing to say on the page that they read.
test.describe("a page that doesn't come, left for another", () => {
  const mainText = (page: Page) => page.getByRole("main").innerText()

  /** Opens Care notes, and holds back the answer to each page change until it is told to let them go. */
  async function holdAnswers(page: Page) {
    await page.clock.install()
    await page.goto("/care-notes")
    await waitForStillPage(page)
    await page.waitForLoadState("networkidle")
    const before = await mainText(page)
    const { promise: isTime, resolve: goOn } = Promise.withResolvers<void>()
    const asked: string[] = []
    const hold = () =>
      page.route(/[?&]_rsc=/, async (route) => {
        const request = route.request()
        if (await request.headerValue("next-router-prefetch")) return route.continue()
        asked.push(new URL(request.url()).pathname)
        await isTime
        await route.continue()
      })
    return { before, asked, goOn, hold }
  }
  /** Waits out the ten seconds of a press, and then what comes of it. */
  async function giveUp(page: Page) {
    await page.clock.fastForward(10_500)
    await page.waitForTimeout(500)
  }
  async function expectLeftAlone(page: Page, address: string, words: string) {
    await expect(page).toHaveURL(address)
    await expect(again(page)).toHaveCount(0)
    await expect.poll(() => mainText(page)).toBe(words)
  }

  for (const when of ["in time", "late"]) {
    test(`by Back, says nothing, and changes nothing when it comes ${when}`, async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, "a phone holds the header's links in a menu")
      const { before, asked, goOn, hold } = await holdAnswers(page)
      await inHeader(page, "Shop").click()
      const apron = page.getByRole("main").getByRole("link", { name: /Apron/ }).first()
      await expect(apron).toBeVisible()
      await hold()
      await apron.click()
      await expect.poll(() => asked).toEqual(["/products/apron"])
      await page.goBack()
      if (when === "late") {
        await giveUp(page)
        await expectLeftAlone(page, "/care-notes", before)
      }
      goOn()
      await page.waitForTimeout(500)
      await expectLeftAlone(page, "/care-notes", before)
      expect(asked).toEqual(["/products/apron"])
    })

    test(`by Back from its loader, says nothing, and changes nothing when it comes ${when}`, async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, "a phone holds the header's links in a menu")
      const { before, asked, goOn, hold } = await holdAnswers(page)
      await hold()
      await inHeader(page, "Shop").click()
      await expect(page).toHaveURL("/shop")
      await expect(page.locator("main [data-loader]").first()).toBeVisible()
      await page.goBack()
      if (when === "late") {
        await giveUp(page)
        await expectLeftAlone(page, "/care-notes", before)
      }
      goOn()
      await page.waitForTimeout(500)
      await expectLeftAlone(page, "/care-notes", before)
      expect(asked).toEqual(["/shop"])
    })
  }

  test("by a link whose page was fetched ahead, says nothing", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone holds the header's links in a menu")
    const { asked, hold } = await holdAnswers(page)
    await inHeader(page, "Shop").click()
    const apron = page.getByRole("main").getByRole("link", { name: /Apron/ }).first()
    await expect(apron).toBeVisible()
    await page.waitForLoadState("networkidle")
    await hold()
    await apron.click()
    await expect.poll(() => asked).toEqual(["/products/apron"])
    await inHeader(page, "Home").click()
    const title = page.getByRole("heading", { level: 1, name: "Payload Ecommerce Template" })
    await expect(title).toBeVisible()
    await giveUp(page)
    await expect(title).toBeVisible()
    await expectLeftAlone(page, "/", await mainText(page))
    // The case is about a press that asks the store for nothing.
    expect(asked).toEqual(["/products/apron"])
  })

  test("by a link whose page doesn't come either, gives back the page that was read last", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "a phone holds the header's links in a menu")
    const { before, asked, goOn, hold } = await holdAnswers(page)
    await hold()
    await inHeader(page, "Shop").click()
    await expect(page).toHaveURL("/shop")
    // A press of nothing, and the next one on the loader that stands in the page's place.
    await page.getByRole("main").click({ position: { x: 1, y: 1 } })
    await page.clock.fastForward(5_000)
    await page.getByRole("contentinfo").getByRole("link", { name: "Find my order" }).click()
    await expect.poll(() => asked).toEqual(["/shop", "/find-order"])
    await page.clock.fastForward(6_000)
    await page.waitForTimeout(500)
    await expect(again(page)).toHaveCount(0)
    await giveUp(page)
    await expectSaid(page, NOT_OPENED)
    await expect(page).toHaveURL("/care-notes")
    await expect.poll(() => mainText(page)).toBe(before)
    goOn()
    await page.waitForTimeout(500)
    await expect(page).toHaveURL("/care-notes")
    await again(page).click()
    await expect(page).toHaveURL("/find-order")
    await expect(again(page)).toHaveCount(0)
  })
})

// FRM-65. The router keeps what it asked for, answered or not, and at Back it asks for none of it again. So a
// page that never came has to be loaded whole.
test.describe("Back to a page that never came", () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, "the store's router is the same at each width")
  })
  const inMain = (page: Page, name: string | RegExp) =>
    page.getByRole("main").getByRole("link", { name }).first()
  const title = (page: Page, name: string) => page.getByRole("heading", { level: 1, name })
  /** Loses the answer to each page change, or to those of one address. */
  async function lose(page: Page, address = "") {
    await page.waitForLoadState("networkidle")
    await page.route(`**${address || "/**"}?*_rsc=*`, async (route) =>
      (await route.request().headerValue("next-router-prefetch"))
        ? route.fallback()
        : route.abort("connectionreset")
    )
  }
  const mend = (page: Page) => page.unrouteAll({ behavior: "wait" })

  /** Goes from the shop to a product, and asks for the shop again, which doesn't come. */
  async function loseShop(page: Page) {
    await page.goto("/shop")
    await inMain(page, /Apron/).click()
    await expect(title(page, "Apron")).toBeVisible()
    await lose(page)
    await inMain(page, "All products").click()
    await expectSaid(page, NOT_OPENED)
    await expect(page).toHaveURL("/products/apron")
  }

  test("opens it", async ({ page }) => {
    await loseShop(page)
    await mend(page)
    await page.goBack()
    await expect(page).toHaveURL("/shop")
    await expect(title(page, "All pieces")).toBeVisible()
    await expect(again(page)).toHaveCount(0)
  })

  test("says so while the line is still cut, and opens it at Try again", async ({ page }) => {
    await loseShop(page)
    await page.context().setOffline(true)
    await page.goBack()
    await expectSaid(page, OFFLINE)
    await again(page).click()
    await expectSaid(page, OFFLINE)
    await page.context().setOffline(false)
    // The browser thinks that it is online, and would show an error page of its own.
    await page.route("**/shop", (route) => route.abort("connectionreset"))
    await again(page).click()
    await expectSaid(page, NOT_OPENED)
    await mend(page)
    await again(page).click()
    await expect(title(page, "All pieces")).toBeVisible()
    await expect(page).toHaveURL("/shop")
  })

  test("opens it though another link was pressed before it was lost", async ({ page }) => {
    await page.goto("/shop")
    await inMain(page, /Apron/).click()
    await expect(title(page, "Apron")).toBeVisible()
    await page.waitForLoadState("networkidle")
    const { promise: isTime, resolve: goOn } = Promise.withResolvers<void>()
    let lost = 0
    await page.route("**/shop?_rsc=*", async (route) => {
      if (await route.request().headerValue("next-router-prefetch")) return route.fallback()
      await isTime
      await route.abort("connectionreset")
      lost += 1
    })
    await inMain(page, "All products").click()
    await page.getByRole("contentinfo").getByRole("link", { name: "Find my order" }).click()
    await expect(title(page, "Find my order")).toBeVisible()
    goOn()
    await expect.poll(() => lost).toBe(1)
    await mend(page)
    // The loader of the page that was overtaken may be a step of its own.
    await page.goBack()
    if (new URL(page.url()).pathname === "/shop") {
      await expect(title(page, "All pieces")).toBeVisible()
      await page.goBack()
    }
    await expect(title(page, "Apron")).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL("/shop")
    await expect(title(page, "All pieces")).toBeVisible()
  })

  // Each product stands in the folder of them all, which the router asked for anew with the lost one.
  test("opens another page that shares a part with it", async ({ page }) => {
    await page.goto("/shop")
    await inMain(page, /Hoodie/).click()
    await expect(title(page, "Hoodie")).toBeVisible()
    await inMain(page, "All products").click()
    await expect(title(page, "All pieces")).toBeVisible()
    await lose(page)
    await inMain(page, /Apron/).click()
    await expectSaid(page, NOT_OPENED)
    await mend(page)
    await page.goBack()
    await expect(page).toHaveURL("/products/hoodie")
    await expect(title(page, "Hoodie")).toBeVisible()
  })

  test("shows it in its place when its answer comes after all", async ({ page }) => {
    await page.goto("/products/apron")
    await inMain(page, "All products").click()
    await expect(title(page, "All pieces")).toBeVisible()
    await page.waitForLoadState("networkidle")
    await page.evaluate(() => Object.assign(window, { isSamePage: true }))
    const { promise: isTime, resolve: goOn } = Promise.withResolvers<void>()
    const { promise: isThere, resolve: sayItIs } = Promise.withResolvers<void>()
    const asked: string[] = []
    await page.route("**/products/apron*", async (route) => {
      const request = route.request()
      if (await request.headerValue("next-router-prefetch")) return route.fallback()
      asked.push(request.method())
      await (request.method() === "HEAD" ? isThere : isTime)
      await route.continue()
    })
    // A product has no loader, so the list stays until it comes.
    await inMain(page, /Apron/).click()
    await expect.poll(() => asked).toEqual(["GET"])
    await page.goBack()
    // The browser asks whether the store is there, to load the page whole.
    await expect.poll(() => asked).toEqual(["GET", "HEAD"])
    goOn()
    await expect(title(page, "Apron")).toBeVisible()
    sayItIs()
    await page.waitForTimeout(1_000)
    await expect(title(page, "Apron")).toBeVisible()
    await expect(page).toHaveURL("/products/apron")
    expect(await page.evaluate(() => "isSamePage" in window)).toBe(true)
  })

  test("is at once on a page that came, and loads nothing", async ({ page }) => {
    await page.goto("/find-order")
    await inHeader(page, "Shop").click()
    await expect(title(page, "All pieces")).toBeVisible()
    await page.evaluate(() => Object.assign(window, { isSamePage: true }))
    await lose(page)
    await inMain(page, /Apron/).click()
    await expectSaid(page, NOT_OPENED)
    await page.goBack()
    await expect(title(page, "Find my order")).toBeVisible()
    await expect(again(page)).toHaveCount(0)
    expect(await page.evaluate(() => "isSamePage" in window)).toBe(true)
  })
})

// FRM-11 and FRM-65
test.describe("a link pressed offline while another page is on its way", () => {
  /** Opens Care notes, presses a link whose page is held back, and then another once the line is cut. */
  async function pressTwice(page: Page, first: (page: Page) => Promise<unknown>) {
    await page.goto("/care-notes")
    await waitForStillPage(page)
    await page.waitForLoadState("networkidle")
    const before = await page.getByRole("main").innerText()
    const { promise: isTime, resolve: loseIt } = Promise.withResolvers<void>()
    await page.route(/[?&]_rsc=/, async (route) => {
      if (await route.request().headerValue("next-router-prefetch")) return route.fallback()
      await isTime
      await route.abort("connectionreset").catch(() => {})
    })
    await first(page)
    // The first one goes on for ten seconds in a browser that only says that it is offline.
    await page.evaluate(() =>
      Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false })
    )
    const link = page.getByRole("contentinfo").getByRole("link", { name: "Find my order" })
    await link.click()
    await expectSaid(page, OFFLINE)
    loseIt()
    return { before }
  }
  /** Mends the line, and presses what the message is about. */
  async function tryAgain(page: Page) {
    await page.unrouteAll({ behavior: "wait" })
    await page.evaluate(() => delete (navigator as { onLine?: boolean }).onLine)
    await again(page).click()
    await expect(page).toHaveURL("/find-order")
    await expect(page.getByRole("heading", { level: 1, name: "Find my order" })).toBeVisible()
  }

  test("is the one that Try again opens", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone holds the header's links in a menu")
    const { before } = await pressTwice(page, () => inHeader(page, "Account").click())
    await page.waitForTimeout(1_000)
    await expect(page.getByText(OFFLINE)).toBeVisible()
    await expect(page).toHaveURL("/care-notes")
    expect(await page.getByRole("main").innerText()).toBe(before)
    await tryAgain(page)
  })

  test("is so too over the other's loader, and the page that was read comes back", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "a phone holds the header's links in a menu")
    const { before } = await pressTwice(page, async () => {
      await inHeader(page, "Shop").click()
      await expect(page).toHaveURL("/shop")
    })
    await expect(page).toHaveURL("/care-notes")
    await expect.poll(() => page.getByRole("main").innerText()).toBe(before)
    await expect(page.getByText(OFFLINE)).toBeVisible()
    await tryAgain(page)
  })
})

// FRM-11 and DESIGN.md, Toast. The drawing is a phone's.
test.describe("the message that a press came to nothing", () => {
  const status = (page: Page) => page.getByRole("status")
  /** Presses the link of About's opening without a connection. */
  async function pressOffline(page: Page) {
    await openAbout(page)
    await page.context().setOffline(true)
    const link = page.getByRole("main").getByRole("link", { name: "See what’s new" })
    await link.click()
    await expect(status(page)).toHaveText(OFFLINE)
    await waitForStillPage(page)
    return link
  }

  test("stays until Close, and gives back the focus that its button had", async ({ page }) => {
    const link = await pressOffline(page)
    // A message that nobody could read in time told nothing.
    await page.waitForTimeout(7_000)
    await expect(status(page)).toHaveText(OFFLINE)
    await page.getByRole("button", { name: "Close" }).focus()
    await page.keyboard.press("Enter")
    await expect(again(page)).toHaveCount(0)
    await expect(status(page)).toHaveText("")
    await expect(link).toBeFocused()
  })

  test("goes as the page changes, whichever way that comes about", async ({ page }) => {
    const link = await pressOffline(page)
    await page.context().setOffline(false)
    // A press of the link itself, and not of the message's button.
    await link.press("Enter")
    await expect(page).toHaveURL("/shop")
    await expect(page.getByText(OFFLINE)).toHaveCount(0)
  })

  test("goes at Try again, and comes back while the line is cut", async ({ page }) => {
    await pressOffline(page)
    const seen = await page.evaluateHandle(() => {
      const all: string[] = []
      const words = document.querySelector("[role=status]")!
      const box = words.closest("[aria-live=off]")!
      new MutationObserver(() =>
        all.push(box.hasAttribute("data-leaving") ? "leaves" : "stands")
      ).observe(box, { attributes: true, attributeFilter: ["data-leaving"] })
      return all
    })
    await again(page).click()
    await expect.poll(() => seen.jsonValue()).toEqual(["leaves", "stands"])
    await expect(status(page)).toHaveText(OFFLINE)
    // Whoever pressed it by a key can press it again.
    await expect(again(page)).toBeFocused()
  })

  test("is a slip across a phone's column, and as wide as its words in the middle of a laptop's page", async ({
    page,
    isMobile,
  }) => {
    if (isMobile) await page.setViewportSize({ width: 390, height: 844 })
    await pressOffline(page)
    const slip = status(page).locator("xpath=ancestor::*[@aria-live='off']")
    const { width, height } = page.viewportSize()!
    const box = (await slip.boundingBox())!
    if (isMobile) expect(box).toEqual({ x: 20, y: 844 - 20 - 56, width: 350, height: 56 })
    else {
      expect(box.height).toBe(56)
      expect(box.y).toBe(height - 24 - 56)
      expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(1)
      expect(box.width).toBeLessThan(340)
    }
    // It never covers the end of the page.
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }))
    const last = page.getByRole("contentinfo").getByRole("link").last()
    const end = (await last.boundingBox())!
    expect(end.y + end.height).toBeLessThan((await slip.boundingBox())!.y)
    // The buttons stand beside the words, which a screen reader hears alone.
    await expect(status(page).getByRole("button")).toHaveCount(0)
    expect([...(await faultsOf(page)), ...(await storeFaultsOf(page))]).toEqual([])
    const { x, y, width: wide, height: tall } = (await slip.boundingBox())!
    expect([x >= 0, x + wide <= width, y >= 0, y + tall <= height]).not.toContain(false)
  })
})

const menuButton = (page: Page) => page.getByRole("button", { name: "Open menu" })

// Both ways, since what closes the menu on Back hears of the press too.
for (const [way, prepare] of Object.entries(WAYS_BACK)) {
  test(`a link in the open menu keeps the menu open while the line is cut, where Back is ${way}`, async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a laptop's links are in the header")
    await prepare(page)
    await page.goto("/about")
    const menu = await openMenu(page)
    await page.context().setOffline(true)
    await menu.getByRole("link", { name: "All pieces" }).click()
    // By its role, as a screen reader finds it: an open menu hides the rest of the page from one.
    await expect(page.getByRole("status")).toHaveText(OFFLINE)
    await waitForStillPage(page)
    await expect(menu).toBeVisible()
    await expect(page).toHaveURL("/about")
    // Its button is in reach over the menu, and closes nothing.
    await again(page).click()
    await waitForStillPage(page)
    await expect(page.getByRole("status")).toHaveText(OFFLINE)
    await expect(menu).toBeVisible()
    await page.context().setOffline(false)
    await again(page).click()
    await expect(page).toHaveURL("/shop")
  })
}

// FRM-8 and FRM-65. In a browser without a CloseWatcher what is open is a step of the history too.
for (const [way, prepare] of Object.entries(WAYS_BACK)) {
  test(`a page that doesn't come is given up under what was opened over its loader, where Back is ${way}`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "a phone holds the header's links in a menu")
    await prepare(page)
    await page.goto("/care-notes")
    await waitForStillPage(page)
    await page.waitForLoadState("networkidle")
    const before = await page.getByRole("main").innerText()
    const { promise: isTime, resolve: loseIt } = Promise.withResolvers<void>()
    await page.route("**/shop?_rsc=*", async (route) => {
      if (await route.request().headerValue("next-router-prefetch")) return route.fallback()
      await isTime
      await route.abort("connectionreset")
    })
    await inHeader(page, "Shop").click()
    await expect(page).toHaveURL("/shop")
    await page.getByRole("button", { name: /^Cart/ }).click()
    await expect(page.getByRole("dialog", { name: "My Cart" })).toBeVisible()
    loseIt()
    await expect(page.getByText(NOT_OPENED)).toBeVisible()
    await expect(page).toHaveURL("/care-notes")
    await expect.poll(() => page.locator("main").innerText()).toBe(before)
  })
}

// FRM-28 and FRM-29. Every part whose code comes at a press shares lib/on-demand.ts, and the menu is the
// first of them.
test.describe("the menu's code", () => {
  /** Opens About, and answers whatever script is asked for from then on. */
  async function answerScripts(page: Page, answer: (route: Route) => Promise<unknown>) {
    await page.goto("/about")
    await waitForStillPage(page)
    await page.evaluate(() => Object.assign(window, { isSamePage: true }))
    await page.route("**/_next/static/**", answer)
  }
  const isSamePage = (page: Page) => page.evaluate(() => "isSamePage" in window)
  const menu = (page: Page) => page.getByRole("dialog", { name: "Menu" })

  const LOST = `The menu didn’t open. ${CHECK}`

  for (const [when, words, cut] of [
    [
      "before the press",
      OFFLINE,
      async (page: Page) => {
        await answerScripts(page, (route) => route.continue())
        await page.context().setOffline(true)
      },
    ],
    [
      "after the store has answered",
      LOST,
      (page: Page) =>
        answerScripts(page, async (route) => {
          await route.fetch()
          await route.abort("connectionreset")
        }),
    ],
  ] as const) {
    test(`leaves the page as it is when the line is cut ${when}, and opens it once it is back`, async ({
      page,
      isMobile,
    }) => {
      test.skip(!isMobile, "a laptop has no menu")
      await cut(page)
      await menuButton(page).click()
      await expect(page.getByRole("status")).toHaveText(words)
      await expect(menuButton(page)).toBeFocused()
      await expectSaid(page, words)
      await again(page).click()
      await expectSaid(page, words)
      await expect(menuButton(page)).not.toHaveAttribute("aria-busy", "true")
      await expect(menu(page)).toBeHidden()
      expect(await isSamePage(page)).toBe(true)

      await page.unrouteAll({ behavior: "wait" })
      await page.context().setOffline(false)
      await again(page).click()
      await expect(menu(page)).toBeVisible()
      expect(await isSamePage(page)).toBe(true)
      // The words were for a press that has worked since.
      await expect(page.getByRole("status")).toHaveText("")
    })
  }

  // FRM-65
  test("is given up after ten seconds, and opens nothing when it comes later", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a laptop has no menu")
    const { promise: isTime, resolve: goOn } = Promise.withResolvers<void>()
    await answerScripts(page, async (route) => {
      await isTime
      await route.continue()
    })
    const pressed = Date.now()
    await menuButton(page).click()
    await expect(page.getByRole("status")).toHaveText(LOST)
    expect(Date.now() - pressed).toBeGreaterThan(9_900)
    await expect(menuButton(page)).not.toHaveAttribute("aria-busy")
    goOn()
    await page.waitForTimeout(1_000)
    await expect(menu(page)).toBeHidden()
    await again(page).click()
    await expect(menu(page)).toBeVisible()
  })

  test("reloads the page once after a release took it away, and then says so", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a laptop has no menu")
    const gone = new Set<string>()
    await answerScripts(page, (route) => {
      // The files that the page asks for as it loads are there, and the menu's never is.
      const file = route.request().url()
      if (loading && !gone.has(file)) return route.continue()
      gone.add(file)
      return route.fulfill({ status: 404, body: "Not Found" })
    })
    let loading = false
    page.on("framenavigated", () => (loading = true))
    page.on("load", () => (loading = false))

    const loaded = page.waitForEvent("load")
    await menuButton(page).click()
    await loaded
    expect(gone.size).toBeGreaterThan(0)
    expect(await isSamePage(page)).toBe(false)
    await waitForStillPage(page)
    await page.evaluate(() => Object.assign(window, { isSamePage: true }))
    await menuButton(page).click()
    await expect(page.getByRole("status")).toHaveText(LOST)
    expect(await isSamePage(page)).toBe(true)
  })

  // FRM-29 and the menu's row of FRM-64.
  test("keeps its button's pressed look from the press until it is there, on a slow phone", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a laptop has no menu")
    const { promise: arrived, resolve: arrive } = Promise.withResolvers<void>()
    await answerScripts(page, async (route) => {
      await arrived
      await route.continue()
    })
    const icon = await menuButton(page).innerHTML()
    const slow = await page.context().newCDPSession(page)
    await slow.send("Emulation.setCPUThrottlingRate", { rate: 4 })
    const wait = await menuButton(page).evaluate(async (button) => {
      const pressed = performance.now()
      const drawn = new Promise<number>((resolve) => {
        const watch = new MutationObserver(() => {
          if (button.getAttribute("aria-busy") !== "true") return
          watch.disconnect()
          // The frame after the next one starts once that has been drawn.
          requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now())))
        })
        watch.observe(button, { attributes: true })
      })
      ;(button as HTMLButtonElement).click()
      return (await drawn) - pressed
    })
    expect(wait).toBeLessThan(200)
    await slow.send("Emulation.setCPUThrottlingRate", { rate: 1 })
    await expect(menuButton(page)).toHaveCSS("background-color", "rgb(244, 233, 214)")
    await expect(menuButton(page)).toHaveCSS("scale", "0.92")
    expect(await menuButton(page).innerHTML()).toBe(icon)

    arrive()
    await expect(menu(page)).toBeVisible()
    // The open menu hides the button from a screen reader.
    const button = page.getByRole("button", { name: "Open menu", includeHidden: true })
    await expect(button).not.toHaveAttribute("aria-busy")
    await expect(button).toHaveCSS("scale", "none")
  })
})
