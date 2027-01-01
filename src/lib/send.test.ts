import { redirect } from "next/navigation"
import { afterEach, describe, expect, it, vi } from "vitest"

import { answerOf, failureOf, reasonOf, Refused, wordsFor } from "./answers"
import { NoAnswer, send, StoreFault } from "./send"

// What a form's press comes to. forms.e2e.spec.ts presses the forms in a browser with the line cut; here
// are a line that goes quiet, an answer cut off halfway, and an answer that isn't the store's.

const answerWith = (answer: (signal: AbortSignal) => Promise<Response>) =>
  vi.stubGlobal("fetch", (_: string, { signal }: { signal: AbortSignal }) => answer(signal))
const said = (press: Promise<unknown>) =>
  press.then(
    () => "It worked",
    (error: unknown) => wordsFor(error, "The store refused")
  )
const NO_ANSWER = "No answer came. Check your connection and try again."

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe("words sent to the store", () => {
  // FRM-65
  it("wait ten seconds for an answer, and no longer", async () => {
    const patience = new AbortController()
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(patience.signal)
    answerWith(
      (signal) =>
        new Promise((_, reject) =>
          signal.addEventListener("abort", () => reject(signal.reason as Error))
        )
    )
    const press = said(send("users/login", { data: {} }))
    patience.abort(new DOMException("The time is up", "TimeoutError"))
    expect(await press).toBe(NO_ANSWER)
    expect(timeout).toHaveBeenCalledWith(10_000)
  })

  it("got no answer when it is cut off halfway, or when a server in front of the store gives one", async () => {
    answerWith(
      async () => new Response(new ReadableStream({ start: (rest) => rest.error(new TypeError()) }))
    )
    expect(await said(send("users"))).toBe(NO_ANSWER)
    answerWith(async () => new Response("<h1>Bad Gateway</h1>", { status: 502 }))
    expect(await said(send("users"))).toBe(NO_ANSWER)
  })

  it("were refused when the store says so, in the words of the field that it names", async () => {
    const errors = [
      { message: "Email is wrong", data: { errors: [{ message: "Email is taken" }] } },
    ]
    answerWith(async () => Response.json({ errors }, { status: 400 }))
    const { ok, body } = await send<{ errors: typeof errors }>("users")
    expect([ok, reasonOf(body)]).toEqual([false, "Email is taken"])
  })

  // It is no refusal: a form would take it for a wrong password, or for somebody who is signed out.
  it("met a fault of the store's own, which no form takes for a refusal or a lost line", async () => {
    answerWith(async () => new Response("Internal Server Error", { status: 500 }))
    expect(await said(send("users"))).toBe("Something went wrong on our side. Try again.")
  })
})

describe("the answer of a server action", () => {
  // FRM-65
  it("is waited for ten seconds and no longer, and one that comes later changes nothing", async () => {
    vi.useFakeTimers()
    const { promise: late, resolve: answer } = Promise.withResolvers<void>()
    const heard: string[] = []
    void said(answerOf(late)).then((words) => heard.push(words))
    await vi.advanceTimersByTimeAsync(9_999)
    expect(heard).toEqual([])
    await vi.advanceTimersByTimeAsync(1)
    expect(heard).toEqual([NO_ANSWER])
    answer()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(heard).toEqual([NO_ANSWER])
  })

  it("is none when the request failed, and the store's own when the store threw it", async () => {
    expect(await said(answerOf(Promise.reject(new TypeError("Failed to fetch"))))).toBe(NO_ANSWER)
    const thrown = Object.assign(new Error("A server error"), { digest: "219938" })
    expect(await said(answerOf(Promise.reject(thrown)))).toBe("The store refused")
    expect(await said(answerOf(Promise.reject(new Refused())))).toBe("The store refused")
  })

  it("can be a redirect, which goes on to the router", async () => {
    const moved = answerOf((async () => redirect("/account"))())
    await expect(moved).rejects.toThrow("NEXT_REDIRECT")
    await expect(moved).rejects.not.toBeInstanceOf(NoAnswer)
  })
})

// The reason of a refusal takes the focus, and anything else is read out where it stands (Message).
it("a form tells a refusal from a press that nobody refused", () => {
  const isRefusal = (error: unknown) => failureOf(error, "The store refused").isRefusal
  expect([new Refused(), new Error()].map(isRefusal)).toEqual([true, true])
  expect([new NoAnswer(), new StoreFault()].map(isRefusal)).toEqual([false, false])
})

// FRM-65, and the drawing Waiting.
it("a form can name what didn't come", () => {
  expect(wordsFor(new NoAnswer(), "Wrong password.", "We couldn’t sign you in.")).toBe(
    "We couldn’t sign you in. Check your connection and try again."
  )
})
