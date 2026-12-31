"use client"
// Next.js draws a route's error page in the browser, so this file is a Client Component.

import { ErrorState } from "@/components/feedback/error-state"
import { ERROR_WORDS, useErrorPage, type ErrorPageProps } from "@/lib/error-page"
import { pageContainer } from "@/lib/layout"

/**
 * A page's error page: the error state inside the header and footer, which the root layout keeps
 * drawing. "Try again" asks the server for the page again, and draws it here once it loads.
 */
export default function RouteError(props: ErrorPageProps) {
  useErrorPage(props, `${ERROR_WORDS.tab} | ArtisanKatha`)
  return (
    <div className={pageContainer}>
      <ErrorState retry={props.retry} />
    </div>
  )
}
