import Link from "next/link"
import type { ReactNode } from "react"

import { useErrorPage, type ErrorPageProps } from "@/lib/error-page"
import { ERROR_WORDS } from "@/lib/error-words"

const WIDE = "mx-auto mt-4 flex w-full items-center justify-center rounded-full p-4 tracking-wide"

/**
 * The error page of a page that still has the template's frame: the store's words, in the template's look. A
 * page that follows a payment adds its question.
 */
export function RouteError({ children, ...props }: ErrorPageProps & { children?: ReactNode }) {
  useErrorPage(props, ERROR_WORDS.tab)
  return (
    <div className="mx-auto my-4 flex max-w-xl flex-col rounded-lg border border-neutral-200 bg-white p-8 md:p-12 dark:border-neutral-800 dark:bg-black">
      <h1 className="text-xl font-bold">{ERROR_WORDS.title}</h1>
      <p className="my-2">{ERROR_WORDS.line}</p>
      {children}
      <button
        className={`${WIDE} bg-blue-600 text-white hover:opacity-90`}
        onClick={() => props.retry()}
        type="button"
      >
        {ERROR_WORDS.retry}
      </button>
      <Link className={`${WIDE} border border-current`} href="/">
        {ERROR_WORDS.home}
      </Link>
    </div>
  )
}
