"use client"
// Next.js draws a route's error page in the browser, so this file is a Client Component.

/**
 * A page's error page: the error state inside the header and footer, which the root layout keeps
 * drawing. "Try again" asks the server for the page again, and draws it here once it loads.
 */
export { ErrorState as default } from "@/components/feedback/error-state"
