// A press that finds the line cut. The page stays as it is and says so, and the browser's own error page
// never takes its place: a page change that gets no answer is one that Next.js hands to the browser.
// Next.js has a switch of its own for this, experimental.useOffline. It keeps each press waiting for as long
// as the line is gone, a form's too, and then sends it by itself, where a shopper should hear at once.

import { stepsHere } from "@/lib/history-steps"
import { linkPressed } from "@/lib/link-press"
import { inTime, isStoreAway, NO_ANSWER, OFFLINE, PATIENCE_MS } from "@/lib/patience"
import { askParts, isFrameMissing, isPageMissing } from "@/lib/router-parts"

/** What a page change says that didn't come. */
const NOT_OPENED = `That page didn’t open. ${NO_ANSWER}`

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

let giveUp: () => void = () => {}
/** Says that a page change was pressed offline. The page that was on its way is given up, as by any other press. */
export const refuse = (again: () => void) => {
  giveUp()
  sayLost(NOT_OPENED, again)
}

/** What whoever starts a page change does when it comes to nothing. */
type Change = {
  /** Gives back what the press took from the page, such as a search its word. */
  undo?: () => void
  /** Presses it again. */
  again?: () => void
  /** Hears that the store failed. Without it the router loads the page whole, and its error page shows. */
  fail?: () => void
  /** Hears that another press has overtaken it. */
  left?: () => void
}
let nextChange: Change = {}
/** What to do if the page change that starts now comes to nothing. The same page asked for again is one too. */
export const ifLost = (change: Change) => void (nextChange = change)

/**
 * A page that the shopper waits for. A silent one says nothing if it doesn't come. One that is being left is on
 * a page that the browser has begun to leave for another.
 */
type Wait = Change & { address: string; isSilent?: boolean; isBeingLeft?: boolean }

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

/** The router waits for a page. Its own page, given again, lets that one go. */
const letGo = () => history.replaceState({ ...history.state, __NA: undefined }, "", location.href)

/**
 * Keeps the page when a page change gets no answer, for as long as the frame stands. The frame's `say` shows
 * the message, or takes it away, and its `go` opens a page of the store. It stands between Next.js's router
 * and the browser's fetch, since the router has no word for a change that is lost. It gives back what stops
 * it.
 *
 * A lost answer leaves its parts of the page empty in the router for ever (router-parts.ts). A press or Back
 * that leads to a page with one of them has the browser load that page whole.
 */
export function keepPage(frame: { say: Say; go: (address: string) => void }) {
  say = frame.say
  const { fetch } = globalThis
  let pressed: HTMLAnchorElement | undefined
  // A page is waited for until it comes, until the next one is asked for, or until the shopper leaves it by a
  // link or by Back, which may lead to a page that the browser holds and so ask nothing of the store.
  let awaited: Wait | undefined
  const onLeaving = () => {
    if (awaited) awaited.isBeingLeft = true
  }
  const waitFor = (wait?: Wait) => {
    awaited = wait
    // Firefox keeps no page for Back that listens for this, so nothing does but meanwhile.
    ;(wait ? addEventListener : removeEventListener)("beforeunload", onLeaving)
  }
  const leave = () => {
    awaited?.left?.()
    waitFor()
  }
  // The last page that came, and where the shopper pressed last. A loader takes the page's place, and the
  // address, before the answer is there, so some steps of the history may lie between the two.
  let from = plain(location.href)
  let at = from
  let steps = 0
  const rememberPlace = () => {
    const here = plain(location.href)
    if (here === at) return
    if (here === awaited?.address) steps += 1
    else {
      from = here
      steps = 0
    }
    at = here
  }

  /** Has the browser load a page whole, once the store is there, or its own error page would show. */
  const openWhole = async (address: string, change: Change = {}) => {
    leave()
    takeBack()
    const wait: Wait = { ...change, address: plain(address) }
    waitFor(wait)
    const answer = await inTime(fetch(address, { method: "HEAD" })).catch(() => null)
    if (wait !== awaited) return
    // At Back, the answer that the router had asked for may have come meanwhile, and the page with it.
    if (address === location.href && !isPageMissing(wait.address)) waitFor()
    else if (!answer || isStoreAway(answer.status)) lose(wait)
    else if (address === location.href) location.reload()
    else location.assign(address)
  }

  /** Presses the link again. Once that has gone, as with a menu that closed, its page is opened. */
  const openAgain = (address: string, link: HTMLAnchorElement | undefined) => () => {
    if (link?.isConnected) link.click()
    else if (!navigator.onLine) refuse(openAgain(address, link))
    else if (isPageMissing(plain(location.href))) void openWhole(address)
    else frame.go(address)
  }

  const lose = (wait: Wait): void => {
    if (wait !== awaited) return
    // Firefox ends what the page still asks for as it begins to load another whole. So nothing is said while
    // that one may be on its way. A press on a phone number looks the same, and leaves the page where it is.
    if (wait.isBeingLeft) {
      wait.isBeingLeft = false
      setTimeout(lose, PATIENCE_MS, wait)
      // The browser may keep this page as it stands, and give it back at Back.
      return addEventListener("pagehide", () => wait === awaited && waitFor(), { once: true })
    }
    waitFor()
    wait.undo?.()
    const link = pressed && plain(pressed.href) === wait.address ? pressed : undefined
    if (!wait.isSilent)
      sayLost(NOT_OPENED, wait.again ?? openAgain(link?.href ?? wait.address, link))
    const back = steps + Number(wait.address !== at && wait.address === plain(location.href))
    at = from
    steps = 0
    // What is open over the page stands on steps of its own (close-on-back.ts).
    if (back > 0) history.go(-back - stepsHere())
    else if (wait.address !== from) letGo()
  }

  giveUp = () => {
    // A loader stands in the page's place until its own page comes, or is lost and gives the last one back.
    if (awaited && steps > 0) awaited.isSilent = true
    else if (awaited) {
      leave()
      letGo()
    }
  }

  const never = new Promise<never>(() => {})
  window.fetch = async (input, init) => {
    const headers = new Headers(init?.headers)
    // Next.js keeps a form's next press until this one has ended, so one that gets no answer is given up.
    if (headers.has("next-action"))
      return fetch(input, { ...init, signal: AbortSignal.timeout(PATIENCE_MS) })
    // What is fetched ahead of a press may fail in silence.
    if (
      !headers.has("rsc") ||
      [...headers.keys()].some((name) => /^next-router-.*prefetch$/.test(name))
    ) {
      return fetch(input, init)
    }
    leave()
    const change = nextChange
    nextChange = {}
    takeBack()
    const address = plain(input instanceof Request ? input.url : String(input))
    const endParts = askParts(headers, address)
    if (!endParts) {
      void openWhole(address, change)
      return never
    }
    const wait: Wait = { ...change, address }
    waitFor(wait)
    // A line can go quiet too, and leave the page waiting for ever. A later answer finds nobody waiting.
    const answer = await inTime(fetch(input, init)).catch(() => null)
    if (!answer?.body || isStoreAway(answer.status)) {
      lose(wait)
      return never
    }
    if (answer.status >= 500 && change.fail) {
      if (wait === awaited) {
        waitFor()
        change.fail()
      }
      return never
    }
    // The line can drop halfway through the answer.
    const reader = answer.body.getReader()
    const body = new ReadableStream<Uint8Array>({
      async pull(rest) {
        const part = await inTime(reader.read()).catch(() => null)
        // Nothing is read after it: a piece that came late would follow a hole.
        if (!part) {
          lose(wait)
          return never
        }
        if (part.done) {
          endParts()
          if (wait === awaited) {
            waitFor()
            from = at = address
            steps = 0
          }
          rest.close()
        } else rest.enqueue(part.value)
      },
      cancel: (reason) => reader.cancel(reason),
    })
    return Object.defineProperties(new Response(body, answer), {
      url: { value: answer.url },
      redirected: { value: answer.redirected },
    })
  }

  const onClick = (event: MouseEvent): void => {
    rememberPlace()
    const link = linkPressed(event)
    if (!link || isWithinPage(link)) return
    pressed = link
    // The press goes no further, so a menu that the link stands in stays open too. What closes one on Back
    // listens on the window as well (close-on-back.ts).
    const stop = () => {
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    if (!navigator.onLine) {
      stop()
      return refuse(openAgain(link.href, link))
    }
    // Over a step of its own, a menu closes first and presses its link again.
    if (isFrameMissing() && link.origin === location.origin && stepsHere() === 0) {
      stop()
      return void openWhole(link.href)
    }
    takeBack()
    if (!awaited) return
    // The router would stand the next page in the parts of the one that is left, and those may never come.
    if (plain(link.href) !== awaited.address) leave()
    letGo()
  }
  const onBack = () => {
    leave()
    // Something that closes over the page is a step in the history too, at the page's own address.
    if (plain(location.href) !== at) takeBack()
    rememberPlace()
    if (isPageMissing(at)) void openWhole(location.href)
  }
  addEventListener("click", onClick, true)
  addEventListener("submit", rememberPlace, true)
  // After what closes a menu on Back, which keeps the steps of its own to itself. So it doesn't capture: by the
  // DOM standard, each listener that does is called before any other.
  addEventListener("popstate", onBack)
  return () => {
    window.fetch = fetch
    say = giveUp = () => {}
    removeEventListener("click", onClick, true)
    removeEventListener("submit", rememberPlace, true)
    removeEventListener("popstate", onBack)
    waitFor()
  }
}
