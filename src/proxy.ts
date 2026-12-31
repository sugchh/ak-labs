// Next.js runs this before the page, for each address that the matcher takes.
import { NextResponse, type NextRequest } from "next/server"

import { answerNul } from "@/lib/nul-address"
import { openInSmallLetters } from "@/lib/small-letters"

export function proxy(request: NextRequest) {
  return answerNul(request) ?? openInSmallLetters(request) ?? NextResponse.next()
}

export const config = {
  // Only these addresses, so that no other waits for this.
  matcher: [
    // One with a NUL character in its path.
    "/(.*%00.*)",
    // One with a capital letter in its path. The admin panel, the API, Next.js's own files and any file,
    // which has a dot in its name, keep theirs.
    "/((?!admin(?:/|$)|api/|_next/|.*\\.).*[A-Z].*)",
  ],
}
