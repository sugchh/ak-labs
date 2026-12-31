// The parts of an address that aren't names: what follows is an order's id, or a token in a link, where a
// capital letter counts. proxy.test.ts fails for a page that reads another until it is told which it is.
const BEFORE_AN_ID = /^\/orders\//i

/**
 * The path of an address in small letters, or null when it needs no change. An order's id stays as it was
 * typed, and so does "%E0", which spells a letter of another script.
 */
export function inSmallLetters(path: string): string | null {
  const named = BEFORE_AN_ID.exec(path)?.[0] ?? path
  const small =
    named.replace(/%[\dA-F]{2}|[A-Z]/gi, (part) =>
      part.startsWith("%") ? part : part.toLowerCase()
    ) + path.slice(named.length)
  return small === path ? null : small
}
