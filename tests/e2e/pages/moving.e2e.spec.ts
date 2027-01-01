import type { Locator } from "@playwright/test"

import { expect, signIn, test, WAYS_BACK, type Page } from "../fixtures"
import { enlargeText, heard, listen, openMenu, waitForStillPage } from "./checks"
import { PAGES } from "./pages"

// Moving between pages (docs/spec/01-store-frame.md, FRM-5 to 9): where the focus goes, what a screen
// reader hears, what Back does, and which address opens. Each case runs at a phone's width and a laptop's.

// The menu's code comes at the press that opens it, so these cases have a time limit of their own, with room
// for a busy runner (CODING_STANDARDS.md).
test.describe.configure({ timeout: 90_000 })

const main = (page: Page) => page.getByRole("main")

/** Presses a link by the keyboard. */
async function follow(page: Page, link: ReturnType<Page["getByRole"]>) {
  await link.focus()
  await page.keyboard.press("Enter")
}

/** Changes the page as code does, with Next.js's own router. */
const push = (page: Page, address: string) =>
  page.evaluate(
    (to) =>
      (window as unknown as { next: { router: { push(to: string): void } } }).next.router.push(to),
    address
  )

test.describe("a link to another page", () => {
  test("gives the focus to the page's main part, and a screen reader hears the page's own heading", async ({
    page,
  }) => {
    await listen(page)
    await page.goto("/shop")
    const search = page.getByPlaceholder("Search for products...")
    await expect(search).toBeVisible()

    // From a list to a piece. The link goes with its page.
    await follow(page, main(page).getByRole("link", { name: /Sky Blue Floral Diary/ }))
    await expect(page).toHaveURL("/products/sky-blue-floral-diary")
    await expect(main(page)).toBeFocused()
    await expect.poll(() => heard(page)).toEqual(["Sky Blue Floral Diary"])
    await page.keyboard.press("Tab")
    const back = main(page).getByRole("link", { name: "All products" })
    await expect(back).toBeFocused()

    // And back to the list, which the menu's first link names (FRM-4).
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL("/shop")
    await expect(main(page)).toBeFocused()
    await expect.poll(() => heard(page)).toEqual(["Sky Blue Floral Diary", "All pieces"])
    await expect(page).toHaveTitle("All pieces")
    await page.keyboard.press("Tab")
    await expect(search).toBeFocused()
  })

  test("does so for a category, whose page has the shop's address with a query", async ({
    page,
  }) => {
    await listen(page)
    await page.goto("/shop")
    await follow(page, main(page).getByRole("button", { name: "Textiles" }))
    await expect(page).toHaveURL(/\?category=\d+$/)
    await expect(main(page)).toBeFocused()
    await expect.poll(() => heard(page)).toEqual(["Textiles"])
  })

  // No link leads from one page of this frame to another yet. A category is a page wherever it stands.
  test("does so in the store's own frame", async ({ page }) => {
    await listen(page)
    await page.goto("/about")
    await waitForStillPage(page)
    await push(page, "/about?category=1")
    await expect(main(page)).toBeFocused()
    await expect(main(page)).toHaveCSS("outline-style", "none")
    await expect.poll(() => heard(page)).toEqual(["About the stall"])
    await page.keyboard.press("Tab")
    await expect(main(page).getByRole("link").first()).toBeFocused()
  })

  test("leaves the focus alone where only the query changes, as with a sort", async ({ page }) => {
    await listen(page)
    await page.goto("/shop")
    const search = page.getByPlaceholder("Search for products...")
    await search.focus()
    await push(page, "/shop?sort=-priceInUSD")
    await expect(page).toHaveURL("/shop?sort=-priceInUSD")
    await expect(main(page).getByRole("link").filter({ hasText: "$" }).first()).toContainText(
      "Apron"
    )
    await expect(search).toBeFocused()
    expect(await heard(page)).toEqual([])
  })

  test("takes the focus out of the footer, where the pressed link stays", async ({ page }) => {
    await listen(page)
    await page.goto("/care-notes")
    const footer = page.getByRole("contentinfo")
    await follow(page, footer.getByRole("link", { name: "Find my order" }))
    await expect(page).toHaveURL("/find-order")
    await expect(main(page)).toBeFocused()
    await expect.poll(() => heard(page)).toEqual(["Find my order"])
    expect(await page.evaluate(() => scrollY)).toBe(0)
    await page.keyboard.press("Tab")
    await expect(main(page).getByRole("textbox").first()).toBeFocused()
  })

  test("names the new page alone while its answer is on the way, and again on the way back", async ({
    page,
  }) => {
    await listen(page)
    await page.goto("/products/sky-blue-floral-diary")
    // The list's answer comes late, so its loader stands in for a while.
    let isLate = false
    await page.route(/\/shop\?.*_rsc=/, async (route) => {
      if (route.request().headers()["next-router-prefetch"]) return route.continue()
      isLate = true
      await new Promise((answer) => setTimeout(answer, 1_500))
      await route.continue()
    })
    await follow(page, main(page).getByRole("link", { name: "All products" }))
    await expect(page).toHaveURL("/shop")
    await expect(main(page)).toBeFocused()
    await expect.poll(() => heard(page)).toEqual(["All pieces"])
    expect(isLate).toBe(true)

    // Back is a page change too.
    await page.goBack()
    await expect(page).toHaveURL("/products/sky-blue-floral-diary")
    await expect(main(page)).toBeFocused()
    await expect.poll(() => heard(page)).toEqual(["All pieces", "Sky Blue Floral Diary"])
  })
})

// What a screen reader hears of a page is its heading, so each page has one, and one alone.
for (const { path, as } of PAGES) {
  test(`${path} has a heading of its own`, async ({ page, shopper }) => {
    if (as === "shopper") await signIn(page, shopper)
    await page.goto(path.replace("<theirs>", String(shopper.order)))
    await expect(main(page).getByRole("heading", { level: 1 })).toHaveText(/\S/)
  })
}

// FRM-7
test("Skip to content leaves nothing in the history, so Back leaves the page", async ({ page }) => {
  await page.goto("/care-notes")
  await page.goto("/about")
  await page.mouse.wheel(0, 300)
  await page.keyboard.press("Tab")
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(main(page)).toBeFocused()
  await expect(page).toHaveURL("/about")
  // The page's start stands under the header's row.
  const { y } = (await main(page).boundingBox())!
  expect(y).toBeGreaterThanOrEqual(0)
  expect(y).toBeLessThan(120)
  await page.goBack()
  await expect(page).toHaveURL("/care-notes")
})

// FRM-8. A phone's Back asks the newest CloseWatcher to close where the browser has one, as Chrome on
// Android does, and takes a step back in the history elsewhere, as Safari on an iPhone does.
const BACK: Record<keyof typeof WAYS_BACK, (page: Page) => Promise<unknown>> = {
  "a history step": (page) => page.goBack(),
  // Chrome asks the same of it for Escape on a laptop, unless the page took the key first. So the page
  // never hears of this one.
  "a CloseWatcher": async (page) => {
    await page.evaluate(() => {
      const hide = (event: KeyboardEvent) => event.stopImmediatePropagation()
      window.addEventListener("keydown", hide, { capture: true, once: true })
    })
    await page.keyboard.press("Escape")
  },
}

const buttonIn = (page: Page, name: string | RegExp) => page.getByRole("button", { name })
/** What opens over a page today, in both frames, and a link in each that leads to another page. */
const OVERLAYS = [
  {
    what: "the menu",
    path: "/about",
    opener: (page: Page) => buttonIn(page, "Open menu"),
    title: "Menu",
    link: "Textiles",
    leadsTo: /\/shop\?category=\d+$/,
    // From 1,024 px the header has no menu.
    onLaptop: false,
  },
  {
    what: "the template's menu",
    path: "/care-notes",
    // The template gives it no name.
    opener: (page: Page) => page.locator('[data-slot="sheet-trigger"]').first(),
    title: "My Store",
    link: "Shop",
    leadsTo: "/shop",
    onLaptop: false,
  },
  {
    what: "the template's cart",
    path: "/care-notes",
    opener: (page: Page) => buttonIn(page, /^Cart/),
    title: "My Cart",
    onLaptop: true,
  },
  {
    what: "a dialog",
    path: "/account/addresses",
    opener: (page: Page) => buttonIn(page, "Add a new address"),
    title: "Add a new address",
    onLaptop: true,
  },
] as const

for (const way of ["a history step", "a CloseWatcher"] as const) {
  const [prepare, back] = [WAYS_BACK[way], BACK[way]]
  test.describe(`Back, by ${way}`, () => {
    for (const { what, path, opener, title, onLaptop, ...rest } of OVERLAYS) {
      const link = "link" in rest ? rest : null

      test(`closes ${what} first, and then leaves the page`, async ({
        page,
        isMobile,
        shopper,
      }) => {
        if (!onLaptop) test.skip(!isMobile, "it is a phone's")
        await prepare(page)
        await signIn(page, shopper)
        await page.goto("/find-order")
        await page.goto(path)
        const overlay = page.getByRole("dialog", { name: title })
        const open = async () => {
          await opener(page).focus()
          await page.keyboard.press("Enter")
          await expect(overlay).toBeVisible()
        }

        await open()
        await back(page)
        await expect(overlay).toBeHidden()
        await expect(page).toHaveURL(path)
        await expect(opener(page)).toBeFocused()

        // Closed by hand, it leaves nothing to go back over.
        await open()
        await page.keyboard.press("Escape")
        await expect(overlay).toBeHidden()
        await expect(opener(page)).toBeFocused()
        await page.goBack()
        await expect(page).toHaveURL("/find-order")
      })

      if (!link) continue
      test(`returns to the page that a link in ${what} was pressed on, with no step between`, async ({
        page,
        isMobile,
      }) => {
        if (!onLaptop) test.skip(!isMobile, "it is a phone's")
        await prepare(page)
        await page.goto("/find-order")
        await page.goto(path)
        const overlay = page.getByRole("dialog", { name: title })
        await opener(page).click()
        await overlay.getByRole("link", { name: link.link }).press("Enter")
        await expect(page).toHaveURL(link.leadsTo)
        await expect(overlay).toBeHidden()
        await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)

        await page.goBack()
        await expect(page).toHaveURL(path)
        await expect(overlay).toBeHidden()
        await expect(opener(page)).toBeVisible()
        await page.goBack()
        await expect(page).toHaveURL("/find-order")
      })
    }

    // The page changes in place here, where the two frames above load a page whole.
    test("gives the focus to the page that a link in the menu led to, and keeps the shopper's place", async ({
      page,
      isMobile,
    }) => {
      test.skip(!isMobile, "a laptop has no menu")
      await prepare(page)
      await listen(page)
      await page.goto("/shop")
      await expect(main(page).getByRole("link", { name: /Apron/ })).toBeVisible()
      await page.evaluate(() => scrollTo({ top: 600, behavior: "instant" }))
      const menu = page.getByRole("dialog", { name: "My Store" })
      await page
        .locator('[data-slot="sheet-trigger"]')
        .first()
        .evaluate((each) => each.focus({ preventScroll: true }))
      await page.keyboard.press("Enter")
      await menu.getByRole("link", { name: "Create an account" }).press("Enter")
      await expect(page).toHaveURL("/create-account")
      await expect(menu).toHaveCount(0)
      await expect(main(page)).toBeFocused()
      expect(await heard(page)).toEqual(["Create Account"])
      expect(await page.evaluate(() => scrollY)).toBe(0)
      await page.keyboard.press("Tab")
      await expect(main(page).locator(":focus")).toHaveCount(1)

      await page.goBack()
      await expect(page).toHaveURL("/shop")
      // To a few pixels, since the list's photographs come late.
      await expect
        .poll(
          () => page.evaluate(() => Math.abs(scrollY - 600)),
          "the way from the place it was left at"
        )
        .toBeLessThan(20)
      await expect(main(page)).toBeFocused()
    })
  })
}

test.describe("Back, by a history step", () => {
  const cart = (page: Page) => page.getByRole("dialog", { name: "My Cart" })
  const openCart = async (page: Page) => {
    await buttonIn(page, /^Cart/).click()
    await expect(cart(page)).toBeVisible()
  }

  // As a sheet's own button does: it closes the sheet and asks the router for another page at once.
  test("loses no page change that code starts as it closes something, however late its answer", async ({
    page,
  }) => {
    await WAYS_BACK["a history step"](page)
    await page.route(/\/find-order\?.*_rsc=/, async (route) => {
      await new Promise((answer) => setTimeout(answer, 1_000))
      await route.continue()
    })
    await page.goto("/login")
    await page.goto("/shop")
    await expect(main(page).getByRole("link", { name: /Apron/ })).toBeVisible()
    for (const address of ["/find-order", "/care-notes"]) {
      await openCart(page)
      await cart(page)
        .getByRole("button", { name: "Close" })
        .evaluate((close: HTMLElement, to) => {
          close.click()
          const { next } = window as unknown as { next: { router: { push(to: string): void } } }
          next.router.push(to)
        }, address)
      await expect(page).toHaveURL(address)
      await expect(cart(page)).toBeHidden()
      await expect(main(page)).toBeFocused()
      expect(await page.evaluate(() => scrollY)).toBe(0)
      await page.goBack()
      await expect(page).toHaveURL("/shop")
      await expect(main(page).getByRole("link", { name: /Apron/ })).toBeVisible()
    }
    await page.goBack()
    await expect(page).toHaveURL("/login")
  })

  test("leaves the new page at its top, though the browser comes back to the old one's place first", async ({
    page,
    isMobile,
  }) => {
    if (!isMobile) await page.setViewportSize({ width: 768, height: 900 })
    await WAYS_BACK["a history step"](page)
    await page.goto("/about")
    await waitForStillPage(page)
    await page.evaluate(() => scrollTo({ top: 300, behavior: "instant" }))
    // By script, since the header's row is out of view there, and a press would scroll it back.
    await buttonIn(page, "Open menu").evaluate((button: HTMLElement) => button.click())
    const menu = page.getByRole("dialog", { name: "Menu" })
    await expect(menu).toBeVisible()
    expect(await page.evaluate(() => scrollY)).toBe(300)
    // The router's own order, with nothing to wait for: the address, and then the top.
    await menu.getByRole("button", { name: "Close menu" }).evaluate((close: HTMLElement) => {
      close.click()
      history.pushState(null, "", "/about?page=2")
      scrollTo({ top: 0, behavior: "instant" })
    })
    await expect(page).toHaveURL("/about?page=2")
    await expect(menu).toBeHidden()
    expect(await page.evaluate(() => scrollY)).toBe(0)
  })

  // As a phone does with a tab that it put away for a while.
  test("leaves the page at once after it was loaded again with something open", async ({
    page,
  }) => {
    await WAYS_BACK["a history step"](page)
    await page.goto("/find-order")
    await page.goto("/care-notes")
    await openCart(page)
    await page.reload()
    await expect(main(page).getByRole("heading", { name: "Care notes" })).toBeVisible()
    await expect.poll(() => page.evaluate(() => history.state.overlays ?? 0)).toBe(0)
    await page.goBack()
    await expect(page).toHaveURL("/find-order")
  })
})

/**
 * Moves a finger over the open menu from one point to another, and says where the menu is before it lifts.
 * A drag rests there first, so that only its way counts. A flick is over in a tenth of a second.
 */
async function move(
  page: Page,
  how: "drag" | "flick",
  from: [number, number],
  to: [number, number]
) {
  const screen = await page.context().newCDPSession(page)
  const start = Date.now()
  const FRAME = 16
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x: number, y: number, ms: number) =>
    screen.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      // The finger's own time, whatever the machine's is.
      timestamp: (start + ms) / 1_000,
    })
  await touch("touchStart", ...from, 0)
  const moves = how === "drag" ? 20 : 5
  for (let done = 1; done <= moves; done += 1) {
    const at = (axis: 0 | 1) => from[axis] + ((to[axis] - from[axis]) * done) / moves
    await touch("touchMove", at(0), at(1), done * FRAME)
    await page.waitForTimeout(FRAME)
  }
  const held = await page.getByRole("dialog", { name: "Menu" }).boundingBox()
  await touch("touchEnd", ...to, moves * FRAME + (how === "drag" ? 500 : FRAME))
  return held!
}

// FRM-66. Many people press everything twice, some 0.2 s apart, and the second press lands on whatever has just
// come under the finger. The page's clock stands still in these, so that no slow machine spreads the two.
for (const way of ["a history step", "a CloseWatcher"] as const) {
  test.describe(`right after something opens, where Back is ${way}`, () => {
    const menu = (page: Page) => page.getByRole("dialog", { name: "Menu" })
    const close = (page: Page) => menu(page).getByRole("button", { name: "Close menu" })
    type Place = readonly [x: number, y: number]
    const middleOf = async (each: Locator): Promise<Place> => {
      const { x, y, width, height } = (await each.boundingBox())!
      return [x + width / 2, y + height / 2]
    }
    /** Beside the menu, on the scrim. */
    const beside = async (page: Page): Promise<Place> => {
      const { x, width } = (await menu(page).boundingBox())!
      return [x + width + 20, 500]
    }
    /** Presses a place by a finger on a phone, and by a mouse elsewhere. */
    const press = (page: Page, isMobile: boolean, [x, y]: Place) =>
      isMobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)
    /** Lets the page's clock run on, and then what moves come to its end, which goes by the browser's own. */
    async function pass(page: Page, ms: number) {
      await page.clock.runFor(ms)
      await waitForStillPage(page)
    }

    /** Opens the menu 0.2 s ago by a press, and gives where that was. Its code is there from an earlier press. */
    async function openByPress(page: Page, isMobile: boolean) {
      if (!isMobile) await page.setViewportSize({ width: 768, height: 900 })
      await WAYS_BACK[way](page)
      await page.clock.install()
      await page.goto("/find-order")
      await page.goto("/about")
      await openMenu(page)
      await page.keyboard.press("Escape")
      await expect(menu(page)).toHaveCount(0)
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1_000))
      const place = await middleOf(buttonIn(page, "Open menu"))
      await press(page, isMobile, place)
      await pass(page, 200)
      await expect(menu(page)).toBeVisible()
      return place
    }
    /** Holds that the menu is as it was when it opened. */
    async function expectUntouched(page: Page) {
      await expect(menu(page)).toBeVisible()
      await expect(page).toHaveURL("/about")
      await expect(close(page)).toBeFocused()
    }

    test("a second press does nothing, wherever in the menu it lands", async ({
      page,
      isMobile,
    }) => {
      const same = await openByPress(page, isMobile)
      // There is something in the menu for it to choose.
      const under = ([x, y]: Place) =>
        document.elementFromPoint(x, y)?.closest("a, button")?.localName
      expect(await page.evaluate(under, same)).toMatch(/a|button/)
      const link = await middleOf(menu(page).getByRole("link", { name: "All pieces" }))
      for (const place of [same, link]) {
        await press(page, isMobile, place)
        await pass(page, 50)
        await expectUntouched(page)
      }

      // From then on it counts.
      await pass(page, 100)
      await press(page, isMobile, link)
      await expect(page).toHaveURL("/shop")
    })

    test("a second press on a link doesn't say that the line is cut either", async ({
      page,
      isMobile,
    }) => {
      await openByPress(page, isMobile)
      await page.context().setOffline(true)
      const link = await middleOf(menu(page).getByRole("link", { name: "All pieces" }))
      await press(page, isMobile, link)
      await pass(page, 50)
      await expectUntouched(page)
      await expect(page.getByRole("status")).toBeEmpty()

      await pass(page, 200)
      await press(page, isMobile, link)
      await expect(page.getByRole("status")).toHaveText("You’re offline.")
    })

    test("a press beside the menu does nothing, and after 0.4 s it closes the menu", async ({
      page,
      isMobile,
    }) => {
      await openByPress(page, isMobile)
      await press(page, isMobile, await beside(page))
      await pass(page, 190)
      await expectUntouched(page)

      await pass(page, 20)
      await press(page, isMobile, await beside(page))
      await pass(page, 20)
      await expect(menu(page)).toHaveCount(0)
      await expect(buttonIn(page, "Open menu")).toBeFocused()
      await expect(page).toHaveURL("/about")
    })

    test("a press that begins too soon does nothing either, however late it ends", async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, "a finger that rests is a long press, which presses nothing")
      await openByPress(page, isMobile)
      await page.mouse.move(
        ...(await middleOf(menu(page).getByRole("link", { name: "All pieces" })))
      )
      await page.mouse.down()
      await pass(page, 400)
      await page.mouse.up()
      await pass(page, 20)
      await expectUntouched(page)
    })

    test("a key and Back work at once", async ({ page, isMobile }) => {
      const opener = await openByPress(page, isMobile)
      await page.keyboard.press("Enter")
      await pass(page, 20)
      await expect(menu(page)).toHaveCount(0)

      await page.keyboard.press("Enter")
      await pass(page, 20)
      await expect(menu(page)).toBeVisible()
      // A laptop's browser has no Back that asks a CloseWatcher. Escape does the same there.
      if (isMobile || way === "a history step") await BACK[way](page)
      else await page.keyboard.press("Escape")
      await pass(page, 20)
      await expect(menu(page)).toHaveCount(0)
      await expect(page).toHaveURL("/about")

      // A finger or a mouse opens it here, so the key is no second press of a pair.
      await press(page, isMobile, opener)
      await pass(page, 20)
      await menu(page).getByRole("link", { name: "All pieces" }).focus()
      await page.keyboard.press("Enter")
      await expect(page).toHaveURL("/shop")
    })

    // Interface gap 222. The first key opens the menu, and the second lands on the button that closes it.
    for (const key of ["Enter", "Space"]) {
      test(`a second ${key} does nothing, nor one that is held down, and after 0.4 s it chooses`, async ({
        page,
        isMobile,
      }) => {
        await openByPress(page, isMobile)
        await page.keyboard.press("Escape")
        await pass(page, 20)
        await expect(buttonIn(page, "Open menu")).toBeFocused()

        await page.keyboard.press(key)
        await pass(page, 200)
        await expectUntouched(page)
        await page.keyboard.press(key)
        await pass(page, 20)
        await expectUntouched(page)
        // One that begins too soon is no press either, however late it ends, and a held key repeats itself.
        await page.keyboard.down(key)
        await pass(page, 400)
        await page.keyboard.down(key)
        await page.keyboard.up(key)
        await pass(page, 20)
        await expectUntouched(page)

        await menu(page).getByRole("link", { name: "All pieces" }).focus()
        await page.keyboard.press("Enter")
        await expect(page).toHaveURL("/shop")
      })
    }

    test("a finger drags the menu shut at once", async ({ page, isMobile }) => {
      test.skip(!isMobile, "a laptop has no finger")
      await openByPress(page, isMobile)
      await move(page, "drag", [250, 200], [40, 204])
      await pass(page, 20)
      await expect(menu(page)).toHaveCount(0)
      await expect(page).toHaveURL("/about")
    })

    test("a press reaches the page as soon as the menu starts to close", async ({
      page,
      isMobile,
    }) => {
      const opener = await openByPress(page, isMobile)
      // Something on the page that keeps the focus of a press, where the scrim stands and where the menu does.
      const { width } = (await menu(page).boundingBox())!
      // By its tag, since an open menu hides the page from a screen reader.
      await page.locator("main").evaluate((element, left) => {
        for (const [name, x] of [
          ["under the menu", 20],
          ["beside the menu", left + 5],
        ] as const) {
          const field = document.createElement("input")
          field.setAttribute("aria-label", name)
          Object.assign(field.style, {
            position: "fixed",
            left: `${x}px`,
            top: "300px",
            width: "44px",
          })
          element.append(field)
        }
      }, width)
      // What moves takes a hundred times as long, so the menu is still there after it was closed.
      const slow = await page.context().newCDPSession(page)
      await slow.send("Animation.enable")
      await slow.send("Animation.setPlaybackRate", { playbackRate: 0.01 })
      const reach = async (name: string) => {
        await page.keyboard.press("Escape")
        const field = page.getByLabel(name)
        await press(page, isMobile, await middleOf(field))
        await expect(menu(page)).toHaveCount(1)
        await expect(field).toBeFocused()
        return field
      }
      const field = await reach("beside the menu")
      // It keeps the focus once the menu has gone.
      await slow.send("Animation.setPlaybackRate", { playbackRate: 100 })
      await pass(page, 100)
      await expect(menu(page)).toHaveCount(0)
      await expect(field).toBeFocused()

      await press(page, isMobile, opener)
      await pass(page, 500)
      await slow.send("Animation.setPlaybackRate", { playbackRate: 0.01 })
      await reach("under the menu")
      // The menu's own button too, which opens it again.
      await press(page, isMobile, opener)
      await slow.send("Animation.setPlaybackRate", { playbackRate: 1 })
      await pass(page, 100)
      await expect(menu(page)).toBeVisible()
      await expect(page.locator('[aria-label="Open menu"]')).toHaveAttribute(
        "aria-expanded",
        "true"
      )
    })
  })
}

// FRM-67. The menu is the only sheet of the store's own yet, and every later one is built from the same part.
test.describe("on a phone held sideways, with its text at 200%", () => {
  /** Opens the menu there. */
  async function openSideways(page: Page) {
    await page.setViewportSize({ width: 844, height: 390 })
    await page.goto("/about")
    await enlargeText(page, 200)
    return openMenu(page)
  }

  test("a finger and the keyboard reach the menu's last link", async ({ page, isMobile }) => {
    test.skip(!isMobile, "a laptop has no finger")
    const menu = await openSideways(page)
    const last = menu.getByRole("link").last()
    await expect(last).not.toBeInViewport()
    await expect(async () => {
      await move(page, "drag", [200, 360], [204, 200])
      await expect(last).toBeInViewport({ ratio: 1, timeout: 500 })
    }).toPass()

    const close = menu.getByRole("button", { name: "Close menu" })
    await close.focus()
    await expect(close).toBeInViewport({ ratio: 1 })
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Shift+Tab")
    await expect(last).toBeFocused()
    await expect(last).toBeInViewport({ ratio: 1 })
  })

  test("a sheet whose fixed parts alone are taller than the screen scrolls to its last button", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a laptop has no finger")
    const menu = await openSideways(page)
    // As the foot of the filters, which stands under the part that scrolls.
    await menu.evaluate((sheet) => {
      const foot = document.createElement("div")
      Object.assign(foot.style, { flex: "none", height: "600px", alignContent: "end" })
      foot.append(document.createElement("button"))
      foot.firstElementChild!.append("Show 14 pieces")
      sheet.append(foot)
    })
    const last = menu.getByRole("button", { name: "Show 14 pieces" })
    await expect(last).not.toBeInViewport()
    await expect(async () => {
      await move(page, "drag", [200, 360], [204, 160])
      await expect(last).toBeInViewport({ ratio: 1, timeout: 500 })
    }).toPass()
    // Its own edge is where it was, and the page under it hasn't moved.
    expect((await menu.boundingBox())!.x).toBe(0)
    expect(await page.evaluate(() => scrollY)).toBe(0)
  })
})

// FRM-35
test.describe("a finger", () => {
  test("drags the menu shut, and a short drag lets it come back", async ({ page, isMobile }) => {
    test.skip(!isMobile, "a laptop has no finger")
    await page.goto("/find-order")
    await page.goto("/about")
    const menu = await openMenu(page)
    const x = async () => (await menu.boundingBox())!.x
    expect(await x()).toBe(0)

    // It follows the finger, from a link of its own too, which the drag doesn't press.
    expect((await move(page, "drag", [250, 200], [180, 204])).x).toBeLessThan(-40)
    await expect.poll(x).toBe(0)
    await move(page, "drag", [100, 200], [280, 204])
    await expect.poll(x).toBe(0)
    await expect(menu).toBeVisible()

    await move(page, "drag", [280, 200], [90, 204])
    await expect(menu).toBeHidden()
    await expect(buttonIn(page, "Open menu")).toBeFocused()
    await expect(page).toHaveURL("/about")

    // A flick needs no long way.
    await openMenu(page)
    await move(page, "flick", [250, 200], [130, 204])
    await expect(menu).toBeHidden()
    await page.goBack()
    await expect(page).toHaveURL("/find-order")
  })

  test("still scrolls a menu that is longer than the screen", async ({ page, isMobile }) => {
    test.skip(!isMobile, "a laptop has no finger")
    await page.setViewportSize({ width: 360, height: 400 })
    await page.goto("/about")
    const menu = await openMenu(page)
    await move(page, "flick", [150, 350], [140, 150])
    const rows = menu.getByRole("navigation", { name: "Menu" }).locator("..")
    await expect.poll(() => rows.evaluate((each) => each.scrollTop)).toBeGreaterThan(50)
    expect((await menu.boundingBox())!.x).toBe(0)
  })
})

// FRM-9
test.describe("an address with capital letters", () => {
  for (const [typed, small, heading] of [
    ["/About?from=Menu", "/about?from=Menu", "About the stall"],
    ["/CARE-NOTES", "/care-notes", "Care notes"],
    [
      "/Products/Sky-Blue-Floral-Diary?Colour=Red",
      "/products/sky-blue-floral-diary?Colour=Red",
      "Sky Blue Floral Diary",
    ],
  ] as const) {
    test(`${typed} opens ${small}`, async ({ page }) => {
      const answer = await page.goto(typed)
      expect(answer!.status()).toBe(200)
      expect((await answer!.request().redirectedFrom()!.response())!.status()).toBe(308)
      await expect(page).toHaveURL(small)
      await expect(main(page).getByRole("heading", { name: heading, level: 1 })).toBeVisible()
    })
  }

  test("is mended when code or a link leads there too, with one step in the history", async ({
    page,
  }) => {
    await listen(page)
    await page.goto("/shop")
    await push(page, "/Care-Notes")
    await expect(page).toHaveURL("/care-notes")
    await expect(main(page)).toBeFocused()
    await expect.poll(() => heard(page)).toEqual(["Care notes"])
    await page.goBack()
    await expect(page).toHaveURL("/shop")
  })

  test("stays as it was typed where it names no page", async ({ page }) => {
    for (const address of [
      "/orders/AbC",
      "/api/users/Me",
      "/api/media/file/Loom.webp",
      "/admin/collections/pages/AbC",
      "/_next/static/AbC.js",
      "/Loom.webp",
    ]) {
      const answer = await page.request.get(address, { maxRedirects: 0 })
      expect(answer.headers()["location"] ?? "", address).not.toContain(address.toLowerCase())
      expect(answer.status(), address).not.toBe(308)
    }
  })
})
