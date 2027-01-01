import { createContext, use, useId, type ReactNode } from "react"

import { FormError } from "@/components/forms/FormError"
import { cn } from "@/utilities/cn"

/** The id of the words about the field that a control stands in, if the form refused it. */
const Refused = createContext<string | undefined>(undefined)

/** What ties a control to the words about it. Every control of `components/ui` takes it by itself. */
export function useRefused() {
  const words = use(Refused)
  return words && ({ "aria-invalid": true, "aria-describedby": words } as const)
}

/** One field of a form: its label, its control, and why the form refused it, if it did. */
export function FormItem({
  className,
  error,
  children,
}: {
  className?: string
  error?: string | undefined
  children: ReactNode
}) {
  const words = useId()
  return (
    <Refused value={error ? words : undefined}>
      <div data-slot="form-item" className={cn("flex scroll-my-4 flex-col gap-2", className)}>
        {children}
        {error && <FormError id={words}>{error}</FormError>}
      </div>
    </Refused>
  )
}
