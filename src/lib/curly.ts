/** An email address, or one that starts with its kind. Its own apostrophe stays, so that it can be copied. */
const ADDRESS = String.raw`(?:https?|mailto|tel):\S*\w|[\w.+-][\w.+'-]*@[\w.-]*\w`
const ADDRESS_OR_MARK = new RegExp(`(${ADDRESS})|["']`, "g")
/** What a quotation mark opens after: nothing, a space, a bracket, a dash or another mark that opens. */
const OPENS_AFTER = /(?:^|[\s([{\u2010-\u2015“‘/-])$/
/** What it opens before: a word, the sign of a name, a topic or a phone number, or the dots in place of a word. */
const OPENS_BEFORE = /^(?:[\p{L}\d₹@#+([“‘"'…]|\.{3})/u
/** A word whose start is left out, as in "'90s" and "'tis", or that stands apart from it, as in "'s". */
const CUT = /^(?:s|t|d|m|re|ve|ll|em|[Tt]il|[Tt]is|[Tt]was|\d\ds?)(?![\p{L}\d])/u
/** The same letters between two marks, as in "'20 pieces'", before the clause ends. */
const QUOTED = /^[^'.,;:!?]*[^'\s][.,;:!?]?'(?![\p{L}\d])/u

/** A mark after a digit that closes no quotation: feet or inches. */
function isLength(mark: string, before: string, after: string) {
  if (!/\d$/.test(before)) return false
  if (mark === "'") {
    const isQuoted = /‘(?:[^’]|’(?=\p{L}))*$/u.test(before)
    return /^\d/.test(after) || !(isQuoted || /^s(?!\p{L})/u.test(after))
  }
  const closesLater = /^[^"“”]*[^\s"“([]["”]/.test(after)
  return !/“[^”]*$/.test(before) || closesLater
}

/** The curly form of a straight mark, by what a shopper reads before it and what was typed after it. */
function turned(mark: string, before: string, after: string) {
  // The store's typefaces hold no primes, so a length keeps the marks that it was typed with.
  if (isLength(mark, before, after)) return mark
  const isCut = mark === "'" && (after.startsWith("n'") || (CUT.test(after) && !QUOTED.test(after)))
  const opens = OPENS_AFTER.test(before) && OPENS_BEFORE.test(after) && !isCut
  if (mark === '"') return opens ? "“" : "”"
  return opens ? "‘" : "’"
}

/**
 * Words that the store owner typed as a shopper reads them. A keyboard types straight quotation marks and
 * apostrophes, and the store writes curly ones. For words that are shown, and never for an address. Which way
 * a mark turns rests on the words round it, so it takes a whole line or paragraph. None grows or shrinks. A
 * field of a draft that nobody has filled in yet has no words.
 */
export function curly(words: string | null | undefined): string {
  if (!words) return ""
  let read = ""
  for (const { 0: found, 1: address, index } of words.matchAll(ADDRESS_OR_MARK)) {
    read += words.slice(read.length, index)
    read += address ?? turned(found, read, words.slice(index + 1))
  }
  return read + words.slice(read.length)
}
