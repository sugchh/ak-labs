import { act, type ComponentType } from "react"
import { createRoot } from "react-dom/client"
import { FormProvider, useForm } from "react-hook-form"
import { expect, it } from "vitest"

import { fields } from "./fields"

// FRM-71, for a form that the store owner writes. forms.e2e.spec.ts has one in a browser, and here are the
// other kinds of field that it may hold.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function Ask({ kind }: { kind: keyof typeof fields }) {
  const form = useForm()
  const Field = fields[kind] as ComponentType<Record<string, unknown>>
  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(() => {})}>
        <Field
          {...form}
          errors={form.formState.errors}
          name="answer"
          label="your answer"
          options={[]}
          required
        />
      </form>
    </FormProvider>
  )
}

it.each(["text", "textarea", "number", "select", "state", "country"] as const)(
  "an empty field says what it needs, by its own name: %s",
  async (kind) => {
    const box = document.body.appendChild(document.createElement("div"))
    const root = createRoot(box)
    await act(async () => root.render(<Ask kind={kind} />))
    await act(async () => box.querySelector("form")!.requestSubmit())
    expect(box.textContent).toContain("Your answer is required.")
    await act(async () => root.unmount())
  }
)
