// A press that finds the line cut. The page stays as it is and says so, and the browser's own error page
// never takes its place: a page change that gets no answer is one that Next.js hands to the browser.
// Next.js has a switch of its own for this, experimental.useOffline. It keeps each press waiting for as long
// as the line is gone, a form's too, and then sends it by itself, where a shopper should hear at once.

/** What a press says when the line is cut. */
export const OFFLINE = "You're offline. Try again."
/** What a press says when nothing came back, though the browser takes itself to be online. */
export const NO_ANSWER = "Check your connection, then try again."

/** Whether a server in front of the store answered in its place, as while the store starts again. */
export const isStoreAway = (status: number) => status >= 502 && status <= 504

let show = (_words: string) => {}
/** Says in the frame's own way that a press came to nothing. Each frame shows one line at a time. */
export const sayOffline = (words = OFFLINE) => show(words)

/** An address without the word that Next.js adds to its own requests, or a part of the page. */
function plain(address: string) {
  const url = new URL(address, location.href)
  url.searchParams.delete("_rsc")
  url.hash = ""
  return url.href
}

/** The link that a press leaves the page by, in this tab. */
function linkOf(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest("a") : null
  const isPlain = !event.button && !event.metaKey && !event.ctrlKey && !event.shiftKey
  if (!link || !isPlain || !/^https?:/.test(link.href) || link.hasAttribute("download")) return null
  if (link.target && link.target !== "_self") return null
  return link.hash && plain(link.href) === plain(location.href) ? null : link
}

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
  const here = () => void (from = plain(location.href))

  const lose = (turn: number, asked: string, words?: string) => {
    if (turn !== latest) return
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
    const asked = plain(input instanceof Request ? input.url : String(input))
    const answer = await fetch(input, init).catch(() => null)
    if (!answer?.body || isStoreAway(answer.status)) {
      lose(turn, asked, answer ? NO_ANSWER : undefined)
      return never
    }
    // The line can drop halfway through the answer too.
    const reader = answer.body.getReader()
    const body = new ReadableStream<Uint8Array>({
      async pull(rest) {
        const part = await reader.read().catch(() => null)
        if (!part) lose(turn, asked)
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
    here()
    if (navigator.onLine || !linkOf(event)) return
    // The press goes no further, so a menu that the link stands in stays open too.
    event.preventDefault()
    event.stopPropagation()
    sayOffline()
  }
  addEventListener("click", onClick, true)
  addEventListener("submit", here, true)
  addEventListener("popstate", here, true)
  return () => {
    window.fetch = fetch
    show = () => {}
    removeEventListener("click", onClick, true)
    removeEventListener("submit", here, true)
    removeEventListener("popstate", here, true)
  }
}
