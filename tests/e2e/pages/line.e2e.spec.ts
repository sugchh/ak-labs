import type { Route } from "@playwright/test"

import { expect, type Page, test, WAYS_BACK } from "../fixtures"
import { waitForStillPage } from "./checks"

// A press that finds the line cut (docs/spec/01-store-frame.md, "When the line drops or the store fails"):
// before the press, when the browser knows that it is offline, and after the store has acted, when only
// its answer is lost.

// The menu's code comes at the press that opens it, so these cases have a time limit of their own, with room
// for a busy runner (CODING_STANDARDS.md).
test.describe.configure({ timeout: 90_000 })

const OFFLINE = "You're offline. Try again."

/** The words for a lost press. They stand for some seconds, and the template's frame shows one line for all. */
const said = (page: Page) => page.getByText(OFFLINE)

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

// FRM-11. Each press finds the line cut twice, and then finds it back.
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
      const [role, name] = press
      const pressed = page.getByRole(role, { name }).first()
      await expect(pressed).toBeVisible()
      const before = await page.getByRole("main").innerText()
      await page.evaluate(() => Object.assign(window, { isSamePage: true }))

      const mend = await cut(page)
      for (let time = 1; time <= 2; time += 1) {
        // The words for the press before go first, so that these are for this one.
        await expect(said(page)).toBeHidden()
        await pressed.click()
        await expect(said(page)).toBeVisible()
        await expect(page).toHaveURL(from)
        // A loader that took the page's place gives it back a moment after the address.
        await expect.poll(() => page.getByRole("main").innerText()).toBe(before)
      }
      expect(await page.evaluate(() => "isSamePage" in window)).toBe(true)

      await mend()
      await pressed.click()
      await expect(page).toHaveURL(to)
      await expect(page.getByRole("main")).not.toBeEmpty()
    })
  }
}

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
    await menuButton(page).click()
    const menu = page.getByRole("dialog", { name: "Menu" })
    await expect(menu).toBeVisible()
    await page.context().setOffline(true)
    await menu.getByRole("link", { name: "All pieces" }).click()
    // By its role, as a screen reader finds it: an open menu hides the rest of the page from one.
    await expect(page.getByRole("status")).toHaveText(OFFLINE)
    await waitForStillPage(page)
    await expect(menu).toBeVisible()
    await expect(page).toHaveURL("/about")
    await page.context().setOffline(false)
    await menu.getByRole("link", { name: "All pieces" }).click()
    await expect(page).toHaveURL("/shop")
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

  for (const [when, cut] of Object.entries({
    "before the press": async (page: Page) => {
      await answerScripts(page, (route) => route.continue())
      await page.context().setOffline(true)
    },
    "after the store has answered": (page: Page) =>
      answerScripts(page, async (route) => {
        await route.fetch()
        await route.abort("connectionreset")
      }),
  })) {
    test(`leaves the page as it is when the line is cut ${when}, and opens it once it is back`, async ({
      page,
      isMobile,
    }) => {
      test.skip(!isMobile, "a laptop has no menu")
      await cut(page)
      for (let time = 1; time <= 2; time += 1) {
        // The words for the press before go first, so that these are for this one.
        await expect(said(page)).toBeHidden()
        await menuButton(page).click()
        await expect(page.getByRole("status")).toHaveText(OFFLINE)
        await expect(menuButton(page)).toBeFocused()
        await expect(menuButton(page)).not.toHaveAttribute("aria-busy", "true")
      }
      await expect(menu(page)).toBeHidden()
      expect(await isSamePage(page)).toBe(true)

      await page.unrouteAll({ behavior: "wait" })
      await page.context().setOffline(false)
      await menuButton(page).click()
      await expect(menu(page)).toBeVisible()
      expect(await isSamePage(page)).toBe(true)
    })
  }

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
    await expect(page.getByRole("status")).toHaveText(OFFLINE)
    expect(await isSamePage(page)).toBe(true)
  })

  test("shows within 200 ms of the press that it is coming, on a slow phone", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a laptop has no menu")
    const { promise: arrived, resolve: arrive } = Promise.withResolvers<void>()
    await answerScripts(page, async (route) => {
      await arrived
      await route.continue()
    })
    const slow = await page.context().newCDPSession(page)
    await slow.send("Emulation.setCPUThrottlingRate", { rate: 4 })
    const wait = await menuButton(page).evaluate(async (button) => {
      const pressed = performance.now()
      const drawn = new Promise<number>((resolve) => {
        const watch = new MutationObserver(() => {
          if (!button.querySelector('[data-slot="spinner"]')) return
          watch.disconnect()
          // The frame after the next one starts once that has been drawn.
          requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now())))
        })
        watch.observe(button, { childList: true, subtree: true })
      })
      ;(button as HTMLButtonElement).click()
      return (await drawn) - pressed
    })
    expect(wait).toBeLessThan(200)
    await expect(menuButton(page)).toHaveAttribute("aria-busy", "true")
    await slow.send("Emulation.setCPUThrottlingRate", { rate: 1 })

    arrive()
    await expect(menu(page)).toBeVisible()
    await expect(page.locator('[data-slot="spinner"]')).toHaveCount(0)
  })
})
