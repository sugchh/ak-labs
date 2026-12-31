import type { ReactNode } from "react"

import { useErrorPage, type ErrorPageProps } from "@/lib/error-page"

/** The template's error page. A page that follows a payment adds its question. */
export function RouteError({ children, ...props }: ErrorPageProps & { children?: ReactNode }) {
  useErrorPage(props, "Something went wrong")
  return (
    <div className="mx-auto my-4 flex max-w-xl flex-col rounded-lg border border-neutral-200 bg-white p-8 md:p-12 dark:border-neutral-800 dark:bg-black">
      <h2 className="text-xl font-bold">Oh no!</h2>
      <p className="my-2">
        There was an issue with our storefront. This could be a temporary issue, please try your
        action again.
      </p>
      {children}
      <button
        className="mx-auto mt-4 flex w-full items-center justify-center rounded-full bg-blue-600 p-4 tracking-wide text-white hover:opacity-90"
        onClick={() => props.retry()}
        type="button"
      >
        Try Again
      </button>
    </div>
  )
}
