import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

/** What the store's error pages say. */
export const ERROR_WORDS = {
  tab: "Something went wrong",
  title: "Something went wrong on our side",
  line: "This page didn't load, and it's nothing you did. Try again in a moment.",
  retry: "Try again",
  home: "Go to the home page",
}

/** What Next.js gives an error page. */
export type ErrorPageProps = Readonly<{
  error: unknown
  /** Draws the page again from what the browser has. */
  reset: () => void
  /** Asks the server for the page again, and draws it once it loads. */
  retry: () => void
}>

/** Names the failed page in the browser's tab for as long as it shows, and gives the tab back after it. */
export function useFailedTab(name: string) {
  useEffect(() => {
    let own = document.title
    const rename = () => {
      if (document.title === name) return
      own = document.title
      document.title = name
    }
    rename()
    // An error page can't give Next.js a title, and the page's own can come after the page.
    const titles = new MutationObserver(rename)
    titles.observe(document.head, { childList: true, subtree: true, characterData: true })
    return () => {
      titles.disconnect()
      if (document.title === name) document.title = own
    }
  }, [name])
}

/** Writes an error in the browser's log once. The server's log has the same digest beside its words. */
export function useLoggedError(error: unknown) {
  // Next.js gives an error from the server a digest and no message.
  const digest = error instanceof Error && "digest" in error ? error.digest : undefined
  useEffect(() => {
    console.error("storefront_render_error", { digest })
  }, [digest])
}

/** What the error page of a route does besides showing: `tab` is its name in the browser's tab. */
export function useErrorPage({ error, reset }: ErrorPageProps, tab: string) {
  useLoggedError(error)
  useFailedTab(tab)
  // Next.js takes an error away only when the path changes. A search, a sort and a filter change only
  // what follows it, so without this Back from one that failed stayed here.
  const search = useSearchParams()
  const [failed] = useState(search)
  useEffect(() => {
    if (search !== failed) reset()
  }, [search, failed, reset])
}
