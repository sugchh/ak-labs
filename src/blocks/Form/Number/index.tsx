import type { TextField } from "@payloadcms/plugin-form-builder/types"
import type { FieldErrorsImpl, FieldValues, UseFormRegister } from "react-hook-form"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import React from "react"

import { Width } from "../Width"
import { FormItem } from "@/components/forms/FormItem"
import { neededWords, wordsAbout } from "../wordsAbout"
export const Number: React.FC<
  TextField & {
    errors: Partial<
      FieldErrorsImpl<{
        [x: string]: any
      }>
    >
    register: UseFormRegister<FieldValues>
  }
> = ({ name, defaultValue, errors, label, register, required: requiredFromProps, width }) => {
  return (
    <Width width={width}>
      <FormItem error={wordsAbout(errors[name])}>
        <Label htmlFor={name}>{label}</Label>
        <Input
          defaultValue={defaultValue}
          id={name}
          type="number"
          {...register(name, {
            required: neededWords(label || name, requiredFromProps),
          })}
        />
      </FormItem>
    </Width>
  )
}
