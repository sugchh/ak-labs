"use client"

import { Form } from "@/components/forms/Form"
import { FormAnswer } from "@/components/forms/FormAnswer"
import { FormItem } from "@/components/forms/FormItem"
import { Message } from "@/components/Message"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SubmitButton } from "@/components/ui/submit-button"
import { useFailure } from "@/lib/answers"
import { send } from "@/lib/send"
import Link from "next/link"
import React, { Fragment, useCallback, useState } from "react"
import { useForm } from "react-hook-form"

type FormData = {
  email: string
}

export const ForgotPasswordForm: React.FC = () => {
  // A press that got no answer may have sent an email of its own.
  const { failure, say, fail, isUnanswered } = useFailure()
  const [success, setSuccess] = useState(false)

  const {
    formState: { errors, isSubmitting, submitCount },
    handleSubmit,
    register,
  } = useForm<FormData>({ shouldFocusError: false })

  const onSubmit = useCallback(
    async (data: FormData) => {
      say(null)
      const refused = "There was a problem while attempting to send you a password reset email."
      try {
        const { ok } = await send("users/forgot-password", { data })
        if (ok) setSuccess(true)
        else say(`${refused} Try again.`)
      } catch (error) {
        fail(error, refused)
      }
    },
    [say, fail]
  )

  return (
    <Fragment>
      {!success && (
        <React.Fragment>
          <h1 className="text-xl mb-4">Forgot Password</h1>
          <div className="prose dark:prose-invert mb-8">
            <p>
              {`Please enter your email below. You will receive an email message with instructions on
              how to reset your password. To manage your all users, `}
              <Link href="/admin/collections/users">login to the admin dashboard</Link>.
            </p>
          </div>
          <Form className="max-w-lg" presses={submitCount} onSubmit={handleSubmit(onSubmit)}>
            <Message className="mb-8" error={failure} />

            <FormItem className="mb-8" error={errors.email?.message}>
              <Label htmlFor="email" className="mb-2">
                Email address
              </Label>
              <Input
                id="email"
                {...register("email", { required: "Please provide your email." })}
                type="email"
              />
            </FormItem>

            <SubmitButton
              className={buttonVariants()}
              busy={isSubmitting}
              waiting="Sending the link"
            >
              Forgot Password
            </SubmitButton>
          </Form>
        </React.Fragment>
      )}
      {success && (
        <FormAnswer>
          <h1 className="text-xl mb-4">Request submitted</h1>
          <div className="prose dark:prose-invert">
            <p>Check your email for a link that will allow you to securely reset your password.</p>
            {isUnanswered && <p>If two emails come, use the link in the newer one.</p>}
          </div>
        </FormAnswer>
      )}
    </Fragment>
  )
}
