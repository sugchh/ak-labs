/** The least that a page moves for it to be a scroll, in px. A thumb that rests on it moves it less. */
const TURN = 6

/**
 * Follows a page's scroll for the header's row (shell-islands.tsx). Each call takes where the page is now
 * and the furthest it scrolls, and says which way it goes, or null while it stands still or only shakes. A
 * position past either end, which Safari reports while the page bounces, counts as that end, so the bounce
 * back is no scroll.
 */
export function followScroll(start: number) {
  let last = start
  let going: "down" | "up" | null = null
  return (now: number, furthest: number): "down" | "up" | null => {
    const settled = Math.max(0, Math.min(now, furthest))
    if (settled === last) return null
    const way = settled > last ? "down" : "up"
    if (way !== going && Math.abs(settled - last) < TURN) return null
    last = settled
    going = way
    return way
  }
}
