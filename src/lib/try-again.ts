import { useEffect, useRef, useState, useTransition } from "react"

import { ifLost } from "@/lib/offline"
import { takeFocus } from "@/lib/page-focus"

/**
 * Whether the error page that shows was asked to try again. Next.js draws it anew when the next try fails
 * too, so nothing that it holds by itself would know.
 */
let hasTried = false
const remember = (isTried: boolean) => void (hasTried = isTried)

/**
 * "Try again" on a page that stopped. Its heading takes the focus as the page shows, and again after each
 * failure, so that a screen reader reads it.
 */
export function useTryAgain(retry: () => void) {
  /** What holds the heading. */
  const box = useRef<HTMLDivElement>(null)
  const [isPending, startTrying] = useTransition()
  // A try that got no answer leaves the router waiting for ever, until the next one is answered.
  const [isLost, setIsLost] = useState(false)
  const [isStillFailing, setIsStillFailing] = useState(hasTried)
  const readHeading = () => takeFocus(box.current!.querySelector("h1")!)
  useEffect(() => {
    readHeading()
    return () => {
      remember(false)
      // The page is there, and "Try again" went with the focus.
      if (document.activeElement === document.body)
        document.querySelector("main")?.focus({ preventScroll: true })
    }
  }, [])
  const tryAgain = () => {
    remember(true)
    setIsLost(false)
    ifLost(() => {
      setIsLost(true)
      setIsStillFailing(true)
      readHeading()
    }, tryAgain)
    startTrying(retry)
  }
  return { box, isTrying: isPending && !isLost, isStillFailing, tryAgain }
}
