/** The schemes that a typed link may have, each with what has to follow it. */
const SCHEMES = /^(?:https?:\/\/[^/]|(?:mailto|tel):.)/i
/** Where a path of this store leads when a browser reads it. The name is reserved, so no site has it. */
export const HERE = "https://store.invalid"

/** What a link that opens a tab of its own takes: the page in it can't reach back to this one. */
export const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const

/**
 * The address of a link that someone typed, in a setting, a page or a story: a path of this store, or an
 * http, https, mailto or tel address, without the spaces around it. Null for anything else, such as a
 * script, or a path that a browser reads as another site.
 */
export function safeAddress(typed: string | null | undefined): string | null {
  const address = typed?.trim() ?? ""
  // A browser drops a tab or a line's end inside an address, so "/\t/example.com" is another site.
  if (/\p{Cc}/u.test(address)) return null
  if (SCHEMES.test(address)) return URL.canParse(address) ? address : null
  if (!address.startsWith("/") || !URL.canParse(address, HERE)) return null
  return new URL(address, HERE).origin === HERE ? address : null
}
