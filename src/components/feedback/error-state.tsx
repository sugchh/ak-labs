"use client"
// Next.js draws an error page in the browser, inside the store's layout. What of it never changes is the
// server's, so that it is no script of every page: the layout hands the sheet over (error-sheet.tsx).

import { createContext, use, type ReactNode } from "react"

import { WaitingButton } from "@/components/ui/waiting-button"
import { useErrorPage, type ErrorPageProps } from "@/lib/error-page"
import { ERROR_WORDS } from "@/lib/error-words"
import { useTryAgain } from "@/lib/try-again"

const Sheet = createContext<ReactNode>(null)
type Failed = Omit<ReturnType<typeof useTryAgain>, "box"> & { more: ReactNode }
const FailedPage = createContext<Failed | null>(null)

/** Holds the sheet of the error page for whichever page fails. */
export function ErrorPlace({
  sheet,
  children,
}: Readonly<{ sheet: ReactNode; children: ReactNode }>) {
  return <Sheet value={sheet}>{children}</Sheet>
}

/**
 * What a page shows when it couldn't load. `children` is what its own error page adds, such as a question
 * about a payment. Its marker lays the page's sheet on cloth (lib/layout.ts). All that an error page does is
 * here and not in its route's own file, which would be one more script of every page.
 */
export function ErrorState({ children, ...failed }: ErrorPageProps & { children?: ReactNode }) {
  useErrorPage(failed, `${ERROR_WORDS.tab} | ArtisanKatha`)
  const { box, ...page } = useTryAgain(failed.retry)
  return (
    <FailedPage value={{ ...page, more: children }}>
      <div ref={box} data-route-error>
        {use(Sheet)}
      </div>
    </FailedPage>
  )
}

/** The part of the sheet that a try changes: its line, and "Try again" before the way home. */
export function ErrorTries({
  line,
  buttons,
  button,
  children,
}: Readonly<{ line: string; buttons: string; button: string; children: ReactNode }>) {
  const page = use(FailedPage)
  if (!page) return null
  const { isTrying, isStillFailing, tryAgain, more } = page
  return (
    <>
      <p role="status" className={line}>
        {isStillFailing ? ERROR_WORDS.still : ERROR_WORDS.line}
      </p>
      <div className={buttons}>
        <WaitingButton
          className={button}
          waiting={ERROR_WORDS.trying}
          isWaiting={isTrying}
          onClick={tryAgain}
        >
          {ERROR_WORDS.retry}
        </WaitingButton>
        {children}
      </div>
      {more}
    </>
  )
}
