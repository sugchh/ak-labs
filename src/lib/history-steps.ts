// The part of close-on-back.ts that has to be there before Next.js's router listens to the history. Chrome calls
// the window's listeners in the order they came, whatever their phase, and the DOM standard those that capture
// before any other. So nothing captures a popstate, and this module is in the first load of every page
// (page-change.tsx), while the rest comes with what opens.

/** Where a step in the history says how many of ours lie over the page, itself included. */
export const STEPS = "overlays"

/** How many of our steps lie under the browser's place in the history. */
export function stepsHere() {
  const state: unknown = history.state
  return typeof state === "object" && state !== null && STEPS in state ? Number(state[STEPS]) : 0
}

/** Who hears of each step in the history before the router does: close-on-back.ts, once something opens. */
export const backListener: { current?: (event: PopStateEvent) => void } = {}

if (typeof window !== "undefined") {
  window.addEventListener("popstate", (event) => backListener.current?.(event))
  // A page that was loaded again with something open starts on its step, with nothing open.
  if (stepsHere() > 0) history.go(-stepsHere())
}
