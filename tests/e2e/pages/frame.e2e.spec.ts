import { readFileSync } from "node:fs"

import type { Locator } from "@playwright/test"

import { buttonVariants, stepButton } from "@/components/ui/button-variants"

import { expect, signIn, test, WAYS_BACK, type Page } from "../fixtures"
import { enlargeText, faultsOf, openAbout, openMenu, storeFaultsOf } from "./checks"
import { fillHeader, iconsAt } from "./full-header"

// The store's frame around a page (docs/spec/01-store-frame.md): the announcement bar, the header, the
// phone menu and the footer, on About, whose words and links tests/stack/seed.ts writes. The rows of
// pages.ts hold every page in the frame to the automatic checks.

// The menu's code comes at the press that opens it, so these cases have a time limit of their own, with room
// for a busy runner (CODING_STANDARDS.md).
test.describe.configure({ timeout: 90_000 })

const header = (page: Page) => page.getByRole("banner")
const nav = (page: Page) => header(page).getByRole("navigation", { name: "Primary" })
const announcement = (page: Page) => page.getByRole("region", { name: "Announcements" })
const menuButton = (page: Page) => header(page).getByRole("button", { name: "Open menu" })

const linksIn = (scope: Locator) =>
  scope
    .getByRole("link")
    .evaluateAll((links) =>
      links.map((link) => [link.textContent, link.getAttribute("href")] as const)
    )

/** The navigation's box that scrolls sideways. */
const strip = (page: Page) => nav(page).locator("ul").locator("xpath=../..")
/** Scrolls the navigation until its last link is cut in the middle, and gives the place. */
const cutLastLink = (page: Page) =>
  strip(page).evaluate((each) => {
    const links = each.querySelectorAll("a")
    const last = links[links.length - 1]!.getBoundingClientRect()
    each.scrollLeft += last.left + last.width / 2 - each.getBoundingClientRect().right
    return each.scrollLeft
  })

const box = async (part: Locator) => (await part.boundingBox())!

// The settings' links, as the seed writes them: the shop, the four categories but for Art, which has
// nothing for sale, and About.
const SHOP_LINKS = [
  ["All pieces", "/shop"],
  ["Textiles", expect.stringMatching(/^\/shop\?category=\d+$/)],
  ["Home and living", expect.stringMatching(/^\/shop\?category=\d+$/)],
  ["Jewellery", expect.stringMatching(/^\/shop\?category=\d+$/)],
  ["About the stall", "/about"],
]

test.describe("the frame's links", () => {
  test("are the settings', each only while its page exists, with All pieces first", async ({
    page,
    isMobile,
  }) => {
    await openAbout(page)
    if (isMobile) {
      const menu = await openMenu(page)
      expect(await linksIn(menu.getByRole("navigation", { name: "Menu" }))).toEqual(SHOP_LINKS)
      const help = menu.getByRole("region", { name: "Help" })
      expect(await linksIn(help)).toEqual([["Where’s my order?", "/find-order"]])
      await expect(help).toContainText("We answer from 8 am to 8 pm IST, every day.")
      await menu.getByRole("button", { name: "Close menu" }).click()
    } else {
      expect(await linksIn(nav(page))).toEqual(SHOP_LINKS)
    }

    const footer = page.getByRole("contentinfo")
    expect(await linksIn(footer.getByRole("navigation", { name: "Help" }))).toEqual([
      ["Where’s my order?", "/find-order"],
    ])
    expect(await linksIn(footer.getByRole("navigation", { name: "Legal" }))).toEqual([
      ["Care notes", "/care-notes"],
    ])
    await expect(footer).toContainText(/© 20\d\d Nanritam\. GSTIN 19ACZFS8610F1ZG \(SPECTRA\)\./)
    // No step has built the search, Help or the bag yet.
    await expect(header(page).getByRole("link", { name: /^(Search|Help|Bag)/ })).toHaveCount(0)
  })

  // FRM-41: the same address stands in the header, the menu and the footer. A page in the template's
  // frame loads whole on a press, so nothing is fetched ahead for it.
  test("are each fetched ahead once a page, and only within the frame", async ({ page }) => {
    const asked: string[] = []
    page.on("request", (request) => {
      const { "next-router-prefetch": ahead, "next-router-segment-prefetch": part } =
        request.headers()
      if (ahead) asked.push(`${new URL(request.url()).pathname}, ${part ?? "whole"}`)
    })
    await openAbout(page)
    // A link is fetched ahead once it is on the screen, and Next.js asks again as the pointer reaches it.
    const footer = page.getByRole("contentinfo")
    await footer.scrollIntoViewIfNeeded()
    for (const name of ["About the stall", "Where’s my order?"]) {
      await footer.getByRole("link", { name }).hover()
    }
    await expect.poll(() => asked.length).toBeGreaterThan(0)
    await page.waitForLoadState("networkidle")
    expect(asked).toEqual([...new Set(asked)])
    expect(asked.filter((each) => !each.startsWith("/about,"))).toEqual([])
  })
})

test.describe("the page shown", () => {
  test("is marked in the header's row by its weight and an underline, and the mark moves no link", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "below 768 px the links are in the menu")
    await openAbout(page)
    const marked = nav(page).locator('[aria-current="page"]')
    await expect(marked).toHaveText("About the stall")
    await expect(marked).toHaveCSS("font-weight", "700")
    await expect(marked).toHaveCSS("text-decoration-line", "underline")
    await expect(marked).toHaveCSS("text-decoration-thickness", "3px")
    // The width of the words at the weight that they aren't drawn in is kept under them.
    const width = (await box(marked)).width
    await marked.evaluate((link) => link.removeAttribute("aria-current"))
    expect((await box(nav(page).getByRole("link", { name: "About the stall" }))).width).toBeCloseTo(
      width,
      1
    )
  })

  // FRM-34
  test("is marked in the menu as the header's row marks it", async ({ page, isMobile }) => {
    if (!isMobile) await page.setViewportSize({ width: 768, height: 900 })
    await openAbout(page)
    const rows = (await openMenu(page)).getByRole("navigation", { name: "Menu" })
    const marked = rows.locator('[aria-current="page"]')
    await expect(marked).toHaveText("About the stall")
    await expect(marked).toHaveCSS("font-weight", "700")
    await expect(marked).toHaveCSS("text-decoration-line", "underline")
    await expect(marked).toHaveCSS("text-decoration-thickness", "3px")
    const other = rows.getByRole("link", { name: "Textiles" })
    await expect(other).toHaveCSS("font-weight", "600")
    await expect(other).toHaveCSS("text-decoration-line", "none")
  })

  // FRM-34: Safari has only its history to close the menu by, so the press waits there for a step back.
  for (const [way, prepare] of Object.entries(WAYS_BACK)) {
    test(`comes back to its top by a press on its own row in the menu, with ${way}`, async ({
      page,
      isMobile,
    }) => {
      if (!isMobile) await page.setViewportSize({ width: 768, height: 900 })
      await prepare(page)
      await openAbout(page)
      await page.mouse.wheel(0, 900)
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300)
      await page.mouse.wheel(0, -100)
      const menu = await openMenu(page)
      expect(await page.evaluate(() => scrollY)).toBeGreaterThan(300)

      await menu.locator('[aria-current="page"]').click()
      await expect(menu).toBeHidden()
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
      await expect(page).toHaveURL("/about")
    })
  }
})

test.describe("the phone menu", () => {
  test("holds the focus, closes on Escape, on the scrim and on its button, and gives the focus back", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a laptop has no menu")
    await openAbout(page)
    const menu = await openMenu(page)
    const close = menu.getByRole("button", { name: "Close menu" })
    await expect(close).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(menu.locator(":focus")).toHaveCount(1)
    await expect(close).not.toBeFocused()

    const closers = [
      () => page.keyboard.press("Escape"),
      () => page.mouse.click(350, 400),
      () => close.click(),
    ]
    for (const [at, shut] of closers.entries()) {
      if (at > 0) await openMenu(page)
      await shut()
      await expect(menu).toBeHidden()
      await expect(menuButton(page)).toBeFocused()
    }
  })

  // FRM-47 and FRM-54, and the drawing MenuPhone.
  test("floats over the page, comes sooner than it goes, and ends in Help on cloth", async ({
    page,
    isMobile,
  }) => {
    if (!isMobile) await page.setViewportSize({ width: 768, height: 900 })
    await openAbout(page)
    const menu = await openMenu(page)
    await expect(menu).toHaveCSS("box-shadow", /0\.3\) 0px 32px 64px -16px/)
    await expect(menu).toHaveCSS("transition-duration", "0.36s")
    await expect(menu).toHaveCSS("transition-timing-function", /0\.32, 0\.72, 0, 1/)
    const [help, panel] = [await box(menu.getByRole("region", { name: "Help" })), await box(menu)]
    await expect(menu.getByRole("region", { name: "Help" })).toHaveCSS(
      "background-color",
      "rgb(249, 242, 229)"
    )
    expect(help.y + help.height).toBeCloseTo(panel.y + panel.height, 0)
    expect([help.x, help.width]).toEqual([panel.x, panel.width])

    const row = menu.getByRole("link", { name: "Textiles" })
    await row.hover()
    await page.mouse.down()
    await expect(row).toHaveCSS("background-color", "rgb(244, 233, 214)")
    await page.mouse.move(0, 0)
    await page.mouse.up()
    await menu.getByRole("button", { name: "Close menu" }).click()
    await expect(menu).toHaveCSS("transition-duration", "0.24s")
  })

  test("has an edge in forced colours, which take its shadow away", async ({ page, isMobile }) => {
    if (!isMobile) await page.setViewportSize({ width: 768, height: 900 })
    await openAbout(page)
    await page.emulateMedia({ forcedColors: "active" })
    const menu = await openMenu(page)
    await expect(menu).toHaveCSS("border-right-style", "solid")
    await expect(menu).toHaveCSS("border-right-width", /^1(\.5)?px$/)
  })

  test("holds no fault, at the default size, at 200% and in forced colours", async ({
    page,
    isMobile,
  }) => {
    if (!isMobile) await page.setViewportSize({ width: 768, height: 900 })
    await openAbout(page)
    await openMenu(page)
    // The row under the pointer has the colour of one.
    await page.mouse.move(0, 0)
    expect(await faultsOf(page)).toEqual([])
    expect(await storeFaultsOf(page)).toEqual([])
  })

  // FRM-17. The store owner writes the words of its rows, and one may be as long as a heading's.
  test("keeps a long word whole and inside it, at the default size and at 200%", async ({
    page,
    isMobile,
  }) => {
    if (!isMobile) await page.setViewportSize({ width: 768, height: 900 })
    const LONG = "Handembroidered sarees"
    await page.route("/about", async (route) => {
      const answer = await route.fetch()
      const body = (await answer.text()).replaceAll("Jewellery", LONG)
      await route.fulfill({ response: answer, body })
    })
    await openAbout(page)
    const menu = await openMenu(page)
    const row = menu.getByRole("link", { name: LONG })
    await expect(row).toBeVisible()
    expect(await storeFaultsOf(page)).toEqual([])
    const [panel, arrow] = [await box(menu), await box(row.locator("svg"))]
    expect(arrow.x + arrow.width).toBeLessThanOrEqual(panel.x + panel.width - 20)
  })

  // FRM-54. Someone who works by the keyboard waits for nothing to move.
  for (const motion of ["no-preference", "reduce"] as const) {
    test(`is there at once when a key opens it, and gone at once, with ${motion} of motion`, async ({
      page,
      isMobile,
    }) => {
      if (!isMobile) await page.setViewportSize({ width: 768, height: 900 })
      await page.emulateMedia({ reducedMotion: motion })
      await page.addInitScript(() => {
        const moved: string[] = []
        Object.assign(window, { moved })
        addEventListener(
          "transitionrun",
          ({ target }) => {
            const part = (target as HTMLElement).dataset["slot"]
            if (part?.startsWith("sheet-")) moved.push(part)
          },
          true
        )
      })
      /** Which parts of the menu have moved or faded since this was asked last. */
      const moved = () =>
        page.evaluate(() => {
          const each = (window as unknown as { moved: string[] }).moved.splice(0)
          return [...new Set(each)].sort()
        })
      await openAbout(page)
      const menu = page.getByRole("dialog", { name: "Menu" })
      for (const key of ["Enter", "Space"]) {
        await menuButton(page).focus()
        await page.keyboard.press(key)
        await expect(menu.getByRole("button", { name: "Close menu" })).toBeFocused()
        expect((await box(menu)).x).toBe(0)
        await page.keyboard.press("Escape")
        await expect(menu).toHaveCount(0)
        await expect(menuButton(page)).toBeFocused()
        expect(await moved(), key).toEqual([])
      }
      // The button still has the focus that the key gave back to it.
      const menuOfPress = await openMenu(page)
      expect(await moved()).toEqual(["sheet-content", "sheet-overlay"])
      await page.keyboard.press("Escape")
      await expect(menuOfPress).toHaveCount(0)
      expect(await moved()).toEqual(["sheet-content", "sheet-overlay"])
    })
  }

  // The menu's opening is slowed a hundredfold and read at its first frame: it starts off to the side,
  // unless the shopper asked for less motion, when it starts where it rests.
  for (const [motion, starts, place] of [
    ["no-preference", "slides in from the side", /-100%|-\d+px/],
    ["reduce", "fades in where it rests, with less motion asked for", /^(none|0px)$/],
  ] as const) {
    test(starts, async ({ page, isMobile }) => {
      if (!isMobile) await page.setViewportSize({ width: 768, height: 900 })
      await page.emulateMedia({ reducedMotion: motion })
      await openAbout(page)
      const slowed = await page.context().newCDPSession(page)
      await slowed.send("Animation.enable")
      await slowed.send("Animation.setPlaybackRate", { playbackRate: 0.01 })
      await menuButton(page).click()
      const menu = page.getByRole("dialog", { name: "Menu" })
      await menu.waitFor({ state: "attached" })
      // It stands where it starts from for a frame, with nothing under way yet.
      await expect(menu).not.toHaveAttribute("data-starting-style")
      const first = await menu.evaluate((element) => {
        const [opening] = element.getAnimations()
        if (!opening) throw new Error("the menu opened without an animation")
        opening.pause()
        opening.currentTime = 0
        return getComputedStyle(element).translate
      })
      expect(first).toMatch(place)
    })
  }
})

test.describe("the navigation's row", () => {
  // The row's place (DESIGN.md, Header): a strip 12 px from each rule with the menu's button beside the
  // lockup until 1,024 px, its first word on the column line, and then a centred row 8 px from each rule
  // with no menu's button.
  for (const [width, space, isStrip] of [
    [768, 12, true],
    [1023, 12, true],
    [1024, 8, false],
    [1440, 8, false],
  ] as const) {
    test(`at ${width} px stands ${space} px from each rule, ${isStrip ? "a strip beside the menu's button" : "centred, with no menu's button"}`, async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, "the laptop's run sets each width itself")
      await page.setViewportSize({ width, height: 900 })
      await openAbout(page)
      const row = await header(page).evaluate(
        (each) => each.firstElementChild!.firstElementChild!.getBoundingClientRect().bottom
      )
      const links = nav(page).getByRole("link")
      const [first, last] = [await box(links.first()), await box(links.last())]
      const ruleBelow = await nav(page).evaluate(
        (each) =>
          each.getBoundingClientRect().bottom - parseFloat(getComputedStyle(each).borderBottomWidth)
      )
      expect(Math.round(first.y - row)).toBe(space)
      expect(Math.round(ruleBelow - (first.y + first.height))).toBe(space)
      await expect(menuButton(page)).toBeVisible({ visible: isStrip })
      if (isStrip) {
        // The first cell's words, 8 px inside it, start on the page's 32 px column line.
        expect(Math.round(first.x)).toBe(24)
      } else {
        expect(Math.abs(first.x - (width - (last.x + last.width)))).toBeLessThanOrEqual(1)
      }
    })
  }

  // FRM-33
  test("shows at its edge that it scrolls, only where more links lie past it", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "below 768 px the links are in the menu")
    const edges = () => nav(page).locator("[data-more]")
    const names = () =>
      edges().evaluateAll((all) => all.map((each) => each.getAttribute("data-more")))
    await page.setViewportSize({ width: 768, height: 900 })
    await openAbout(page)
    await expect(nav(page).getByRole("link")).toHaveCount(SHOP_LINKS.length)
    expect(await names()).toEqual([])

    await enlargeText(page, 200)
    await expect.poll(names).toEqual(["after"])
    await expect(edges()).toHaveCSS("pointer-events", "none")
    // The mark stands over the strip's end, on the screen's edge.
    const mark = await box(edges())
    expect(mark.x + mark.width).toBeCloseTo(await page.evaluate(() => document.body.clientWidth), 0)
    await nav(page).getByRole("link", { name: "Home and living" }).focus()
    await nav(page)
      .locator("ul")
      .evaluate((list) => (list.parentElement!.parentElement!.scrollLeft = 200))
    await expect.poll(names).toEqual(["before", "after"])
    await nav(page).getByRole("link").last().focus()
    await expect.poll(names).toEqual(["before"])
    await expect(nav(page).getByRole("link").last()).toBeInViewport({ ratio: 1 })

    // From 1,024 px the row wraps onto a second centred line instead.
    await page.setViewportSize({ width: 1024, height: 900 })
    await expect(edges().filter({ visible: true })).toHaveCount(0)
  })

  // The drawing HeaderAndNav: the line under a word is as wide as the word, and its foot 10 px over the link's.
  test("draws a line under the word that a pointer reaches", async ({ page, isMobile }) => {
    test.skip(isMobile, "a finger has no pointer")
    await openAbout(page)
    const link = nav(page).getByRole("link", { name: "Textiles" })
    const line = () =>
      link.evaluate((each) => {
        const { scale, borderTopWidth, bottom, left, right } = getComputedStyle(each, "::before")
        return { scale, high: borderTopWidth, bottom, left, right }
      })
    expect(await line()).toEqual({
      scale: "0 1",
      high: expect.stringMatching(/^1(\.5)?px$/),
      bottom: "10px",
      left: "8px",
      right: "8px",
    })
    await link.hover()
    await expect.poll(async () => (await line()).scale).toMatch(/^(none|1)$/)
    // The page shown has its thicker mark in the same place.
    const marked = nav(page).locator('[aria-current="page"]')
    expect(await marked.evaluate((each) => getComputedStyle(each, "::before").content)).toBe("none")
  })

  // Chrome scrolls a link in that is wholly out of view, and leaves one that is half out as it stands.
  for (const [how, reach] of [
    ["Tab", (page: Page) => page.keyboard.press("Tab")],
    ["a script", (page: Page) => nav(page).getByRole("link").last().focus()],
  ] as const) {
    test(`brings a link that is cut at its edge in whole, when the focus comes by ${how}`, async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, "below 768 px the links are in the menu")
      await page.setViewportSize({ width: 768, height: 900 })
      await openAbout(page)
      await enlargeText(page, 200)
      const links = nav(page).getByRole("link")
      // The keyboard is on the link before it.
      await links.nth(-2).focus()
      await page.keyboard.press("Shift+Tab")
      await page.keyboard.press("Tab")
      await cutLastLink(page)
      const scrolled = await page.evaluate(() => window.scrollY)

      await reach(page)
      await expect(links.last()).toBeFocused()
      const last = await box(links.last())
      expect(last.x + last.width).toBeLessThanOrEqual(768)
      await expect(nav(page).locator('[data-more="after"]')).toHaveCount(0)
      expect(await page.evaluate(() => window.scrollY)).toBe(scrolled)
    })
  }

  test("stays where it is under a mouse that presses a link cut at its edge", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "below 768 px the links are in the menu")
    await page.setViewportSize({ width: 768, height: 900 })
    await openAbout(page)
    await enlargeText(page, 200)
    const at = await cutLastLink(page)
    const last = nav(page).getByRole("link").last()
    const { x, y, height } = await box(last)
    await page.mouse.move(x + 20, y + height / 2)
    await page.mouse.down()
    await expect(last).toBeFocused()
    expect(await strip(page).evaluate((each) => each.scrollLeft)).toBe(at)
    await page.mouse.up()
  })
})

// DESIGN.md's front matter gives each part of the frame its size, and theme.test.ts its colours, type and
// corners.
test("the frame's parts have the sizes that DESIGN.md gives them", async ({ page, isMobile }) => {
  const design = readFileSync("DESIGN.md", "utf8")
  const sizeOf = (part: string) => {
    const block = new RegExp(`^  ${part}:\\n((?:    .*\\n)+)`, "m").exec(design)?.[1]
    const size = /^    (?:height|size): "(.+)"$/m.exec(block ?? "")?.[1]
    const step = /^\{spacing\.(\d+)\}$/.exec(size ?? "")?.[1]
    return parseFloat(step ? new RegExp(`^  "${step}": "(.+)"$`, "m").exec(design)![1]! : size!)
  }
  await openAbout(page)
  const row = header(page).locator(":scope > div > div > div").first()
  const lockup = header(page).getByRole("link", { name: "artisankatha, home" })
  const parts: Record<string, Locator> = {
    "header-icon": header(page).getByRole("link", { name: "Sign in" }),
    ...(isMobile
      ? { "header-phone": row }
      : {
          "announcement-bar": announcement(page),
          "header-mark": lockup.locator("svg"),
          "header-nav-link": nav(page).getByRole("link").first(),
        }),
  }
  for (const [part, drawn] of Object.entries(parts)) {
    expect((await box(drawn)).height, part).toBe(sizeOf(part))
  }
})

// FRM-74. The page's margin at each width, and the height of the row over its rule, as they are drawn.
test.describe("the header's icons, once every page exists", () => {
  const icon = (page: Page, name: string) => header(page).getByRole("link", { name, exact: true })
  const wordOf = (page: Page, name: string) => icon(page, name).getByText(name, { exact: true })

  const expectWorded = async (page: Page, width: number, margin: number, high: number) => {
    await page.setViewportSize({ width, height: 844 })
    await openAbout(page)
    await fillHeader(page)

    const names = await header(page)
      .locator("a:has(svg.lucide):visible")
      .evaluateAll((links) => links.map((link) => link.getAttribute("aria-label")))
    expect(names).toEqual(iconsAt(width))
    const tops = new Set<number>()
    let end = 0
    for (const name of iconsAt(width)) {
      const [button, word] = [await box(icon(page, name)), await box(wordOf(page, name))]
      // Its word is whole inside its button, and no button lies over another.
      expect(word.x, name).toBeGreaterThanOrEqual(button.x)
      expect(word.x + word.width, name).toBeLessThanOrEqual(button.x + button.width)
      expect([button.width, button.height], name).toEqual([width < 768 ? 52 : 64, 52])
      expect(button.x, name).toBeGreaterThanOrEqual(end)
      end = button.x + button.width
      tops.add(button.y)
    }
    expect(tops.size).toBe(1)
    const row = header(page).locator(":scope > div > div").first()
    expect((await box(row)).height).toBe(high + 1)
    // The bag itself is drawn 3 of Lucide's 24 in from its box.
    const bag = await box(icon(page, "Bag").locator("svg"))
    expect(Math.abs(bag.x + bag.width - 22 / 8 - (width - margin))).toBeLessThan(4)
  }
  const TITLE = "have their words under them, in one row that ends on the page's edge"
  for (const width of [360, 390]) {
    test(`${TITLE}, at ${width} px`, async ({ page, isMobile }) => {
      test.skip(!isMobile, "a phone's width")
      await expectWorded(page, width, 20, 56)
    })
  }
  for (const [width, margin] of [
    [768, 32],
    [1024, 40],
    [1280, 40],
    [1440, 64],
  ] as const) {
    test(`${TITLE}, at ${width} px`, async ({ page, isMobile }) => {
      test.skip(isMobile, "a tablet's width, or a laptop's")
      await expectWorded(page, width, margin, 76)
    })
  }

  test("lose their words together where one has no room, and keep their names", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a laptop has the room")
    await page.setViewportSize({ width: 390, height: 844 })
    await openAbout(page)
    await fillHeader(page)
    await enlargeText(page, 200)
    for (const name of iconsAt(390)) {
      await expect(icon(page, name)).toBeVisible()
      await expect(wordOf(page, name)).toBeHidden()
      expect((await box(icon(page, name).locator("svg"))).width, name).toBe(48)
    }
    expect(await storeFaultsOf(page)).toEqual([])
  })

  // The words go before the row breaks, and the row before a word is cut, at every size between.
  test("never run into one another as the text grows", async ({ page, isMobile }) => {
    const widths = isMobile ? [360, 390, 430] : [768, 1024, 1280, 1440]
    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 })
      await openAbout(page)
      await fillHeader(page)
      for (let percent = 100; percent <= 200; percent += 10) {
        await enlargeText(page, percent)
        const shown = await header(page)
          .locator("a:has(svg.lucide):visible")
          .evaluateAll((links) =>
            links.map((link) => {
              const word = link.lastElementChild!
              const [button, words] = [link.getBoundingClientRect(), word.getBoundingClientRect()]
              return {
                isWorded: words.width > 0,
                isWhole: words.width <= button.width,
                top: button.top,
              }
            })
          )
        const at = `${width} px at ${percent}%`
        expect(new Set(shown.map(({ isWorded }) => isWorded)).size, at).toBe(1)
        expect(
          shown.every(({ isWhole }) => isWhole),
          at
        ).toBe(true)
        // While the words show, the row keeps its one line.
        if (shown[0]!.isWorded) {
          const lockup = await box(header(page).getByRole("link", { name: "artisankatha, home" }))
          expect(Math.abs(lockup.y + lockup.height / 2 - shown[0]!.top), at).toBeLessThan(52)
        }
      }
    }
  })
})

test.describe("the announcement bar", () => {
  test("shows its sentences side by side, and one under the other on a phone", async ({
    page,
    isMobile,
  }) => {
    await openAbout(page)
    const sentences = announcement(page).getByRole("paragraph")
    await expect(sentences).toHaveText([
      "Cash on delivery on orders up to ₹5,000",
      "Free delivery from ₹1,500",
    ])
    const [first, second] = [await box(sentences.first()), await box(sentences.last())]
    if (isMobile) expect(second.y).toBeGreaterThanOrEqual(first.y + first.height - 1)
    else expect(Math.abs(second.y - first.y)).toBeLessThan(1)
  })

  // FRM-19
  test("gives its room to the page on a screen less than 400 px tall", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "nobody turns a laptop")
    await openAbout(page)
    await page.setViewportSize({ width: 740, height: 400 })
    await expect(announcement(page)).toBeVisible()
    await page.setViewportSize({ width: 740, height: 399 })
    await expect(announcement(page)).toBeHidden()
    expect((await box(menuButton(page))).y).toBeLessThan(20)
  })
})

// A page of a later step says what it is by a mark of its own, which the frame reads.
test.describe("the frame gives way", () => {
  const mark = (page: Page, name: string) =>
    page.getByRole("main").evaluate((main, attribute) => {
      main.append(Object.assign(document.createElement("div"), { textContent: "The page" }))
      main.lastElementChild!.setAttribute(attribute, "")
    }, name)

  test("to the checkout, whose header leads nowhere by accident", async ({ page }) => {
    await openAbout(page)
    await expect(page.getByText("Secure checkout")).toBeHidden()
    await mark(page, "data-checkout")
    await expect(page.getByText("Secure checkout")).toBeAttached()
    await expect(header(page).locator("svg.lucide-lock")).toBeVisible()
    await expect(header(page).getByRole("link", { name: "artisankatha, home" })).toBeVisible()
    for (const part of [
      announcement(page),
      nav(page),
      menuButton(page),
      header(page).getByRole("link", { name: "Sign in" }),
      page.getByRole("contentinfo"),
    ]) {
      await expect(part).toBeHidden()
    }
  })

  // ErrorLaptop and ErrorPhone draw the bar over the header.
  test("in nothing to an error page, which has the whole frame round it", async ({ page }) => {
    await openAbout(page)
    await mark(page, "data-route-error")
    await expect(announcement(page)).toBeVisible()
    await expect(page.getByRole("contentinfo")).toBeVisible()
  })
})

test.describe("every screen", () => {
  const expectFit = async (page: Page, width: number) => {
    await page.setViewportSize({ width, height: 900 })
    await openAbout(page)
    expect(await storeFaultsOf(page)).toEqual([])
  }
  for (const width of [360, 390]) {
    test(`fits the page at ${width} px, and with its text at 200%`, async ({ page, isMobile }) => {
      test.skip(!isMobile, "a phone's width")
      await expectFit(page, width)
    })
  }
  for (const width of [768, 1024, 1280, 1440]) {
    test(`fits the page at ${width} px, and with its text at 200%`, async ({ page, isMobile }) => {
      test.skip(isMobile, "a tablet's width, or a laptop's")
      await expectFit(page, width)
    })
  }

  // FRM-17: a heading's words are set smaller before one of them breaks.
  test("keeps a long word of a heading whole at 200%, and leaves a short one its size", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a laptop has room for the longest word")
    await openAbout(page)
    const [long, short] = ["Handembroidered tablecloths", "Cast metal"].map((name) =>
      page.getByRole("heading", { name }).locator("span").first()
    ) as [Locator, Locator]
    const size = (part: Locator) =>
      part.evaluate((each) => parseFloat(getComputedStyle(each).fontSize))
    expect(await size(long)).toBe(24)
    await enlargeText(page, 200)
    expect(await size(short)).toBe(48)
    expect(await size(long)).toBeLessThan(40)
    expect(await size(long)).toBeGreaterThan(30)
  })

  // FRM-21
  test("holds running text to about 70 characters a line", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone is narrower")
    await openAbout(page)
    const words = page.getByText("Each piece comes from a workshop")
    expect((await box(words)).width).toBe(31 * 16)
    const lines = await words.evaluate((paragraph) => {
      const byLine = new Map<number, number>()
      const texts = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)
      for (let node = texts.nextNode() as Text; node; node = texts.nextNode() as Text) {
        for (let at = 0; at < node.length; at += 1) {
          const range = document.createRange()
          range.setStart(node, at)
          range.setEnd(node, at + 1)
          const line = Math.round(range.getBoundingClientRect().bottom)
          byLine.set(line, (byLine.get(line) ?? 0) + 1)
        }
      }
      return [...byLine.values()]
    })
    expect(Math.max(...lines)).toBeGreaterThanOrEqual(62)
    expect(Math.max(...lines)).toBeLessThanOrEqual(78)
  })

  // FRM-22 and FRM-38
  test("breaks an email address before its @ alone, and a phone number nowhere, at 200%", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a laptop has room for both")
    await openAbout(page)
    await enlargeText(page, 200)
    const [name, host] = ["asha.of.the.stall", "@example.com"].map((half) =>
      page.getByRole("main").getByText(half, { exact: true })
    ) as [Locator, Locator]
    expect((await box(host)).y).toBeGreaterThan((await box(name)).y)
    const line = 2 * 25
    for (const whole of [name, host]) expect((await box(whole)).height).toBeLessThan(line * 1.1)
    for (const phone of await page.getByRole("main").getByText("+91 98765 43210").all()) {
      expect(await phone.evaluate((each) => each.getClientRects().length)).toBe(1)
    }
  })

  // FRM-38
  test("puts a notice's words under its icon at 200%, and keeps its side padding", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a laptop has room for both")
    await openAbout(page)
    const notice = page.getByRole("note")
    const [icon, words] = [notice.locator("svg"), notice.locator("p")]
    expect((await box(words)).x).toBeGreaterThan((await box(icon)).x + 20)
    await enlargeText(page, 200)
    expect((await box(words)).y).toBeGreaterThan((await box(icon)).y + 40)
    expect((await box(words)).x).toBeCloseTo((await box(icon)).x, 0)
    await expect(notice).toHaveCSS("padding-left", "16px")
  })
})

test.describe("a phone's own screen", () => {
  // FRM-23
  test("is told that the page reaches its edges, and makes no link of a plain number", async ({
    page,
  }) => {
    await openAbout(page)
    const says = (name: string) => page.locator(`meta[name="${name}"]`)
    await expect(says("viewport")).toHaveAttribute("content", /viewport-fit=cover/)
    await expect(says("format-detection")).toHaveAttribute("content", "telephone=no")
  })

  // A page that still has the template's frame.
  test("makes no phone link of a plain number on an order", async ({ page, shopper }) => {
    await signIn(page, shopper)
    await page.goto(`/orders/${shopper.order}`)
    await expect(page.locator('meta[name="format-detection"]')).toHaveAttribute(
      "content",
      "telephone=no"
    )
  })

  test("keeps the header clear of its camera when it is held sideways", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a laptop's screen has no such corners")
    await openAbout(page)
    const screen = await page.context().newCDPSession(page)
    await screen.send("Emulation.setSafeAreaInsetsOverride", {
      insets: { top: 0, left: 59, right: 59, bottom: 21 },
    })
    await page.setViewportSize({ width: 740, height: 360 })
    expect((await box(menuButton(page))).x).toBeGreaterThanOrEqual(59)
    const account = await box(header(page).getByRole("link", { name: "Sign in" }))
    expect(account.x + account.width).toBeLessThanOrEqual(740 - 59)
    const close = (await openMenu(page)).getByRole("link", { name: "artisankatha, home" })
    expect((await box(close)).x).toBeGreaterThanOrEqual(59)
  })
})

test.describe("the account's mark", () => {
  // The browser asks as the page starts to load, and the header's script takes that answer.
  for (const who of ["a visitor", "a signed-in shopper"] as const) {
    test(`needs one question to the store, asked before the page's scripts run, for ${who}`, async ({
      page,
      shopper,
    }) => {
      if (who === "a signed-in shopper") await signIn(page, shopper)
      const asked: string[] = []
      page.on("request", (request) => {
        if (request.url().includes("/api/users/me")) asked.push(request.resourceType())
      })
      await page.route("**/*.js", async (route) => {
        await expect.poll(() => asked).toHaveLength(1)
        await route.continue()
      })
      await openAbout(page)
      const name = who === "a visitor" ? "Sign in" : "Account"
      await expect(header(page).getByRole("link", { name })).toBeVisible()
      await page.waitForLoadState("networkidle")
      expect(asked).toHaveLength(1)
    })
  }

  // At Back a browser takes whatever it kept, and so would name the shopper who signed out since.
  test("is asked for again at Back, after a sign-out and after a sign-in", async ({
    browser,
    shopper,
  }) => {
    // A browser of its own, since a route, which the tests' others have, switches off what a browser keeps.
    const page = await (await browser.newContext()).newPage()
    const mark = (name: string) => header(page).getByRole("link", { name })
    await signIn(page, shopper)
    await openAbout(page)
    await expect(mark("Account")).toBeVisible()
    await page.goto("/care-notes")
    await expect(await page.request.post("/api/users/logout")).toBeOK()
    await page.goBack()
    await expect(page).toHaveURL("/about")
    await expect(mark("Sign in")).toBeVisible()
    await page.goto("/care-notes")
    await signIn(page, shopper)
    await page.goBack()
    await expect(mark("Account")).toBeVisible()
  })

  // FRM-26: the seed's shoppers have no name, so the store marks theirs with a tick.
  test("is a tick at the icon's shoulder that leaves the head in view, in the header and in the menu", async ({
    page,
    shopper,
    isMobile,
  }) => {
    await signIn(page, shopper)
    await openAbout(page)
    const link = header(page).getByRole("link", { name: "Account" })
    await expect(link).toHaveAttribute("href", "/account")
    const expectAtShoulder = async (mark: Locator) => {
      const icon = await box(mark.locator("svg.lucide-user-round"))
      const tick = await box(mark.locator('[data-slot="account-tick"]'))
      expect(tick.width).toBe(16)
      // Lucide draws the head as a circle of 5 round (12, 8) of its 24, in a line 1.75 wide. The icon is
      // 22 px in the header and 24 in the menu.
      const unit = icon.width / 24
      const head = {
        x: icon.x + 12 * unit,
        y: icon.y + 8 * unit,
        radius: (5 + 1.75 / 2) * unit,
      }
      const apart = Math.hypot(tick.x + 8 - head.x, tick.y + 8 - head.y)
      expect(apart).toBeGreaterThan(head.radius + 8)
      // At the shoulder: over the end of the body's line at the icon's right foot.
      expect(tick.x).toBeLessThan(icon.x + 20 * unit)
      expect(tick.y + tick.height).toBeGreaterThan(icon.y + 21 * unit)
    }
    await expectAtShoulder(link)
    if (isMobile) {
      const row = (await openMenu(page)).getByRole("link", { name: /^Your account/ })
      await expect(row).toContainText("Your orders, addresses and details")
      await expectAtShoulder(row)
    }
  })
})

test.describe("the store's buttons", () => {
  /** A button of the design in the page, for a part that no page of today holds. */
  const add = (page: Page, name: string, classes: string, off?: "disabled" | "aria-disabled") =>
    page.getByRole("main").evaluate(
      (main, [label, className, attribute]) => {
        const button = Object.assign(document.createElement("button"), {
          textContent: label,
          className,
        })
        if (attribute) button.setAttribute(attribute, "true")
        main.prepend(button)
      },
      [name, classes, off] as const
    )
  const look = (page: Page, name: string) =>
    page.getByRole("button", { name, exact: true }).evaluate((button) => {
      const { color, borderTopColor, borderTopStyle } = getComputedStyle(button)
      return { color, edge: `${borderTopStyle} ${borderTopColor}` }
    })

  // FRM-37
  for (const variant of ["primary", "outline", "link"] as const) {
    test(`look off in forced colours while they are off: ${variant}`, async ({ page }) => {
      await openAbout(page)
      await page.emulateMedia({ forcedColors: "active" })
      const off = await page.evaluate(() => {
        const sample = Object.assign(document.createElement("i"), { style: "color: GrayText" })
        document.body.append(sample)
        const { color } = getComputedStyle(sample)
        sample.remove()
        return color
      })
      await add(page, "On", buttonVariants({ variant }))
      await add(page, "Off", buttonVariants({ variant }), "disabled")
      await add(page, "Waiting", buttonVariants({ variant }), "aria-disabled")
      expect((await look(page, "On")).color).not.toBe(off)
      for (const name of ["Off", "Waiting"]) {
        expect(await look(page, name), name).toEqual({ color: off, edge: `solid ${off}` })
      }
    })
  }

  // FRM-37: a finger has no hover, so the press alone has to show.
  test("change colour under a press, minus and plus too", async ({ page, isMobile }) => {
    test.skip(!isMobile, "a mouse has coloured them before the press")
    await openAbout(page)
    await add(page, "Plus", stepButton)
    const plus = page.getByRole("button", { name: "Plus", exact: true })
    await expect(plus).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
    await plus.hover()
    await page.mouse.down()
    await expect(plus).toHaveCSS("background-color", "rgb(244, 233, 214)")
    await page.mouse.up()
    await expect(plus).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
  })
})

// FRM-44 and FRM-41
test("the page is in English and in the store's two typefaces, with its links in running text bold", async ({
  page,
}) => {
  const fonts: string[] = []
  page.on("request", (request) => {
    if (request.resourceType() === "font") fonts.push(new URL(request.url()).pathname)
  })
  await openAbout(page)
  await expect(page.locator("html")).toHaveAttribute("lang", "en-IN")
  await page.getByRole("contentinfo").scrollIntoViewIfNeeded()
  await page.evaluate(() => document.fonts.ready)
  expect(fonts).toHaveLength(2)
  expect(new Set(fonts).size).toBe(2)
  await expect(page.locator("body")).toHaveCSS("font-family", /^ui, /)
  await expect(page.getByText("Phir milenge!")).toHaveCSS("font-family", /^chalk, /)

  const link = page.getByRole("main").getByRole("link", { name: "care notes" })
  await expect(link).toHaveCSS("font-weight", "700")
  await expect(link).toHaveCSS("text-decoration-line", "underline")
})

// FRM-52 and FRM-53
test("the trail and the footer's links answer a press, and the way back leans the way it goes", async ({
  page,
  isMobile,
}) => {
  await openAbout(page)
  const pressed = async (link: Locator) => {
    await link.hover()
    await page.mouse.down()
    const line = await link.evaluate((each) => {
      const { textDecorationLine, textDecorationThickness } = getComputedStyle(each)
      return `${textDecorationLine} ${textDecorationThickness}`
    })
    await page.mouse.move(0, 0)
    await page.mouse.up()
    return line
  }
  const trail = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link")
  const footer = page.getByRole("contentinfo")
  expect(await pressed(trail)).toBe("underline 2px")
  for (const link of [
    footer.getByRole("navigation", { name: "The stall" }).getByRole("link").first(),
    footer.getByRole("navigation", { name: "Legal" }).getByRole("link").first(),
  ]) {
    expect(await pressed(link)).toBe("underline 2px")
  }

  // A narrow window with a mouse has the phone's trail. A phone has no pointer, and no lean.
  await page.setViewportSize({ width: 390, height: 844 })
  await trail.hover()
  await expect(trail.locator("svg")).toHaveCSS("translate", isMobile ? "none" : "-4px")
})

// FRM-62
test("on a page shorter than the screen the footer's top shows", async ({ page, isMobile }) => {
  for (const [width, height] of isMobile
    ? [
        [360, 740],
        [390, 844],
      ]
    : [
        [768, 1024],
        [1024, 768],
        [1440, 900],
      ]) {
    await page.setViewportSize({ width: width!, height: height! })
    await openAbout(page)
    await page
      .getByRole("main")
      .evaluate((main) => main.replaceChildren(document.createElement("p")))
    const top = (await box(page.getByRole("contentinfo"))).y
    expect(height! - top, `${width} px`).toBeGreaterThanOrEqual(48)
    expect(height! - top, `${width} px`).toBeLessThanOrEqual(80)
  }
})

test("the store's icons answer, for the page and for the whole site", async ({ page }) => {
  await openAbout(page)
  const named = await page
    .locator('link[rel~="icon"], link[rel="apple-touch-icon"], meta[property="og:image"]')
    .evaluateAll((all) =>
      all.map((each) => each.getAttribute("href") ?? each.getAttribute("content"))
    )
  expect(named).toHaveLength(4)
  for (const address of [...named, "/favicon.ico"]) {
    const answer = await page.request.get(address!)
    expect(answer.status(), address!).toBe(200)
    expect(answer.headers()["content-type"], address!).toMatch(/^image\//)
  }
})

test("Skip to content comes first, and takes the keyboard past the header", async ({ page }) => {
  await openAbout(page)
  await page.keyboard.press("Tab")
  const skip = page.getByRole("link", { name: "Skip to content" })
  await expect(skip).toBeFocused()
  expect((await box(skip)).height).toBeGreaterThanOrEqual(44)
  await expect(skip).toHaveCSS("outline", "2px solid rgb(255, 251, 244)")
  await expect(skip).toHaveCSS("box-shadow", "rgba(34, 28, 22, 0.35) 0px 8px 20px 0px")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("main")).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(
    page.getByRole("main").getByRole("link", { name: /^(Back to )?Home$/ })
  ).toBeFocused()
})

// The footer's year is the one that the page was drawn in, so no copy is kept longer than a day.
test("the page is drawn again after a day at the latest", async ({ page }) => {
  const answer = await page.goto("/about")
  expect(answer!.headers()["cache-control"]).toMatch(/s-maxage=86400/)
})
