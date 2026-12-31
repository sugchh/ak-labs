// Next.js runs this before the page, for each address that the matcher takes.
import { NextResponse, type NextRequest } from "next/server"

import { openInSmallLetters } from "@/lib/small-letters"

export function proxy(request: NextRequest) {
  return openInSmallLetters(request) ?? NextResponse.next()
}

export const config = {
  // Only an address with a capital letter in its path, so that no other waits for this. The admin panel,
  // the API, Next.js's own files and any file, which has a dot in its name, keep theirs.
  matcher: "/((?!admin(?:/|$)|api/|_next/|.*\\.).*[A-Z].*)",
}
