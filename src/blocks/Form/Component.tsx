"use client"
import type { Form as FormType } from "@payloadcms/plugin-form-builder/types"

import { useRouter } from "next/navigation"
import React, { useCallback, useState } from "react"
import { FormProvider, type FieldValues } from "react-hook-form"
import { RichText } from "@/components/RichText"
import { Form } from "@/components/forms/Form"
import { useFields } from "@/components/forms/useFields"
import { FormAnswer } from "@/components/forms/FormAnswer"
import { Message } from "@/components/Message"
import { buttonVariants } from "@/components/ui/button"
import { SubmitButton } from "@/components/ui/submit-button"
import { reasonOf, type Refusal } from "@/lib/answers"
import { send } from "@/lib/send"
import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical"

import { buildInitialFormState } from "./buildInitialFormState"
import { fields } from "./fields"
import type { DefaultDocumentIDType } from "payload"

export type Value = unknown

export interface Property {
  [key: string]: Value
}

export interface Data {
  [key: string]: Property | Property[]
}

export type FormBlockType = {
  blockName?: string
  blockType?: "formBlock"
  enableIntro: boolean
  form: FormType
  introContent?: SerializedEditorState
}

export const FormBlock: React.FC<
  FormBlockType & {
    id?: DefaultDocumentIDType
  }
> = (props) => {
  const {
    enableIntro,
    form: formFromProps,
    form: { id: formID, confirmationMessage, confirmationType, redirect, submitButtonLabel } = {},
    introContent,
  } = props

  const {
    form: formMethods,
    failure,
    say,
    fail,
  } = useFields<FieldValues>({
    defaultValues: buildInitialFormState(formFromProps.fields),
  })
  const {
    control,
    formState: { errors, isSubmitting, submitCount },
    handleSubmit,
    register,
  } = formMethods

  const [hasSubmitted, setHasSubmitted] = useState<boolean>()
  const router = useRouter()

  const onSubmit = useCallback(
    async (data: Data) => {
      say(null)
      const refused = "Something went wrong. Try again."
      const submissionData = Object.entries(data).map(([name, value]) => ({ field: name, value }))
      try {
        const { ok, body } = await send<Refusal>("form-submissions", {
          data: { form: formID, submissionData },
        })
        if (!ok) return say(reasonOf(body) ?? refused)
        setHasSubmitted(true)
        if (confirmationType === "redirect" && redirect?.url) router.push(redirect.url)
      } catch (error) {
        fail(error, refused)
      }
    },
    [router, formID, redirect, confirmationType, say, fail]
  )

  return (
    <div className="container lg:max-w-3xl">
      {enableIntro && introContent && !hasSubmitted && (
        <RichText className="mb-8 lg:mb-12" data={introContent} enableGutter={false} />
      )}
      <div className="p-4 lg:p-6 border border-border rounded-[0.8rem]">
        <FormProvider {...formMethods}>
          {hasSubmitted && confirmationType === "message" && (
            <FormAnswer>
              <RichText data={confirmationMessage} />
            </FormAnswer>
          )}
          {!hasSubmitted && (
            <Form id={formID} presses={submitCount} onSubmit={handleSubmit(onSubmit)}>
              <div className="mb-4 last:mb-0">
                {formFromProps &&
                  formFromProps.fields &&
                  formFromProps.fields?.map((field, index) => {
                    const Field: React.FC<any> | undefined =
                      fields?.[field.blockType as keyof typeof fields]

                    if (Field) {
                      return (
                        <div className="mb-6 last:mb-0" key={index}>
                          <Field
                            form={formFromProps}
                            {...field}
                            {...formMethods}
                            control={control}
                            errors={errors}
                            register={register}
                          />
                        </div>
                      )
                    }
                    return null
                  })}
              </div>

              <Message error={failure} />
              <SubmitButton
                busy={isSubmitting}
                className={buttonVariants()}
                form={formID}
                waiting="Sending"
              >
                {submitButtonLabel}
              </SubmitButton>
            </Form>
          )}
        </FormProvider>
      </div>
    </div>
  )
}
