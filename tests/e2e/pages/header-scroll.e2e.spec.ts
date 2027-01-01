import { expect, test, type Page } from "../fixtures"
import {
  enlargeText,
  openAbout as openPage,
  openMenu,
  overflowFaults,
  waitForStillPage,
} from "./checks"
import { fillHeader } from "./full-header"
import type { Locator } from "@playwright/test"

// The header's top row leaves on the way down the page and comes back alone on the way up. The whole
// header stands at the page's top.
const ROW = "body > header > div > div"
const headerRow = (page: Page) => page.locator(ROW).first()

const nav = (page: Page) =>
  page.getByRole("banner").getByRole("navigation", { name: "Primary", includeHidden: true })

/** The box's top, once it has stopped moving. */
async function expectTop(box: Locator, top: number) {
  await expect.poll(async () => Math.round((await box.boundingBox())!.y)).toBe(top)
}

const height = async (box: Locator) => (await box.boundingBox())!.height

async function openAbout(page: Page) {
  await openPage(page)
  await page.mouse.move(200, 400)
}

/** Scrolls half the page down, past there first and a little back up, so that a pinned row is in view. */
async function scrollHalfway(page: Page) {
  for (const past of [60, 0]) {
    await page.evaluate((more) => {
      const half = (document.documentElement.scrollHeight - window.innerHeight) / 2
      window.scrollTo({ top: half + more, behavior: "instant" })
      // The row's island hears of the scroll in the next frame.
      return new Promise((drawn) => requestAnimationFrame(() => requestAnimationFrame(drawn)))
    }, past)
  }
  await waitForStillPage(page)
}

/** The room the root keeps free at the top of the screen, as the browser computes it. */
const scrollPaddingTop = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingTop)

test("the header's row leaves on the way down, comes back alone on the way up, and the page's top has the whole header", async ({
  page,
  isMobile,
}) => {
  await openAbout(page)
  const row = headerRow(page)
  const main = page.getByRole("main")
  const rowHeight = await height(row)
  const top = (await row.boundingBox())!.y
  const headerEnd = (await main.boundingBox())!.y

  // The row holds the top of the screen until the whole header has scrolled by, so nothing is
  // ever left open between the announcement and the navigation.
  await page.mouse.wheel(0, top + 10)
  await expectTop(row, 0)
  await page.mouse.wheel(0, headerEnd - top - 20)
  await expectTop(main, 10)
  await expectTop(row, 0)

  // Then it leaves, and stays away all the way down.
  await page.mouse.wheel(0, 200)
  await expectTop(row, -rowHeight)
  await page.mouse.wheel(0, 600)
  await expectTop(row, -rowHeight)

  // A little way up brings the row alone. The navigation stays off the screen.
  await page.mouse.wheel(0, -40)
  await expectTop(row, 0)
  if (!isMobile) {
    const strip = (await nav(page).boundingBox())!
    expect(strip.y + strip.height).toBeLessThanOrEqual(0)
  }
  await page.mouse.wheel(0, 100)
  await expectTop(row, -rowHeight)

  // At the page's top everything is where it was, by a jump from below or scrolled there.
  await page.evaluate(() => window.scrollTo(0, 0))
  await expectTop(row, top)
  await page.mouse.wheel(0, 900)
  await expectTop(row, -rowHeight)
  await page.mouse.wheel(0, -5000)
  await expectTop(row, top)
  await expectTop(main, headerEnd)
})

test("the header's row comes back for the keyboard, and stays while a control in it has the focus", async ({
  page,
}) => {
  await openAbout(page)
  const row = headerRow(page)
  const rowHeight = await height(row)
  await page.mouse.wheel(0, 900)
  await expectTop(row, -rowHeight)
  const account = page.getByRole("banner").getByRole("link", { name: "Sign in" })
  await page.keyboard.press("Tab")
  await account.focus()
  await expectTop(row, 0)
  // Where the focus went back in by a press of the mouse, the row doesn't stay for it.
  await page.mouse.wheel(0, 200)
  await expectTop(row, 0)
  await page.keyboard.press("Tab")
  await page.mouse.wheel(0, 200)
  await expectTop(row, -rowHeight)
})

// FRM-73: a thumb that rests on the page shakes it a little.
test("a scroll of less than 6 px neither hides the header's row nor brings it back", async ({
  page,
}) => {
  await openAbout(page)
  const row = headerRow(page)
  const rowHeight = await height(row)
  const scrollBy = async (down: number) => {
    const at = await page.evaluate(() => window.scrollY)
    await page.evaluate((to) => window.scrollTo({ top: to, behavior: "instant" }), at + down)
    // The row's island hears of the scroll in the next frame, and draws the row in the one after.
    await page.evaluate(
      () => new Promise((drawn) => requestAnimationFrame(() => requestAnimationFrame(drawn)))
    )
    await waitForStillPage(page)
  }
  await scrollBy(700)
  await expectTop(row, -rowHeight)
  await scrollBy(-5)
  await expectTop(row, -rowHeight)
  await scrollBy(4)
  await scrollBy(-5)
  await expectTop(row, 0)
  await scrollBy(5)
  await expectTop(row, 0)
  await scrollBy(1)
  await expectTop(row, -rowHeight)
})

// FRM-73: the next page opens at its top, after a press from far down the last one.
test("at the page's top the header is whole at once, and nothing in it slides", async ({
  page,
}) => {
  await openAbout(page)
  const row = headerRow(page)
  const top = (await row.boundingBox())!.y
  await page.mouse.wheel(0, 900)
  await expectTop(row, -(await height(row)))
  const moved = await row.evaluate(async (each) => {
    const seen = new Set<string>()
    each.addEventListener("transitionrun", () => seen.add("a transition ran"))
    window.scrollTo({ top: 0, behavior: "instant" })
    for (let frame = 0; frame < 20; frame += 1) {
      await new Promise(requestAnimationFrame)
      if (frame > 1) seen.add(`${Math.round(each.getBoundingClientRect().top)}`)
    }
    return [...seen]
  })
  expect(moved).toEqual([`${top}`])
})

// The checkout says what it is by a mark of its own (step 10), and its ways to Help and back to the bag
// never leave a shopper who is paying.
test("the checkout's row stays on the way down", async ({ page }) => {
  await openAbout(page)
  await page.getByRole("main").evaluate((main) => main.setAttribute("data-checkout", ""))
  const row = headerRow(page)
  await page.mouse.wheel(0, 700)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300)
  await expectTop(row, 0)
})

test("under reduced motion the header's row fades where it stands, and lets a press through to the page", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openAbout(page)
  const row = headerRow(page)
  await page.mouse.wheel(0, 900)
  await expect(row).toHaveCSS("opacity", "0")
  await expectTop(row, 0)
  expect(
    await page.evaluate(() => Boolean(document.elementFromPoint(200, 20)?.closest("header")))
  ).toBe(false)
  await page.mouse.wheel(0, -40)
  await expect(row).toHaveCSS("opacity", "1")
})

test("the page under the header's row takes every press, at the page's top and scrolled", async ({
  page,
}) => {
  await openAbout(page)
  // The row sticks inside a taller box whose foot lies over the page (shell-islands.tsx).
  const covered = () =>
    page.evaluate(() => {
      const [row] = document.querySelectorAll("body > header > div > div")
      const under = row!.getBoundingClientRect().bottom
      const pin = row!.parentElement!
      return [2, 40, 80, 120].filter((down) => {
        const hit = document.elementFromPoint(200, under + down)
        return hit === pin || hit === row
      })
    })
  expect(await covered()).toEqual([])
  await page.mouse.wheel(0, 700)
  await page.mouse.wheel(0, -40)
  await expectTop(headerRow(page), 0)
  expect(await covered()).toEqual([])
})

// The row is pinned only while it keeps the lines it is drawn with and the screen is at least 30 em tall,
// both read in the root's em, so enlarged text raises them (theme.css). Where it isn't, the header scrolls
// with the page, and the root keeps its 1 em alone at the top.
test("the header scrolls with the page where its row can't keep its lines or the screen is short", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "the laptop's run sets each screen itself")
  const row = headerRow(page)
  for (const { width, height, percent, pinned } of [
    { width: 360, height: 740, percent: 200, pinned: false },
    { width: 1024, height: 768, percent: 150, pinned: false },
    { width: 740, height: 360, percent: 100, pinned: false },
    { width: 390, height: 844, percent: 125, pinned: true },
  ]) {
    await test.step(`${width} × ${height} at ${percent} %`, async () => {
      await page.setViewportSize({ width, height })
      await openAbout(page)
      await enlargeText(page, percent)
      await scrollHalfway(page)
      const box = (await row.boundingBox())!
      const em = (16 * percent) / 100
      if (pinned) {
        expect(box.y).toBe(0)
        expect(await scrollPaddingTop(page)).toBe(`${Math.round(box.height) + em}px`)
      } else {
        expect(box.y + box.height).toBeLessThanOrEqual(0)
        expect(await scrollPaddingTop(page)).toBe(`${em}px`)
      }
      expect(await overflowFaults(page)).toEqual([])
    })
  }
})

// The gate's widths are what the row needs with about an em to spare. So at the largest text that each still
// pins, its height is the room that the root keeps for it. The search, Help, the wishlist and the bag stand
// in until steps 4, 7 and 10, and a part that is added without its need raised fails here.
test("at the largest text size the gate pins it at, the row keeps the lines it is drawn with", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "the laptop's run sets each screen itself")
  const row = headerRow(page)
  for (const { width, needs } of [
    { width: 360, needs: 18.5 },
    { width: 768, needs: 32.5 },
    { width: 1024, needs: 47.5 },
    { width: 1440, needs: 50.5 },
  ]) {
    // Just inside the need: 0.1 % below the size at which the width meets it.
    const percent = Math.floor((width / (needs * 16)) * 1000 - 1) / 10
    await test.step(`${width} px and ${percent} %`, async () => {
      await page.setViewportSize({ width, height: 1200 })
      await openAbout(page)
      await fillHeader(page)
      await enlargeText(page, percent)
      await scrollHalfway(page)
      const box = (await row.boundingBox())!
      expect(box.y).toBe(0)
      const em = (16 * percent) / 100
      expect(parseFloat(await scrollPaddingTop(page))).toBeCloseTo(box.height + em, 0)
    })
  }
})

// The menu opens over a scrolled page with the row drawn in its place under the scrim, and the scroll lock
// moves nothing. The filters, the sort and the bag's drawer join it with their steps.
test("opening the menu leaves the pinned row where it was", async ({ page, isMobile }) => {
  test.skip(!isMobile, "a laptop has no menu")
  // The menu's code comes at the press.
  test.setTimeout(90_000)
  await openAbout(page)
  await scrollHalfway(page)
  const row = headerRow(page)
  const before = (await row.boundingBox())!
  expect(before.y).toBe(0)
  await openMenu(page)
  await expect(row).toBeVisible()
  expect(await row.boundingBox()).toEqual(before)
})

/** The controls that stand entirely behind the row as the keyboard walks through the page, there and back. */
async function focusedBehindRow(page: Page) {
  const behind = new Set<string>()
  let forward = 0
  for (const key of ["Tab", "Shift+Tab"]) {
    await page.evaluate((isForward) => {
      const walked = [...document.querySelectorAll<HTMLElement>("[data-walked]")]
      const last = walked.sort(
        (a, b) => Number(b.dataset["walked"]) - Number(a.dataset["walked"])
      )[0]
      for (const control of walked) control.removeAttribute("data-walked")
      if (isForward) {
        // From the top of the page, wherever the focus was: a blur leaves Chromium's starting point for Tab
        // where the focus stood, so the walk starts from a mark at the body's start that takes no tab.
        window.scrollTo(0, 0)
        const start = document.createElement("span")
        start.tabIndex = -1
        document.body.prepend(start)
        start.focus({ preventScroll: true })
        start.remove()
      } else {
        last?.setAttribute("data-walked", "")
        last?.focus()
      }
    }, key === "Tab")
    let walked = 0
    for (; walked < 400; walked += 1) {
      await page.keyboard.press(key)
      const focus = await page.evaluate(
        ({ step, selector }) => {
          const control = document.activeElement
          // The walk ends when the focus leaves the page or comes round to a control it has seen.
          if (!(control instanceof HTMLElement) || control === document.body) return null
          if (control.hasAttribute("data-walked")) return null
          control.setAttribute("data-walked", String(step))
          const box = control.getBoundingClientRect()
          const row = document.querySelector(selector)!
          const drawn = document.elementFromPoint(
            box.left + box.width / 2,
            box.top + box.height / 2
          )
          return {
            name: control.getAttribute("aria-label") ?? control.innerText.trim(),
            isBehind:
              !row.contains(control) &&
              box.bottom <= row.getBoundingClientRect().bottom + 0.5 &&
              !(drawn && control.contains(drawn)),
          }
        },
        { step: walked, selector: ROW }
      )
      if (!focus) break
      if (focus.isBehind) behind.add(focus.name)
    }
    // Each walk ran: through the page, and back over at least half of it.
    if (key === "Tab") forward = walked
    expect(walked, key).toBeGreaterThan(key === "Tab" ? 10 : forward / 2)
  }
  return [...behind]
}

// WCAG 2.2, 2.4.11: the root's top scroll padding keeps the row's height free.
test("no focused control is entirely behind the pinned row, at any size of the text", async ({
  page,
}) => {
  for (const percent of [100, 150, 200]) {
    await test.step(`at ${percent} %`, async () => {
      await openAbout(page)
      await enlargeText(page, percent)
      expect(await focusedBehindRow(page)).toEqual([])
    })
  }
})
