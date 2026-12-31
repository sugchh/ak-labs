import type { ComponentProps } from "react"
import { useFormStatus } from "react-dom"

import { Spinner } from "@/components/ui/spinner"

type Props = Omit<ComponentProps<"button">, "type" | "disabled"> & {
  /** The label's progressive form ("Saving"), led by the spinner while the form is on its way. */
  waiting: string
  /**
   * Whether the progressive form shows, for a button whose wait isn't its form's own action, such as a form
   * that sends by a script, or Pay while the store confirms a payment. Given, it alone decides.
   */
  busy?: boolean
  /** Whether the button takes no press yet, though nothing is on its way. */
  off?: boolean
}

// The label and its progressive form share one grid cell, the one not shown hidden, so the button
// is as wide as the wider of the two either way and keeps its width as it is pressed. A hidden
// form is out of the button's name as well as out of sight. Before the press an empty 20 px box
// holds the spinner's place, so no spinner turns unseen. In the store's design the old words lift away as
// the new ones come up (theme.css's label-in and label-out).
const FORM_CELL = "inline-flex items-center justify-center gap-2 [grid-area:1/1]"

/**
 * A form's submit button that takes one press: while the form is on its way it is off, and says what it
 * does. It is marked `aria-disabled` and never `disabled`, which would drop the keyboard's focus, so it
 * takes each press and lets none through, Enter in a field too. A caller gives it a button's classes, which
 * say how it looks while it is off (DESIGN.md, Buttons).
 */
export function SubmitButton({ waiting, busy, off, onClick, children, ...button }: Props) {
  // True from the press until the server has answered. Only a browser knows that.
  const { pending } = useFormStatus()
  const isWaiting = busy ?? pending
  const isOff = isWaiting || pending || off
  return (
    <button
      type="submit"
      aria-disabled={isOff || undefined}
      aria-busy={isWaiting || undefined}
      onClick={(event) => (isOff ? event.preventDefault() : onClick?.(event))}
      {...button}
    >
      <span className="inline-grid">
        <span className={`${FORM_CELL} ${isWaiting ? "invisible label-out" : "label-in"}`}>
          {children}
        </span>
        <span
          className={`${FORM_CELL} label-below ${isWaiting ? "label-in" : "invisible label-out"}`}
        >
          {isWaiting ? <Spinner /> : <span className="size-5 shrink-0" />}
          {waiting}
        </span>
      </span>
    </button>
  )
}
