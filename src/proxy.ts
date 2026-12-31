// Next.js runs this before the page, for each address that the matcher takes.
import { NextResponse, type NextRequest } from "next/server"

import { inSmallLetters } from "@/lib/small-letters"

/**
 * Opens an address with capital letters at the same one in small letters, as every name in an address is
 * kept (fields/slug.ts). A redirect in next.config can't: it takes /about for /About, and never ends.
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone()
  const small = inSmallLetters(url.pathname)
  if (small === null) return NextResponse.next()
  url.pathname = small
  return NextResponse.redirect(url, 308)
}

// Only an address with a capital letter in its path, so that no other waits for this. The admin panel, the
// API, Next.js's own files and any file, which has a dot in its name, keep theirs.
export const config = {
  matcher: "/((?!admin(?:/|$)|api/|_next/|.*\\.).*[A-Z].*)",
}
