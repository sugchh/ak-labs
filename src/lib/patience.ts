/** How long a press waits for the store, so that a line that has gone quiet ends in words. */
export const PATIENCE_MS = 10_000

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
