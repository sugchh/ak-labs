import { useEffect, useRef, type ComponentProps } from "react"

import { takeFocus } from "@/lib/page-focus"

/**
 * A form of fields. After a press that it refuses by itself, its first refused field takes the focus, so that a
 * screen reader reads the field with its words, and stands on the screen with all of them (FRM-68). `presses` is
 * react-hook-form's `submitCount`. The form's own way to give the focus is off (`shouldFocusError: false`): it
 * comes before the words do, and never again to a field that has the focus already. The browser's own way to
 * refuse is off too (`noValidate`): it is a bubble in the browser's words (FRM-71).
 */
export function Form({ presses, ...props }: ComponentProps<"form"> & { presses: number }) {
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (presses === 0) return
    const field = form.current!.querySelector<HTMLElement>("[aria-invalid=true]")
    if (field) takeFocus(field, field.closest("[data-slot=form-item]") ?? field)
  }, [presses])
  return <form ref={form} noValidate {...props} />
}
