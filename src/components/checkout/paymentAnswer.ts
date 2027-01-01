import { answerOf, Refused } from "@/lib/answers"

/** What the store says of a payment that it refused, or null for the words of a browser that lost the line. */
function refusalIn(words: string): { cause?: { code?: string }; message?: string } | null {
  try {
    return JSON.parse(words)
  } catch {
    return null
  }
}

/** The store refused a payment, for the reason that its answer gives. */
export class PaymentRefused extends Refused {
  readonly code: string | undefined
  constructor(words: string) {
    super(refusalIn(words)?.message ?? words)
    this.code = refusalIn(words)?.cause?.code
  }
}

/** A bank can take its time, and a payment that is called lost too soon is one that a shopper pays twice. */
const PAYMENT_MS = 30_000

/**
 * Waits for the store's answer about a payment. The shop plugin gives a refusal and a lost line both as an
 * error's words, and only the store's own are JSON.
 */
export const paymentAnswer = <Answer>(call: Promise<Answer>) =>
  answerOf(
    call.catch((error: Error) => {
      throw refusalIn(error.message) ? new PaymentRefused(error.message) : error
    }),
    PAYMENT_MS
  )
