import { isStoreAway, PATIENCE_MS } from "@/lib/patience"

// A press that sends something to the store. One that gets no answer isn't one that was refused: the store
// may have acted on it, so the form keeps what was typed, says so, and never takes it for a wrong password
// or a wrong word. What a form makes of the answer is in answers.ts, which only pages with a form load.

/** Nothing came back from the store, or not all of it. */
export class NoAnswer extends Error {}

/** The store broke on the press: it neither did the work nor refused it. */
export class StoreFault extends Error {}

/** An answer in JSON of Payload's API. A refusal holds none of what was asked for, so each field may be missing. */
type Answer<Body> = Readonly<{ ok: boolean; body: Partial<Body> | null }>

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
      ...(data && { body: JSON.stringify(data) }),
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(PATIENCE_MS),
    })
    if (isStoreAway(answer.status)) throw new NoAnswer()
    if (answer.status >= 500) throw new StoreFault()
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- each field may be missing, so a form looks before it takes one
    const body = (await answer.json().catch((error: unknown) => {
      if (error instanceof SyntaxError) return null
      throw error
    })) as Partial<Body> | null
    return { ok: answer.ok, body }
  } catch (error) {
    throw error instanceof StoreFault ? error : new NoAnswer()
  }
}
