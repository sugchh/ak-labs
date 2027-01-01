import { useLayoutEffect } from "react"

import { pressGuard } from "@/lib/link-press"

// The second press of a pair. Many people press everything twice, and the second press lands on whatever has
// just come under the finger: a link of the menu, or the scrim, which closes what the first press opened. So
// for a moment after something opens a press does nothing, wherever it lands. A drag is no press. Escape and a
// phone's Back count at once, and so does Enter or Space, but for the second one of a pair: after a key has
// opened something, the focus stands on what closes it.

/** For how long after something opens a press does nothing. */
const PAUSE_MS = 400

/** When what is open on top came, in the page's own time. */
let openedAt = -Infinity
/** Whether the press that is under way began before the pause was over. It is one press, however long it takes. */
let hasBegunTooSoon = false
/** When a key opened it, if one did, and when Enter or Space was last pressed down. */
let openedByKeyAt = -Infinity
let keyPressedAt = -Infinity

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

/** Stops Enter and Space, from the press to the end of it. A key that is held down presses again by itself. */
function holdKey(event: KeyboardEvent) {
  if (event.key !== "Enter" && event.key !== " ") return
  if (event.type === "keydown" && !event.repeat) keyPressedAt = event.timeStamp
  if (keyPressedAt >= openedByKeyAt + PAUSE_MS) return
  event.preventDefault()
  event.stopImmediatePropagation()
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
  addEventListener("keydown", holdKey, true)
  addEventListener("keyup", holdKey, true)
}

/**
 * Lets no press by a finger or a mouse do anything for a moment after something opens, inside it or beside it,
 * nor one by Enter or Space where a key opened it. Everything that opens over the page calls this, beside
 * useCloseOnBack. As soon as it closes, a press counts.
 */
export function useIgnoreSecondPress(isOpen: boolean, isByKey = false) {
  // Before the page is drawn, so that what opens never stands there without it.
  useLayoutEffect(() => {
    if (!isOpen) return
    listen()
    openedAt = performance.now()
    if (isByKey) openedByKeyAt = openedAt
    return () => {
      openedAt = openedByKeyAt = -Infinity
      hasBegunTooSoon = false
    }
  }, [isOpen, isByKey])
}
