// Next.js runs this before the page, for each address that the matcher takes.
import { NextResponse, type NextRequest } from "next/server"

import { answerNul } from "@/lib/nul-address"

export function proxy(request: NextRequest) {
  return answerNul(request) ?? NextResponse.next()
}

export const config = {
  matcher: "/(.*%00.*)",
}
