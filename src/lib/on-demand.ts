import { useState } from "react"
import { flushSync } from "react-dom"

import { NO_ANSWER, sayLost, takeBack } from "@/lib/offline"
import { inTime } from "@/lib/patience"

// A module that an island fetches when a shopper first reaches for it, not in the page's first
// load: the phone menu's drawer, with Base UI behind it. The trigger starts the fetch on pointer or
// focus, and waits for it on its press, and its button keeps its pressed look meanwhile.
// The module is drawn on its own before the press's update, so a drawer is first drawn closed and
// then opens. Drawn open at once, it would skip its opening's CSS transition: a transition needs a
// style to start from.

/**
 * Whether a release took a part away while the page stood open: the store answers, and no longer has the
 * file. Any other failure is the line's. Next.js names the file in its error alone.
 */
async function isReplaced(error: unknown) {
  const file = /\/_next\/static\/[^\s?]+\.js/.exec(String(error))?.[0]
  if (!file) return false
  const answer = await inTime(fetch(file, { method: "HEAD", cache: "no-store" })).catch(() => null)
  return answer?.status === 404
}

// Set by a reload, and taken away once a part has come, so that a page which still finds none after its
// reload never loads again and again. A part has more than one file, so no file's name would do.
const RELOADED = "reloaded-for-a-release"
/** Loads the page of the new release, unless it was loaded for one already and no part has come since. */
function reloadOnce() {
  try {
    if (sessionStorage.getItem(RELOADED)) return false
    sessionStorage.setItem(RELOADED, "yes")
  } catch {
    // Nothing would remember the reload, so it could go on for ever.
    return false
  }
  location.reload()
  return true
}
function forgetReload() {
  try {
    sessionStorage.removeItem(RELOADED)
  } catch {
    // A browser that keeps nothing has nothing to forget.
  }
}

/**
 * What a press fetches and then opens. `open` opens it, and `lost` says that it didn't, such as "The menu
 * didn’t open."
 */
export function useOnDemand<Module>(
  load: () => Promise<Module>,
  { open, lost }: { open: () => void; lost: string }
) {
  const [module, setModule] = useState<Module>()
  const [isWaiting, setIsWaiting] = useState(false)
  /**
   * Opens the part, once its module is there. The page stays as it is when that can't be had in time, and
   * says so, or loads once more if a release took the module away. A later press asks for it again.
   */
  const press = async () => {
    if (isWaiting) return
    takeBack()
    setIsWaiting(true)
    try {
      const loaded = await inTime(load())
      forgetReload()
      flushSync(() => setModule(loaded))
      open()
    } catch (error) {
      if (!(await isReplaced(error)) || !reloadOnce()) sayLost(`${lost} ${NO_ANSWER}`, press)
    } finally {
      setIsWaiting(false)
    }
  }
  return {
    /** The module, once a press has fetched it. */
    module,
    /** Whether a press waits for the module, which its button shows by its pressed look. */
    isWaiting,
    /** Starts the fetch early, on pointer or focus. A failure waits for the press. */
    warm: () => void load().catch(() => undefined),
    press,
  }
}
