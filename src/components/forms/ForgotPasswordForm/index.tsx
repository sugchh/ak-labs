"use client"

import { FormError } from "@/components/forms/FormError"
import { FormItem } from "@/components/forms/FormItem"
import { Message } from "@/components/Message"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SubmitButton } from "@/components/ui/submit-button"
import { wordsFor } from "@/lib/answers"
import { NoAnswer, send } from "@/lib/send"
import Link from "next/link"
import React, { Fragment, useCallback, useState } from "react"
import { useForm } from "react-hook-form"

type FormData = {
  email: string
}

export const ForgotPasswordForm: React.FC = () => {
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  // Whether a press got no answer. It may have sent an email of its own.
  const [isUnanswered, setIsUnanswered] = useState(false)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<FormData>()

  const onSubmit = useCallback(async (data: FormData) => {
    setError("")
    const refused = "There was a problem while attempting to send you a password reset email."
    try {
      const { ok } = await send("users/forgot-password", { data })
      if (ok) setSuccess(true)
      else setError(`${refused} Try again.`)
    } catch (error) {
      setIsUnanswered((before) => before || error instanceof NoAnswer)
      setError(wordsFor(error, refused))
    }
  }, [])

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
          <form className="max-w-lg" onSubmit={handleSubmit(onSubmit)}>
            <Message className="mb-8" error={error} />

            <FormItem className="mb-8">
              <Label htmlFor="email" className="mb-2">
                Email address
              </Label>
              <Input
                id="email"
                {...register("email", { required: "Please provide your email." })}
                type="email"
              />
              {errors.email && <FormError message={errors.email.message} />}
            </FormItem>

            <SubmitButton
              className={buttonVariants()}
              busy={isSubmitting}
              waiting="Sending the link"
            >
              Forgot Password
            </SubmitButton>
          </form>
        </React.Fragment>
      )}
      {success && (
        <React.Fragment>
          <h1 className="text-xl mb-4">Request submitted</h1>
          <div className="prose dark:prose-invert">
            <p>Check your email for a link that will allow you to securely reset your password.</p>
            {isUnanswered && <p>If two emails come, use the link in the newer one.</p>}
          </div>
        </React.Fragment>
      )}
    </Fragment>
  )
}
