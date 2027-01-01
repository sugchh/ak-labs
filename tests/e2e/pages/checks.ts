import { AxeBuilder } from "@axe-core/playwright"
import { expect, type Page } from "@playwright/test"

// The automatic checks of every page (DEV-11 and DEV-29): axe with the WCAG 2.2 AA rules, no sideways
// scroll, and forced colours. A fault carries the id of its rule and where it was found. One outside the
// page's main part, as in the header, is the frame's, and its id says so.
export type Fault = { rule: string; where: string[] }

/** The faults of a rule: those in the page's main part, and apart from them the frame's. */
const faultsIn = (rule: string, found: { words: string; inMain: boolean }[]): Fault[] =>
  [
    { rule, where: found.filter(({ inMain }) => inMain).map(({ words }) => words) },
    {
      rule: `frame: ${rule}`,
      where: found.filter(({ inMain }) => !inMain).map(({ words }) => words),
    },
  ].filter(({ where }) => where.length > 0)

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]

/**
 * Waits until a check can read the page: every section has streamed in, its title is there, and nothing
 * fades or moves any more. What a press opens has to be in the page before this is asked, since nothing here
 * knows that it is coming.
 */
export async function waitForStillPage(page: Page) {
  // React shows its late sections together, some 300 ms after the page has loaded. Until then a marker
  // stands in the place of each, and the page is its loader. The section itself waits in a hidden element,
  // which stays for ever when it failed.
  await page.waitForFunction(() => !document.querySelector("template[id^='B:']"))
  // A title can stream in just after its page. A page that never gets one fails axe's own rule.
  await page.waitForFunction(() => document.title !== "", null, { timeout: 5_000 }).catch(() => {})
  // What opens stands in the page for a frame before it moves, and a busy page draws that frame late. Base UI
  // marks it until then, and marks what closes until it has gone.
  await page.waitForFunction(
    () => !document.querySelector("[data-starting-style], [data-ending-style]")
  )
  // axe reads the colours as drawn. A spinner turns for ever, so it is left out.
  await page.evaluate(async () => {
    const ending = document
      .getAnimations()
      .filter((run) => run.effect?.getComputedTiming().endTime !== Infinity)
    await Promise.allSettled(ending.map((run) => run.finished))
  })
}

async function axeFaults(page: Page): Promise<Fault[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
  const found = violations.map(async ({ id, nodes }) => {
    // A place inside a frame, or in a shadow root, starts with the element of the page that holds it.
    const places = await page.evaluate(
      (targets) => targets.map((target) => document.querySelector(target)?.closest("main") != null),
      nodes.map(({ target }) => [target[0]!].flat()[0]!)
    )
    return faultsIn(
      id,
      nodes.map(({ html }, i) => ({ words: html, inMain: places[i]! }))
    )
  })
  return (await Promise.all(found)).flat()
}

export async function overflowFaults(page: Page): Promise<Fault[]> {
  const { over, widest } = await page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement
    const past = [...document.body.querySelectorAll("*")].filter(
      (element) => element.getBoundingClientRect().right > clientWidth + 0.5
    )
    return { over: scrollWidth - clientWidth, widest: past.map((each) => each.outerHTML) }
  })
  return over > 0 ? [{ rule: "sideways-scroll", where: [`${over} px too wide`, ...widest] }] : []
}

/**
 * What a page loses in forced colours, where a browser drops each shadow and draws every background in
 * one colour: the edge of a control that had one, and the line around the control with the focus.
 */
async function forcedColourFaults(page: Page): Promise<Fault[]> {
  const CONTROLS =
    "a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [tabindex='0']"
  await page.evaluate((controls) => {
    const isClear = (colour: string) => /^(transparent|rgba\(.*, 0\))$/.test(colour)
    for (const control of document.querySelectorAll(controls)) {
      const { backgroundColor, boxShadow, borderTopWidth } = getComputedStyle(control)
      const hasEdge =
        !isClear(backgroundColor) || boxShadow !== "none" || parseFloat(borderTopWidth) > 0
      control.toggleAttribute("data-had-edge", hasEdge)
    }
  }, CONTROLS)

  await page.emulateMedia({ forcedColors: "active" })
  // A key press first, so the browser draws the focus as it does for someone at a keyboard.
  await page.keyboard.press("Tab")
  const lost = await page.evaluate((controls) => {
    const drawn = (style: string, width: string) => style !== "none" && parseFloat(width) > 0
    type Found = { words: string; inMain: boolean }[]
    const faults = { edge: [] as Found, focus: [] as Found }
    for (const control of document.querySelectorAll<HTMLElement>(controls)) {
      if (!control.checkVisibility({ visibilityProperty: true }) || control.matches(":disabled")) {
        continue
      }
      const found = { words: control.outerHTML, inMain: control.closest("main") !== null }
      const style = getComputedStyle(control)
      const hasEdge = drawn(style.borderTopStyle, style.borderTopWidth)
      if (control.hasAttribute("data-had-edge") && !hasEdge) faults.edge.push(found)
      control.focus({ preventScroll: true })
      if (document.activeElement !== control) continue
      const focused = getComputedStyle(control)
      if (!drawn(focused.outlineStyle, focused.outlineWidth)) faults.focus.push(found)
    }
    return faults
  }, CONTROLS)
  await page.emulateMedia({ forcedColors: "none" })
  return [
    ...faultsIn("forced-colours-edge", lost.edge),
    ...faultsIn("forced-colours-focus", lost.focus),
  ]
}

/** Every fault that the automatic checks find on the page as it stands. */
export async function faultsOf(page: Page): Promise<Fault[]> {
  await waitForStillPage(page)
  return [
    ...(await axeFaults(page)),
    ...(await overflowFaults(page)),
    ...(await forcedColourFaults(page)),
  ]
}

// What a page in the store's own frame keeps to besides (docs/spec/01-store-frame.md, "Fitting every
// screen"). pages.ts holds each such page to them at both widths, and frame.e2e.spec.ts at six.

/** Opens About, once its links know the address: Next.js puts the marked links in the place of the first. */
export async function openAbout(page: Page) {
  await page.goto("/about")
  await waitForStillPage(page)
  const account = page.getByRole("banner").getByRole("link", { name: /^(Sign in|Account)$/ })
  await expect(account).toBeVisible()
}

/**
 * Opens the menu of the store's own frame, and gives it once it has slid in and takes a press: for 0.4 s after
 * something opens, a press does nothing (FRM-66). Its code comes at the press.
 */
export async function openMenu(page: Page) {
  await page.getByRole("banner").getByRole("button", { name: "Open menu" }).click()
  const menu = page.getByRole("dialog", { name: "Menu" })
  await expect(menu).toBeVisible()
  await Promise.all([waitForStillPage(page), page.waitForTimeout(400)])
  return menu
}

/** Enlarges the text, as a browser's own setting for its size does. */
export async function enlargeText(page: Page, percent: number) {
  await waitForStillPage(page)
  await page.addStyleTag({ content: `html { font-size: ${percent}% !important; }` })
  await page.evaluate(() => document.fonts.ready)
}

/** Everything that a shopper presses and that is less than 44 px tall or wide (FRM-20). */
const shortTargets = (page: Page) =>
  page.evaluate(() => {
    const controls = document.querySelectorAll("a[href], button, input, select, textarea, summary")
    return [...controls].flatMap((control) => {
      // A link in a line of text has a box on each line that it takes.
      const boxes = [...control.getClientRects()]
      // The skip link is one pixel wide until the keyboard reaches it.
      const isShown =
        control.checkVisibility({ visibilityProperty: true }) &&
        boxes.some(({ width }) => width > 1)
      const [height, width] = (["height", "width"] as const).map((side) =>
        Math.max(...boxes.map((box) => box[side]))
      )
      const isShort = height! < 43.9 || (width! < 43.9 && !control.closest("p, li p"))
      return isShown && isShort ? [`${width} x ${height}: ${control.outerHTML}`] : []
    })
  })

/**
 * Every word, price, count, date or order number that stands on two lines (FRM-17): "24 pieces", "5–7 days", "15
 * September 2026" and "AK-1042" too, where their line has room for them. Bold may hold a part of one. A line may
 * end after any other hyphen.
 */
const brokenWords = (page: Page) =>
  page.evaluate(() => {
    const broken: string[] = []
    const MONTHS =
      "January|February|March|April|May|June|July|August|September|October|November|December"
    const NUMBER = "\\d[\\d,]*"
    const COUNTS = new RegExp(
      `${NUMBER}(?:\\s?(?:to|or|[–-])\\s?${NUMBER})?\\s(?:pieces?|days?|(?:${MONTHS})(?:\\s\\d{4})?)\\b|\\b[A-Z]{2,}-\\d+`,
      "g"
    )
    /** The box that the text's line runs through. What stands in the line has one of its own at most. */
    const blockOf = (text: Text) => {
      let box = text.parentElement!
      while (/^inline(-block)?$/.test(getComputedStyle(box).display)) box = box.parentElement!
      return box
    }
    const blocks = new Map<Element, { nodes: Text[]; words: string }>()
    const look = (from: [Node, number], to: [Node, number], word: string, box: Element) => {
      const range = document.createRange()
      range.setStart(...from)
      range.setEnd(...to)
      const boxes = [...range.getClientRects()]
      const lines = new Set(boxes.map(({ bottom }) => Math.round(bottom)))
      const width = boxes.reduce((sum, each) => sum + each.width, 0)
      const room = box.closest("p, li, h1, h2, h3")?.clientWidth ?? Infinity
      if (lines.size > 1 && (!/[\s-]/.test(word) || width <= room)) broken.push(word)
    }
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = texts.nextNode() as Text | null; node; node = texts.nextNode() as Text | null) {
      if (!node.parentElement?.checkVisibility({ visibilityProperty: true })) continue
      for (const { 0: word, index } of node.data.matchAll(/[^\s\u2010-]+/g))
        look([node, index], [node, index + word.length], word, node.parentElement)
      const box = blockOf(node)
      const block = blocks.get(box) ?? { nodes: [], words: "" }
      block.nodes.push(node)
      block.words += node.data
      blocks.set(box, block)
    }
    for (const [box, { nodes, words }] of blocks) {
      /** The text that holds a place of the block's words, and where in it. */
      const at = (place: number, isEnd: boolean): [Node, number] => {
        let left = place
        for (const node of nodes) {
          if (isEnd ? left <= node.length : left < node.length) return [node, left]
          left -= node.length
        }
        throw new Error(`No text holds the place ${place} of "${words}"`)
      }
      for (const { 0: count, index } of words.matchAll(COUNTS))
        look(at(index, false), at(index + count.length, true), count, box)
    }
    return broken
  })

/**
 * Every line of text that runs out of the filled or edged box around it, and each that runs out of what is open
 * over the page, such as the menu. That scrolls up and down alone, so nobody looks for a word beside it.
 */
const escapedLines = (page: Page) =>
  page.evaluate(() => {
    const escaped: string[] = []
    const boxes = "main *, footer *, header *, [role=dialog], [role=dialog] *"
    for (const box of document.querySelectorAll<HTMLElement>(boxes)) {
      const style = getComputedStyle(box)
      const isDrawn =
        style.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(style.borderLeftWidth) > 0
      // A browser gives a box that scrolls one way the same word for the other.
      const isSheet = box.closest("[role=dialog]") !== null && style.overflowX === "auto"
      const { left, right, width } = box.getBoundingClientRect()
      const holdsLines = isSheet || (isDrawn && style.overflowX === "visible")
      if (!holdsLines || style.display === "inline" || !width) continue
      const range = document.createRange()
      range.selectNodeContents(box)
      // The name of a sheet that only a screen reader reads stands 1 px out of it.
      const slack = isSheet ? 1.5 : 0.5
      const isOut = [...range.getClientRects()].some(
        (line) => line.right > right + slack || line.left < left - slack
      )
      if (isOut) escaped.push(box.outerHTML)
    }
    return escaped
  })

/** Every fault of the store's own rules on the page, as it stands and with its text at 200%. */
export async function storeFaultsOf(page: Page): Promise<Fault[]> {
  await waitForStillPage(page)
  const faults = [{ rule: "short-target", where: await shortTargets(page) }]
  for (const percent of [100, 200]) {
    if (percent > 100) await enlargeText(page, percent)
    faults.push(
      { rule: `broken-word at ${percent}%`, where: await brokenWords(page) },
      { rule: `escaped-line at ${percent}%`, where: await escapedLines(page) }
    )
    for (const fault of await overflowFaults(page)) {
      faults.push({ rule: `${fault.rule} at ${percent}%`, where: fault.where })
    }
  }
  return faults.filter(({ where }) => where.length > 0)
}

/**
 * Notes what a screen reader says by itself from now on: each change of a live region that is on the page,
 * one of Next.js's own in a shadow root included.
 */
export async function listen(page: Page) {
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
/** What it has said since, in order. */
export const heard = (page: Page) =>
  page.evaluate(() => (window as unknown as { heard: string[] }).heard)
