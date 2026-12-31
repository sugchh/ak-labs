// The part of close-on-back.ts that has to be there before Next.js's router listens to the history. A
// browser calls the window's listeners in the order they came, whatever their phase. So this module is in
// the first load of every page (page-change.tsx), and the rest comes with what opens.

/** Where a step in the history says how many of ours lie over the page, itself included. */
export const STEPS = "overlays"

/** How many of our steps lie under the browser's place in the history. */
export const stepsHere = () =>
  Number((history.state as Record<string, unknown> | null)?.[STEPS] ?? 0)

/** What hears of each step in the history first. */
export const first: { onPopState?: (event: PopStateEvent) => void } = {}

if (typeof window !== "undefined") {
  window.addEventListener("popstate", (event) => first.onPopState?.(event))
  // A page that was loaded again with something open starts on its step, with nothing open.
  if (stepsHere() > 0) history.go(-stepsHere())
}
