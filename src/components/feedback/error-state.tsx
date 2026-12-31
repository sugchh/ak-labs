import type { ReactNode } from "react"

import { StoreLink as Link } from "@/components/layout/store-link"
import { buttonVariants } from "@/components/ui/button-variants"
import { ERROR_WORDS } from "@/lib/error-words"

// The page's one haldi button, and the outline one beside it: large, across a phone's column.
const WIDE = "w-full md:w-auto"

/**
 * What a page shows when it couldn't load: what happened in plain words, that it was nothing the shopper
 * did, then "Try again" and the way home, then what its own error page adds, such as a question about a payment.
 * The page's one centred stack. Its marker takes the announcement bar off the page, and shows the ways to
 * someone under it (lib/layout.ts).
 */
export function ErrorState({ retry, children }: { retry: () => void; children?: ReactNode }) {
  return (
    <div
      data-route-error
      className="mx-auto flex max-w-measure flex-col items-center pt-12 text-center"
    >
      <h1 className="text-h1">{ERROR_WORDS.title}</h1>
      <p className="mt-4 text-lead">{ERROR_WORDS.line}</p>
      <div className="mt-8 flex w-full flex-col gap-3 md:w-auto md:flex-row">
        <button
          type="button"
          className={`${buttonVariants({ size: "lg" })} ${WIDE}`}
          onClick={retry}
        >
          {ERROR_WORDS.retry}
        </button>
        <Link href="/" className={`${buttonVariants({ variant: "outline", size: "lg" })} ${WIDE}`}>
          {ERROR_WORDS.home}
        </Link>
      </div>
      {children}
    </div>
  )
}
