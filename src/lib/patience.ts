/** What a press says when the browser knows that it is offline. */
export const OFFLINE = "You’re offline."
/** What a press says when nothing came back from the store. What didn't come may be named before it. */
export const NO_ANSWER = "Check your connection and try again."

/** How long a press waits for the store, so that a line that has gone quiet ends in words. */
export const PATIENCE_MS = 10_000

/** Whether a server in front of the store answered in its place, as while the store starts again. */
export const isStoreAway = (status: number) => status >= 502 && status <= 504

/** Waits for something no longer than `ms`, and fails then. Whatever comes later changes nothing. */
export async function inTime<Result>(work: Promise<Result>, ms = PATIENCE_MS): Promise<Result> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const end = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("No answer in time")), ms)
  })
  try {
    return await Promise.race([work, end])
  } finally {
    clearTimeout(timer)
  }
}
