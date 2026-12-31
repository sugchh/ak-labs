import { useEffect, useRef, useState, useTransition } from "react"

import { takeFocus } from "@/lib/page-focus"

/**
 * Whether the error page that shows was asked to try again. Next.js draws it anew when the next try fails
 * too, so nothing that it holds by itself would know.
 */
let hasTried = false

/**
 * "Try again" on a page that stopped. Its heading takes the focus as the page shows, and again after each
 * failure, so that a screen reader reads it.
 */
export function useTryAgain<Box extends HTMLElement>(retry: () => void) {
  /** What holds the heading. */
  const box = useRef<Box>(null)
  const [isTrying, startTrying] = useTransition()
  const [isStillFailing] = useState(hasTried)
  useEffect(() => {
    takeFocus(box.current!.querySelector("h1")!)
    return () => void (hasTried = false)
  }, [])
  const tryAgain = () => {
    hasTried = true
    startTrying(retry)
  }
  return { box, isTrying, isStillFailing, tryAgain }
}
