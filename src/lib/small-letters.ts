import { NextResponse, type NextRequest } from "next/server"

// The parts of an address that aren't names: what follows is an order's id, or a token in a link, where a
// capital letter counts. proxy.test.ts fails for a page that reads another until it is told which it is.
const BEFORE_AN_ID = /^\/orders\//i

/**
 * A path of the store in small letters. An order's id stays as it was typed, and so does "%E0", which spells
 * a letter of another script.
 */
export function inSmallLetters(path: string): string {
  const named = BEFORE_AN_ID.exec(path)?.[0] ?? path
  const small = named.replace(/%[\dA-F]{2}|[A-Z]/gi, (part) =>
    part.startsWith("%") ? part : part.toLowerCase()
  )
  return small + path.slice(named.length)
}

/**
 * The answer to an address with capital letters, or null for any other: the same one in small letters, as
 * every name in an address is kept (fields/slug.ts). A redirect in next.config can't give it: it takes
 * /about for /About, and never ends.
 */
export function openInSmallLetters({ nextUrl }: NextRequest): NextResponse | null {
  const url = nextUrl.clone()
  url.pathname = inSmallLetters(url.pathname)
  return url.pathname === nextUrl.pathname ? null : NextResponse.redirect(url, 308)
}
