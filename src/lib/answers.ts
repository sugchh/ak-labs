import { unstable_isUnrecognizedActionError } from "next/navigation"
import { useCallback, useState } from "react"

import { NO_ANSWER } from "@/lib/offline"
import { NoAnswer, PATIENCE_MS, StoreFault } from "@/lib/send"

// What a form makes of the answer to its press, or of none. A form that would do its work twice asks first
// what became of a press that got no answer, or says that it may have.

/** The store answered, and wouldn't. */
export class Refused extends Error {}
/** The page stood open across a release, and the new one doesn't know what its form sends. */
class OldPage extends Error {}

/** What a form says when its press came to nothing: `refused` when the store answered and wouldn't. */
export function wordsFor(error: unknown, refused: string): string {
  if (error instanceof NoAnswer) return NO_ANSWER
  if (error instanceof StoreFault) return "Something went wrong on our side. Try again."
  if (error instanceof OldPage) return "This page is out of date. Refresh it to carry on."
  return refused
}

/**
 * What a form keeps of its presses that came to nothing: the words for the last one, and whether any got no
 * answer, since that one may have done its work all the same.
 */
export function useFailure() {
  const [failure, say] = useState<string | null>(null)
  const [isUnanswered, setIsUnanswered] = useState(false)
  /** Says why a press came to nothing: `refused` when the store answered and wouldn't. */
  const fail = useCallback((error: unknown, refused: string) => {
    setIsUnanswered((before) => before || error instanceof NoAnswer)
    say(wordsFor(error, refused))
  }, [])
  return { failure, say, fail, isUnanswered }
}

/** Why Payload refused what was sent, in the words of the field that it names first. */
export type Refusal = {
  errors?: { message?: string; data?: { errors?: { message?: string }[] } }[]
}
export const reasonOf = (body: Refusal | null) => {
  const [first] = body?.errors ?? []
  return first?.data?.errors?.[0]?.message ?? first?.message
}

/** Waits for the answer of a call that takes no signal, such as a server action. */
export async function answerOf<Result>(call: Promise<Result>): Promise<Result> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const patience = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new NoAnswer()), PATIENCE_MS)
  })
  try {
    return await Promise.race([call, patience])
  } catch (error) {
    if (unstable_isUnrecognizedActionError(error)) throw new OldPage()
    // What the store itself threw, a redirect too, carries a digest. Anything else never got here from it.
    if (error instanceof Refused || (error instanceof Error && "digest" in error)) throw error
    throw new NoAnswer()
  } finally {
    clearTimeout(timer)
  }
}
