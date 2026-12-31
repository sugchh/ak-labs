import { useEffect, useRef, type ReactNode } from "react"

import type { Failure } from "@/lib/answers"
import { takeFocus } from "@/lib/page-focus"
import { cn } from "@/utilities/cn"

/**
 * What a form or a page tells a shopper. The reason of a refusal takes the focus as it comes, and again when
 * the next press is refused in the same words, so a screen reader reads it (FRM-68). Any other failure is read
 * out and leaves the focus alone (FRM-69). A caller draws it all the time, since a screen reader hears words
 * arrive only in a place that it knows of already.
 */
export function Message({
  className,
  error,
  message,
  success,
  warning,
}: {
  className?: string
  /** Why a press came to nothing, or the words for an error that came with the page. */
  error?: Failure | string | null
  message?: ReactNode
  success?: ReactNode
  warning?: ReactNode
}) {
  const failure = typeof error === "string" ? { words: error, isRefusal: false } : error
  const refusal = failure?.isRefusal ? failure : null
  const reason = useRef<HTMLDivElement>(null)
  // Each press has a failure of its own, in the same words too.
  useEffect(() => {
    if (refusal) takeFocus(reason.current!)
  }, [refusal])

  const words = message || failure?.words || success || warning
  const look = cn(
    "p-4 my-8 scroll-my-4 rounded-lg",
    { "bg-success": success, "bg-warning": warning, "bg-error": failure },
    className
  )
  return (
    <>
      {/* Empty, it is out of the page's flow and takes no room. Hidden, a screen reader wouldn't know of it. */}
      <div role={message || success || warning ? undefined : "alert"} className="empty:absolute">
        {!refusal && words && <div className={look}>{words}</div>}
      </div>
      {/* In no live region, or it would be read twice. */}
      {refusal && (
        <div ref={reason} tabIndex={-1} className={look}>
          {words}
        </div>
      )}
    </>
  )
}
