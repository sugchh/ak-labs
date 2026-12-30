import { AxeBuilder } from "@axe-core/playwright"
import type { Page } from "@playwright/test"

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
 * fades or moves any more.
 */
export async function waitForStillPage(page: Page) {
  // React shows its late sections together, some 300 ms after the page has loaded. Until then a marker
  // stands in the place of each, and the page is its loader. The section itself waits in a hidden element,
  // which stays for ever when it failed.
  await page.waitForFunction(() => !document.querySelector("template[id^='B:']"))
  // A title can stream in just after its page. A page that never gets one fails axe's own rule.
  await page.waitForFunction(() => document.title !== "", null, { timeout: 5_000 }).catch(() => {})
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

async function overflowFaults(page: Page): Promise<Fault[]> {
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
