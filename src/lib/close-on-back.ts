import { useEffect, useEffectEvent } from "react"

import { first, STEPS, stepsHere } from "@/lib/history-steps"

// Back closes what is open on top before it leaves the page. Chrome tells a CloseWatcher of a phone's Back.
// A browser without one, such as Safari, knows only its history, so there each thing that opens adds a step
// over the page, at the page's own address, and Back takes the step away. Closed any other way, the step is
// taken back at once, so the history never holds a step that shows nothing.

declare global {
  interface Window {
    // TypeScript doesn't know it yet.
    CloseWatcher?: new () => { onclose: (() => void) | null; destroy: () => void }
  }
}

/** What is open, the lowest first. */
const open: { close: () => void }[] = []
/** How many of our steps lie under the browser's place in the history. */
let steps = 0
/** The address of the page under them. */
let page = ""
/** Whether the browser is on its way back over some, which takes it a moment. */
let isGoingBack = false
/** What waits for the page itself, with none of our steps over it. */
const waiting: (() => void)[] = []

function goBack(count: number) {
  isGoingBack = true
  history.go(-count)
}

/** Brings the history in line with what is open. */
function settle() {
  if (isGoingBack) return
  if (open.length < steps) return goBack(steps - open.length)
  while (steps < open.length) {
    // The page stays where it is under a step, so the browser has no place to bring back.
    history.scrollRestoration = "manual"
    steps += 1
    page = location.href
    history.pushState({ ...history.state, [STEPS]: steps }, "")
  }
}

/** Does something that leaves the page, from the page itself, so that no step is left behind. */
function leave(go: () => void) {
  if (steps === 0 && !isGoingBack) return go()
  waiting.push(go)
  if (!isGoingBack) goBack(steps)
}

function onPopState(event: PopStateEvent) {
  const were = steps
  steps = stepsHere()
  isGoingBack = false
  // The router has nothing to draw, and would drop the page change that it is at work on.
  if (were > 0 && location.href === page) event.stopImmediatePropagation()
  while (open.length > steps) open.pop()!.close()
  if (steps > 0) page = location.href
  else history.scrollRestoration = "auto"
  if (steps > 0 && waiting.length > 0) return goBack(steps)
  for (const go of waiting.splice(0)) go()
  // Forward leads to a step with nothing open any more, so it leads nowhere.
  settle()
}

/** A link in what is open is pressed again once the page itself is there to be left. */
function onPress(event: MouseEvent) {
  const link = event.target instanceof Element && event.target.closest("a")
  if (!link || (steps === 0 && !isGoingBack)) return
  const { button, metaKey, ctrlKey, shiftKey, altKey } = event
  const opensElsewhere = button !== 0 || metaKey || ctrlKey || shiftKey || altKey || link.target
  // An address such as tel: leaves the page where it is.
  if (opensElsewhere || !link.protocol.startsWith("http")) return
  event.preventDefault()
  event.stopImmediatePropagation()
  leave(() => link.click())
}

let isListening = false
/** Starts with the first thing that opens, and stays: each part does nothing while no step is there. */
function listen() {
  if (isListening) return
  isListening = true
  first.onPopState = onPopState
  // On the window and in the capture phase, so before React.
  window.addEventListener("click", onPress, true)
  for (const name of ["pushState", "replaceState"] as const) {
    const write = history[name].bind(history)
    history[name] = (state, unused, address) => {
      const isMoving = address && new URL(address, location.href).href !== location.href
      if (isMoving) return leave(() => write(state, unused, address))
      // The router writes what it knows of a page again now and then, without our mark.
      const kept = name === "replaceState" && { [STEPS]: stepsHere() }
      write({ ...state, ...kept }, unused, address)
    }
  }
}

/**
 * Closes what is open on top of the page when the shopper goes back, by a phone's button or its swipe.
 * `hasWatcher` is for a part that makes its own CloseWatcher, as Base UI's Drawer does on Android.
 */
export function useCloseOnBack(
  isOpen: boolean,
  close: () => void,
  { hasWatcher = false }: { hasWatcher?: boolean } = {}
) {
  const onBack = useEffectEvent(close)
  useEffect(() => {
    if (!isOpen) return
    if (window.CloseWatcher) {
      if (hasWatcher) return
      const watcher = new window.CloseWatcher()
      watcher.onclose = () => onBack()
      return () => watcher.destroy()
    }
    listen()
    const overlay = { close: () => onBack() }
    open.push(overlay)
    // Once every effect has run, so that what closes as another opens hands its step on.
    queueMicrotask(settle)
    return () => {
      const at = open.indexOf(overlay)
      if (at >= 0) open.splice(at, 1)
      queueMicrotask(settle)
    }
  }, [isOpen, hasWatcher])
}
