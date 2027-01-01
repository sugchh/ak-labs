import { useEffect, useEffectEvent } from "react"
import { useForm, type FieldValues, type Path, type UseFormProps } from "react-hook-form"

import { useFailure } from "@/lib/answers"

/**
 * The fields of a form, and what it says of a press that came to nothing. Words go as soon as what they are
 * about changes: a field's at its first change, and the form's at any. None comes back before the next press,
 * so nobody reads that a field is wrong while they put it right. `together` are the fields that one check is
 * about, such as a password and the same one again. `lost` is what the form says first when a press got no
 * answer.
 */
export function useFields<Fields extends FieldValues>({
  together = [],
  lost,
  ...options
}: Pick<UseFormProps<Fields>, "defaultValues"> & {
  together?: Path<Fields>[]
  lost?: string
} = {}) {
  // Form.tsx gives the focus, and the words above go by themselves.
  const form = useForm<Fields>({ ...options, shouldFocusError: false, reValidateMode: "onSubmit" })
  const press = useFailure(lost)
  const onChange = useEffectEvent((name?: string) => {
    if (!name) return
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- react-hook-form names a field of this form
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
