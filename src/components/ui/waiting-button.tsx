import type { ComponentProps } from "react"

import { Spinner } from "@/components/ui/spinner"

export type WaitingButtonProps = Omit<ComponentProps<"button">, "disabled"> & {
  /** The label's progressive form ("Saving"), led by the spinner while the button waits. */
  waiting: string
  /** Whether what it was pressed for is on its way. */
  isWaiting: boolean
  /** Whether it takes no press, though nothing that it says is on its way. */
  isOff?: boolean | undefined
}

// The label and its progressive form share one grid cell, the one not shown hidden, so the button
// is as wide as the wider of the two either way and keeps its width as it is pressed. A hidden
// form is out of the button's name as well as out of sight. Before the press an empty 20 px box
// holds the spinner's place, so no spinner turns unseen. In the store's design the old words lift away as
// the new ones come up (theme.css's label-in and label-out).
const FORM_CELL = "inline-flex items-center justify-center gap-2 [grid-area:1/1]"

/**
 * A button that takes one press: while it waits it is off, and says what it does. It is marked
 * `aria-disabled` and never `disabled`, which would drop the keyboard's focus, so it takes each press and
 * lets none through, Enter in a field too. A caller gives it a button's classes, which say how it looks while
 * it is off (DESIGN.md, Buttons).
 */
export function WaitingButton({
  type = "button",
  waiting,
  isWaiting,
  isOff,
  onClick,
  children,
  ...button
}: WaitingButtonProps) {
  const takesNone = isWaiting || isOff
  return (
    <button
      type={type}
      aria-disabled={takesNone || undefined}
      aria-busy={isWaiting || undefined}
      onClick={(event) => (takesNone ? event.preventDefault() : onClick?.(event))}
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
