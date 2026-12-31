import { NextResponse, type NextRequest } from "next/server"

/**
 * The answer to an address with a NUL character in its path, or null for any other. No page has such a
 * name, so it shows the page not found. Asked for as it stands, it was a server error: neither Postgres nor
 * a file's name can hold the character. One in a search or a form is plugins/withoutNul.ts.
 */
export function answerNul({ nextUrl, url }: NextRequest): NextResponse | null {
  if (!nextUrl.pathname.includes("%00")) return null
  return NextResponse.rewrite(new URL("/page-not-found", url), { status: 404 })
}
