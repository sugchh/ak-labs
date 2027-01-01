import { redirect } from "next/navigation"

/**
 * Sends a signed-out shopper from a page of the account to Sign in, which says why and brings them back
 * to `path` after it. The server's answer is the redirect itself, so call it before the page waits in a
 * Suspense: once a part of a page has left, only the browser could still send them on.
 */
export function signInFirst(path: string, warning: string): never {
  redirect(`/login?${new URLSearchParams({ warning, redirect: path })}`)
}
