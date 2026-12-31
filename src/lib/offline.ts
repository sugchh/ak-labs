// A press that finds the line cut. The page stays as it is and says so, and the browser's own error page
// never takes its place: a page change that gets no answer is one that Next.js hands to the browser.
// Next.js has a switch of its own for this, experimental.useOffline. It keeps each press waiting for as long
// as the line is gone, a form's too, and then sends it by itself, where a shopper should hear at once.

import { linkPressed } from "@/lib/link-press"

/** What a press says when the line is cut. */
export const OFFLINE = "You're offline. Try again."
/** What a press says when nothing came back, though the browser takes itself to be online. */
export const NO_ANSWER = "Check your connection, then try again."

/** Whether a server in front of the store answered in its place, as while the store starts again. */
export const isStoreAway = (status: number) => status >= 502 && status <= 504

let show = (_words: string) => {}
/** Says in the frame's own way that a press came to nothing. Each frame shows one line at a time. */
export const sayOffline = (words = OFFLINE) => show(words)

let undoNext = () => {}
/** What gives back what a press takes from the page, such as a search its word, if its page change is lost. */
export const ifLost = (undo: () => void) => void (undoNext = undo)

/** An address without the word that Next.js adds to its own requests, or a part of the page. */
function plain(address: string) {
  const url = new URL(address, location.href)
  url.searchParams.delete("_rsc")
  url.hash = ""
  return url.href
}

/** Whether a link leads to a part of the page that is shown. */
const isWithinPage = (link: HTMLAnchorElement) =>
  link.hash !== "" && plain(link.href) === plain(location.href)

/**
 * Keeps the page when a page change gets no answer, for as long as the frame stands. `say` shows a line of
 * words. It stands between Next.js's router and the browser's fetch, since the router has no word for a
 * request that failed: it loads the address whole, and the browser shows what it has for no connection.
 */
export function keepPage(say: (words: string) => void) {
  show = say
  // Where the shopper pressed. The next page's loader can take the page's place before the request leaves.
  let from = plain(location.href)
  // A page change stands until the next one starts.
  let latest = 0
  const rememberPlace = () => void (from = plain(location.href))

  const lose = (turn: number, asked: string, undo: () => void, words?: string) => {
    if (turn !== latest) return
    undo()
    sayOffline(words)
    const shown = plain(location.href)
    if (shown === from && asked !== from) {
      // The router still waits for the answer. Its own page, given again, lets it go.
      history.replaceState({ ...history.state, __NA: undefined }, "", location.href)
    } else if (shown === asked && asked !== from) {
      history.back()
    }
  }

  const { fetch } = window
  const never = new Promise<never>(() => {})
  window.fetch = async (input, init) => {
    const headers = new Headers(init?.headers)
    // What is fetched ahead of a press may fail in silence.
    if (
      !headers.has("rsc") ||
      [...headers.keys()].some((name) => /^next-router-.*prefetch$/.test(name))
    ) {
      return fetch(input, init)
    }
    const turn = (latest += 1)
    const undo = undoNext
    undoNext = () => {}
    const asked = plain(input instanceof Request ? input.url : String(input))
    const answer = await fetch(input, init).catch(() => null)
    if (!answer?.body || isStoreAway(answer.status)) {
      lose(turn, asked, undo, answer ? NO_ANSWER : undefined)
      return never
    }
    // The line can drop halfway through the answer too.
    const reader = answer.body.getReader()
    const body = new ReadableStream<Uint8Array>({
      async pull(rest) {
        const part = await reader.read().catch(() => null)
        if (!part) lose(turn, asked, undo)
        else if (part.done) rest.close()
        else rest.enqueue(part.value)
      },
      cancel: (reason) => reader.cancel(reason),
    })
    return Object.defineProperties(new Response(body, answer), {
      url: { value: answer.url },
      redirected: { value: answer.redirected },
    })
  }

  const onClick = (event: MouseEvent) => {
    rememberPlace()
    const link = navigator.onLine ? null : linkPressed(event)
    if (!link || isWithinPage(link)) return
    // The press goes no further, so a menu that the link stands in stays open too. What closes one on Back
    // listens on the window as well (close-on-back.ts).
    event.preventDefault()
    event.stopImmediatePropagation()
    sayOffline()
  }
  addEventListener("click", onClick, true)
  addEventListener("submit", rememberPlace, true)
  addEventListener("popstate", rememberPlace, true)
  return () => {
    window.fetch = fetch
    show = () => {}
    removeEventListener("click", onClick, true)
    removeEventListener("submit", rememberPlace, true)
    removeEventListener("popstate", rememberPlace, true)
  }
}
