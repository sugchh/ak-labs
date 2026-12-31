"use client"

import { FormError } from "@/components/forms/FormError"
import { FormItem } from "@/components/forms/FormItem"
import { Message } from "@/components/Message"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SubmitButton } from "@/components/ui/submit-button"
import { answerOf, wordsFor } from "@/lib/answers"
import { NoAnswer } from "@/lib/send"
import { useAuth } from "@/providers/Auth"
import React, { Fragment, useCallback, useState } from "react"
import { useForm } from "react-hook-form"
import { sendOrderAccessEmail } from "./sendOrderAccessEmail"

type FormData = {
  email: string
  orderID: string
}

type Props = {
  initialEmail?: string
}

export const FindOrderForm: React.FC<Props> = ({ initialEmail }) => {
  const { user } = useAuth()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  // Whether a press got no answer. It may have sent an email of its own.
  const [isUnanswered, setIsUnanswered] = useState(false)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<FormData>({
    defaultValues: {
      email: initialEmail || user?.email,
    },
  })

  const onSubmit = useCallback(async ({ email, orderID }: FormData) => {
    setSubmitError(null)
    const refused = "Something went wrong. Try again."
    try {
      const result = await answerOf(sendOrderAccessEmail({ email, orderID }))
      if (result.success) setSuccess(true)
      else setSubmitError(result.error || refused)
    } catch (error) {
      setIsUnanswered((before) => before || error instanceof NoAnswer)
      setSubmitError(wordsFor(error, refused))
    }
  }, [])

  if (success) {
    return (
      <Fragment>
        <h1 className="text-xl mb-4">Check your email</h1>
        <div className="prose dark:prose-invert">
          <p>
            {`If an order exists with the provided email and order ID, we've sent you an email with a link to view your order details.`}
          </p>
          {isUnanswered && <p>If two emails come, the link in either opens your order.</p>}
        </div>
      </Fragment>
    )
  }

  return (
    <Fragment>
      <h1 className="text-xl mb-4">Find my order</h1>
      <div className="prose dark:prose-invert mb-8">
        <p>{`Please enter your email and order ID below. We'll send you a link to view your order.`}</p>
      </div>
      <form className="max-w-lg flex flex-col gap-8" onSubmit={handleSubmit(onSubmit)}>
        <FormItem>
          <Label htmlFor="email" className="mb-2">
            Email address
          </Label>
          <Input
            id="email"
            {...register("email", { required: "Email is required." })}
            type="email"
          />
          {errors.email && <FormError message={errors.email.message} />}
        </FormItem>
        <FormItem>
          <Label htmlFor="orderID" className="mb-2">
            Order ID
          </Label>
          <Input
            id="orderID"
            {...register("orderID", {
              required: "Order ID is required.",
            })}
            type="text"
          />
          {errors.orderID && <FormError message={errors.orderID.message} />}
        </FormItem>
        <Message className="my-0" error={submitError} />
        <SubmitButton
          className={buttonVariants({ className: "self-start" })}
          busy={isSubmitting}
          waiting="Finding order"
        >
          Find order
        </SubmitButton>
      </form>
    </Fragment>
  )
}
