/** An email address, or one that starts with its kind. Its own apostrophe stays, so that it can be copied. */
const ADDRESS = String.raw`(?:https?|mailto|tel):\S*\w|[\w.+-][\w.+'-]*@[\w.-]*\w`
const ADDRESS_OR_QUOTE = new RegExp(`(${ADDRESS})|["']`, "g")
/** What a quotation mark opens after: nothing, a space, a bracket, a dash or another mark. */
const OPENS_AFTER = /(?:^|[\s([{\u2010-\u2015“‘"'/-])$/
/** The end of a word whose start stands apart, as in bold, and a year without its century: 's, '90s. */
const DROPPED = /^(?:s|t|d|m|re|ve|ll|\d\ds?)(?![\p{L}\d])/u

/**
 * Words that the store owner typed as a shopper reads them. A keyboard types straight quotation marks and
 * apostrophes, and the store writes curly ones. For words that are shown alone, and never for an address.
 */
export const curly = (words: string) =>
  words.replace(ADDRESS_OR_QUOTE, (found, address: string | undefined, at: number) => {
    if (address) return address
    const after = words.slice(at + 1)
    const opens =
      OPENS_AFTER.test(words.slice(0, at)) &&
      /^[\p{L}\d₹('"‘“]/u.test(after) &&
      !(found === "'" && DROPPED.test(after))
    if (found === '"') return opens ? "“" : "”"
    return opens ? "‘" : "’"
  })
