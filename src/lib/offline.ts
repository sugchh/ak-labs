// A press that finds the line cut. The page stays as it is and says so, and the browser's own error page
// never takes its place: a page change that gets no answer is one that Next.js hands to the browser.
// Next.js has a switch of its own for this, experimental.useOffline. It keeps each press waiting for as long
// as the line is gone, a form's too, and then sends it by itself, where a shopper should hear at once.

import { linkPressed } from "@/lib/link-press"
import { inTime, NO_ANSWER, OFFLINE } from "@/lib/patience"

/** What a page change says that didn't come. */
export const NOT_OPENED = `That page didn’t open. ${NO_ANSWER}`

/** Whether a server in front of the store answered in its place, as while the store starts again. */
export const isStoreAway = (status: number) => status >= 502 && status <= 504

/** A press that came to nothing: what a shopper reads of it, and what presses the same thing again. */
export type Lost = Readonly<{ words: string; again: () => void }>
type Say = (lost?: Lost) => void
let say: Say = () => {}
/**
 * Says in the frame's own way that a press came to nothing: in `words`, or that the browser is offline when
 * it knows so. Each frame shows one such message at a time.
 */
export const sayLost = (words: string, again: () => void) =>
  say({ words: navigator.onLine ? words : OFFLINE, again })
/** Takes the message away, since the same thing is pressed anew or the page changes. */
export const takeBack = () => say()

let nextChange: { undo?: () => void; again?: () => void } = {}
/**
 * What gives back what a press takes from the page, such as a search its word, if the page change that it
 * starts is lost, and what presses it again. The same goes for the page that is shown, asked for again.
 */
export const ifLost = (undo: () => void, again: () => void) => void (nextChange = { undo, again })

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
 * Keeps the page when a page change gets no answer, for as long as the frame stands. The frame's `say` shows
 * the message, or takes it away, and its `go` opens a page of the store. It stands between Next.js's router
 * and the browser's fetch, since the router has no word for a change that is lost. It gives back what stops
 * it.
 */
export function keepPage(frame: { say: Say; go: (address: string) => void }) {
  say = frame.say
  // Where the shopper pressed. The next page's loader can take the page's place before the request leaves.
  let from = plain(location.href)
  let pressed: HTMLAnchorElement | undefined
  // A page change stands until the next one starts.
  let latest = 0
  const rememberPlace = () => void (from = plain(location.href))

  /** Presses the link again. Once that has gone, as with a menu that closed, its page is opened. */
  const openAgain = (address: string, link: HTMLAnchorElement | undefined) => () => {
    if (link?.isConnected) link.click()
    else if (navigator.onLine) frame.go(address)
    else sayLost(NOT_OPENED, openAgain(address, link))
  }

  const lose = (turn: number, asked: string, { undo, again }: typeof nextChange) => {
    if (turn !== latest) return
    undo?.()
    const link = pressed && plain(pressed.href) === asked ? pressed : undefined
    sayLost(NOT_OPENED, again ?? openAgain(link?.href ?? asked, link))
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
    const change = nextChange
    nextChange = {}
    takeBack()
    const asked = plain(input instanceof Request ? input.url : String(input))
    // A line can go quiet too, and leave the page waiting for ever. A later answer finds nobody waiting.
    const answer = await inTime(fetch(input, init)).catch(() => null)
    if (!answer?.body || isStoreAway(answer.status)) {
      lose(turn, asked, change)
      return never
    }
    if (answer.status >= 500 && asked === from) {
      // The page that is shown was asked for again, and the store failed. The router would load it whole, and
      // it would fail once more. What asked for it says so (try-again.ts).
      if (turn === latest) change.undo?.()
      return never
    }
    // The line can drop halfway through the answer.
    const reader = answer.body.getReader()
    const body = new ReadableStream<Uint8Array>({
      async pull(rest) {
        const part = await inTime(reader.read()).catch(() => null)
        if (!part) lose(turn, asked, change)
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
    const link = linkPressed(event)
    if (!link || isWithinPage(link)) return
    pressed = link
    if (navigator.onLine) return takeBack()
    // The press goes no further, so a menu that the link stands in stays open too. What closes one on Back
    // listens on the window as well (close-on-back.ts).
    event.preventDefault()
    event.stopImmediatePropagation()
    sayLost(NOT_OPENED, openAgain(link.href, link))
  }
  const onBack = () => {
    // Something that closes over the page is a step in the history too, at the page's own address.
    if (plain(location.href) !== from) takeBack()
    rememberPlace()
  }
  addEventListener("click", onClick, true)
  addEventListener("submit", rememberPlace, true)
  addEventListener("popstate", onBack, true)
  return () => {
    window.fetch = fetch
    say = () => {}
    removeEventListener("click", onClick, true)
    removeEventListener("submit", rememberPlace, true)
    removeEventListener("popstate", onBack, true)
  }
}
