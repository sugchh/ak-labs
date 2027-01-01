/** How long the browser waits before it asks the store again. A store that starts again takes about that. */
const AGAIN_MS = 10_000

/**
 * Asks the store something until it answers, and gives the answer once: a question that got none is no
 * "no". It returns what stops the asking, for an effect.
 */
export function untilAnswered<Answer>(
  ask: () => Promise<Answer>,
  give: (answer: Answer) => void
): () => void {
  let timer: ReturnType<typeof setTimeout>
  let isOver = false
  const askNow = () =>
    void ask().then(
      (answer) => isOver || give(answer),
      () => {
        if (!isOver) timer = setTimeout(askNow, AGAIN_MS)
      }
    )
  askNow()
  return () => {
    isOver = true
    clearTimeout(timer)
  }
}
