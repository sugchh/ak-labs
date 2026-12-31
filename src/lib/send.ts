import { isStoreAway } from "@/lib/offline"

// A press that sends something to the store. One that gets no answer isn't one that was refused: the store
// may have acted on it, so the form keeps what was typed, says so, and never takes it for a wrong password
// or a wrong word. What a form makes of the answer is in answers.ts, which only pages with a form load.

/** How long a press waits, so that a line that has gone quiet ends in words and not in a spinner. */
export const PATIENCE_MS = 30_000

/** Nothing came back from the store, or not all of it. */
export class NoAnswer extends Error {}

/** The store broke on the press: it neither did the work nor refused it. */
export class StoreFault extends Error {}

/** An answer in JSON of Payload's API. What it holds is the form's to know. */
type Answer<Body> = Readonly<{ ok: boolean; body: Body | null }>

/**
 * Sends words to a path of Payload's API, and gives its answer, a refusal too. It throws StoreFault for a
 * server error, and NoAnswer when nothing came back.
 */
export async function send<Body>(
  path: string,
  { method = "POST", data }: { method?: "GET" | "PATCH" | "POST"; data?: object } = {}
): Promise<Answer<Body>> {
  try {
    const answer = await fetch(`/api/${path}`, {
      method,
      body: data && JSON.stringify(data),
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(PATIENCE_MS),
    })
    if (isStoreAway(answer.status)) throw new NoAnswer()
    if (answer.status >= 500) throw new StoreFault()
    const body = await answer.json().catch((error: unknown) => {
      if (error instanceof SyntaxError) return null
      throw error
    })
    return { ok: answer.ok, body }
  } catch (error) {
    throw error instanceof StoreFault ? error : new NoAnswer()
  }
}
