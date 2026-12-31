import { useState } from "react"
import { flushSync } from "react-dom"

import { sayOffline } from "@/lib/offline"

// A module that an island fetches when a shopper first reaches for it, not in the page's first
// load: the phone menu's drawer, with Base UI behind it. The trigger starts the fetch on pointer or
// focus, and waits for it on its press, which shows meanwhile that it is on its way.
// The module is drawn on its own before the press's update, so a drawer is first drawn closed and
// then opens. Drawn open at once, it would skip its opening's CSS transition: a transition needs a
// style to start from.

/**
 * The file of a part that a release took away while the page stood open, or null when the fetch failed for
 * another reason, such as the line. Next.js names the file in its error alone.
 */
async function replacedFile(error: unknown) {
  const file = /\/_next\/static\/[^\s?]+\.js/.exec(String(error))?.[0]
  const answer =
    file && (await fetch(file, { method: "HEAD", cache: "no-store" }).catch(() => null))
  return answer && answer.status === 404 ? file : null
}

const RELOADED_FOR = "reloaded-for"
/** Loads the page of the new release, unless it was loaded for this file already and still asks for it. */
function reloadOnce(file: string) {
  try {
    if (sessionStorage.getItem(RELOADED_FOR) === file) return false
    sessionStorage.setItem(RELOADED_FOR, file)
  } catch {
    // Nothing would remember that the page was reloaded, so it could go on for ever.
    return false
  }
  location.reload()
  return true
}

export function useOnDemand<Module>(load: () => Promise<Module>) {
  const [module, setModule] = useState<Module>()
  const [isWaiting, setIsWaiting] = useState(false)
  return {
    /** The module, once a press has fetched it. */
    module,
    /** Whether a press waits for the module, which its button shows with a spinner. */
    isWaiting,
    /** Starts the fetch early, on pointer or focus. A failure waits for the press. */
    warm: () => void load().catch(() => undefined),
    /**
     * Fetches the module for a press: false when it can't be had. The page stays as it is then, and says
     * so, or loads once more if a release took the module away. A later press asks for it again.
     */
    fetch: async (): Promise<boolean> => {
      if (isWaiting) return false
      setIsWaiting(true)
      try {
        const loaded = await load()
        flushSync(() => setModule(loaded))
        return true
      } catch (error) {
        const file = await replacedFile(error)
        if (!file || !reloadOnce(file)) sayOffline()
        return false
      } finally {
        setIsWaiting(false)
      }
    },
  }
}
