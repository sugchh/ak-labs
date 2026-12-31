import React from "react"

import { ERROR_WORDS, useErrorPage, type ErrorPageProps } from "@/lib/error-page"
import { WERE_YOU_PAYING } from "@/lib/paying"

/** The template's error page. `isPaying` is for the checkout, and for the pages that follow it. */
export function RouteError({
  isPaying = false,
  ...props
}: ErrorPageProps & { isPaying?: boolean }) {
  useErrorPage(props, ERROR_WORDS.tab)
  return (
    <div className="mx-auto my-4 flex max-w-xl flex-col rounded-lg border border-neutral-200 bg-white p-8 md:p-12 dark:border-neutral-800 dark:bg-black">
      <h2 className="text-xl font-bold">Oh no!</h2>
      <p className="my-2">
        There was an issue with our storefront. This could be a temporary issue, please try your
        action again.
      </p>
      {isPaying && (
        <p className="my-2">
          <strong>{WERE_YOU_PAYING.question}</strong> {WERE_YOU_PAYING.answer}
        </p>
      )}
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
