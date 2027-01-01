import { useEffect, useRef, type ReactNode } from "react"

import { takeFocus } from "@/lib/page-focus"

/**
 * What takes a form's place once its press has worked, such as the words that a link is on its way. The button
 * that was pressed went with the form, so these take the focus, and a screen reader reads them (FRM-68).
 */
export function FormAnswer({ children }: { children: ReactNode }) {
  const answer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (answer.current) takeFocus(answer.current)
  }, [])
  return (
    <div ref={answer} tabIndex={-1} className="scroll-my-4">
      {children}
    </div>
  )
}
