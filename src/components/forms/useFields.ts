import { useEffect, useEffectEvent } from "react"
import { useForm, type FieldValues, type Path, type UseFormProps } from "react-hook-form"

import { useFailure } from "@/lib/answers"

/**
 * The fields of a form, and what it says of a press that came to nothing. Words go as soon as what they are
 * about changes: a field's at its first change, and the form's at any. None comes back before the next press,
 * so nobody reads that a field is wrong while they put it right. `together` are the fields that one check is
 * about, such as a password and the same one again.
 */
export function useFields<Fields extends FieldValues>({
  together = [],
  ...options
}: Pick<UseFormProps<Fields>, "defaultValues"> & { together?: Path<Fields>[] } = {}) {
  // Form.tsx gives the focus, and the words above go by themselves.
  const form = useForm<Fields>({ ...options, shouldFocusError: false, reValidateMode: "onSubmit" })
  const press = useFailure()
  const onChange = useEffectEvent((name?: string) => {
    if (!name) return
    const field = name as Path<Fields>
    form.clearErrors(together.includes(field) ? together : field)
    press.say(null)
  })
  const { subscribe } = form
  useEffect(
    () =>
      subscribe({ formState: { values: true }, callback: ({ name: field }) => onChange(field) }),
    [subscribe]
  )
  return { form, ...press }
}
