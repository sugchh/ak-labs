import { expect, test, type Page } from "../fixtures"

// Moving between pages (docs/spec/01-store-frame.md, FRM-5 to 9): where the focus goes, what a screen
// reader hears, what Back does, and which address opens. Each case runs at a phone's width and a laptop's.

const main = (page: Page) => page.getByRole("main")

/**
 * Notes what a screen reader says by itself from now on: each change of a live region that is on the page,
 * one of Next.js's own in a shadow root included.
 */
async function listen(page: Page) {
  await page.addInitScript(() => {
    const heard: string[] = []
    Object.assign(window, { heard })
    const LIVE = "[aria-live]:not([aria-live=off]), [role=alert], [role=status]"
    const follow = (root: Node) => {
      const observer = new MutationObserver((changes) => {
        for (const { target, addedNodes } of changes) {
          for (const node of addedNodes)
            if (node instanceof Element && node.shadowRoot) follow(node.shadowRoot)
          const element = target instanceof Element ? target : target.parentElement
          const region = element?.closest(LIVE)
          const words = region?.checkVisibility() && region.textContent?.trim()
          if (words && heard.at(-1) !== words) heard.push(words)
        }
      })
      observer.observe(root, { subtree: true, childList: true, characterData: true })
    }
    follow(document)
  })
}
const heard = (page: Page) => page.evaluate(() => (window as unknown as { heard: string[] }).heard)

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

    // And back to the list.
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL("/shop")
    await expect(main(page)).toBeFocused()
    await expect.poll(() => heard(page)).toEqual(["Sky Blue Floral Diary", "Shop"])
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
    await expect.poll(() => heard(page)).toEqual(["Shop"])
    expect(isLate).toBe(true)

    // Back is a page change too.
    await page.goBack()
    await expect(page).toHaveURL("/products/sky-blue-floral-diary")
    await expect(main(page)).toBeFocused()
    await expect.poll(() => heard(page)).toEqual(["Shop", "Sky Blue Floral Diary"])
  })
})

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
const WAYS = {
  "a history step": {
    /** Makes the browser one that goes this way. */
    prepare: (page: Page) =>
      page.addInitScript(() => delete (window as { CloseWatcher?: unknown }).CloseWatcher),
    back: async (page: Page) => void (await page.goBack()),
  },
  "a CloseWatcher": {
    prepare: () => Promise.resolve(),
    // Chrome asks the same of it for Escape on a laptop, unless the page took the key first. So the page
    // never hears of this one.
    back: async (page: Page) => {
      await page.evaluate(() => {
        const hide = (event: KeyboardEvent) => event.stopImmediatePropagation()
        window.addEventListener("keydown", hide, { capture: true, once: true })
      })
      await page.keyboard.press("Escape")
    },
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

for (const [way, { prepare, back }] of Object.entries(WAYS)) {
  test.describe(`Back, by ${way}`, () => {
    for (const { what, path, opener, title, onLaptop, ...rest } of OVERLAYS) {
      const link = "link" in rest ? rest : null

      test(`closes ${what} first, and then leaves the page`, async ({
        page,
        isMobile,
        shopper: { email, password },
      }) => {
        if (!onLaptop) test.skip(!isMobile, "it is a phone's")
        await prepare(page)
        expect(await page.request.post("/api/users/login", { data: { email, password } })).toBeOK()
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

        await page.goBack()
        await expect(page).toHaveURL(path)
        await expect(overlay).toBeHidden()
        await expect(opener(page)).toBeVisible()
        await page.goBack()
        await expect(page).toHaveURL("/find-order")
      })
    }
  })
}
