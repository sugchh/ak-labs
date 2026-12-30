import { AxeBuilder } from "@axe-core/playwright"
import type { Page } from "@playwright/test"

// The automatic checks of every page (DEV-11 and DEV-29): axe with the WCAG 2.2 AA rules, no sideways
// scroll, and forced colours. Each fault carries the id of its rule and where it was found.
export type Fault = { rule: string; where: string[] }

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]

/** Waits until a check can read the page: its title is there, and nothing fades or moves any more. */
export async function waitForStillPage(page: Page) {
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
  return violations.map(({ id, nodes }) => ({ rule: id, where: nodes.map((node) => node.html) }))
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
  const CONTROLS = "a[href], button, input:not([type=hidden]), select, textarea, [role=button]"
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
    const faults = { edge: [] as string[], focus: [] as string[] }
    for (const control of document.querySelectorAll<HTMLElement>(controls)) {
      if (!control.checkVisibility({ visibilityProperty: true }) || control.matches(":disabled")) {
        continue
      }
      const words = control.outerHTML
      const style = getComputedStyle(control)
      const hasEdge = drawn(style.borderTopStyle, style.borderTopWidth)
      if (control.hasAttribute("data-had-edge") && !hasEdge) faults.edge.push(words)
      control.focus({ preventScroll: true })
      if (document.activeElement !== control) continue
      const focused = getComputedStyle(control)
      if (!drawn(focused.outlineStyle, focused.outlineWidth)) faults.focus.push(words)
    }
    return faults
  }, CONTROLS)
  await page.emulateMedia({ forcedColors: "none" })
  return [
    { rule: "forced-colours-edge", where: lost.edge },
    { rule: "forced-colours-focus", where: lost.focus },
  ].filter(({ where }) => where.length > 0)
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
