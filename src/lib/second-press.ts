import { useLayoutEffect } from "react"

import { pressGuard } from "@/lib/link-press"

// The second press of a pair. Many people press everything twice, and the second press lands on whatever has
// just come under the finger: a link of the menu, or the scrim, which closes what the first press opened. So
// for a moment after something opens a press does nothing, wherever it lands. A drag is no press, and a key
// or a phone's Back counts at once.

/** For how long after something opens a press does nothing. */
const PAUSE_MS = 400

/** When what is open on top came, in the page's own time. */
let openedAt = -Infinity
/** Whether the press that is under way began before the pause was over. It is one press, however long it takes. */
let hasBegunTooSoon = false

const isInPause = (event: Event) => event.timeStamp < openedAt + PAUSE_MS
/** A key's press is a click that counts none, and so is one by a script. */
const isTooSoon = (press: MouseEvent) => press.detail > 0 && (hasBegunTooSoon || isInPause(press))

function begin(event: PointerEvent) {
  hasBegunTooSoon = event.type === "pointerdown" && isInPause(event)
}

/** Stops the start of a press too, or it would take the focus. */
function hold(press: MouseEvent) {
  if (isTooSoon(press)) {
    press.preventDefault()
    press.stopImmediatePropagation()
  }
  if (press.type === "click") hasBegunTooSoon = false
}

let isListening = false
/** Starts with the first thing that opens, and stays: it lets every press through while nothing has just opened. */
function listen() {
  if (isListening) return
  isListening = true
  // What listened on the window before, and follows a link, asks here first.
  pressGuard.isTooSoon = isTooSoon
  addEventListener("pointerdown", begin, true)
  addEventListener("pointercancel", begin, true)
  addEventListener("mousedown", hold, true)
  addEventListener("click", hold, true)
}

/**
 * Lets no press by a finger or a mouse do anything for a moment after something opens, inside it or beside it.
 * Everything that opens over the page calls this, beside useCloseOnBack. As soon as it closes, a press counts.
 */
export function useIgnoreSecondPress(isOpen: boolean) {
  // Before the page is drawn, so that what opens never stands there without it.
  useLayoutEffect(() => {
    if (!isOpen) return
    listen()
    openedAt = performance.now()
    return () => {
      openedAt = -Infinity
      hasBegunTooSoon = false
    }
  }, [isOpen])
}
