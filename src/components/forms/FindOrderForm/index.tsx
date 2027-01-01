"use client"

import { Form } from "@/components/forms/Form"
import { FormAnswer } from "@/components/forms/FormAnswer"
import { FormItem } from "@/components/forms/FormItem"
import { email as emailRule, needed } from "@/components/forms/rules"
import { useFields } from "@/components/forms/useFields"
import { Message } from "@/components/Message"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SubmitButton } from "@/components/ui/submit-button"
import { answerOf } from "@/lib/answers"
import { defined } from "@/lib/defined"
import { useAuth } from "@/providers/Auth"
import React, { Fragment, useCallback, useState } from "react"
import { sendOrderAccessEmail } from "./sendOrderAccessEmail"

type FormData = {
  email: string
  orderID: string
}

type Props = {
  initialEmail?: string | undefined
}

export const FindOrderForm: React.FC<Props> = ({ initialEmail }) => {
  const { user } = useAuth()
  // A press that got no answer may have sent an email of its own.
  const { form, failure, say, fail, isUnanswered } = useFields<FormData>({
    defaultValues: defined({ email: initialEmail || user?.email }),
  })
  const [success, setSuccess] = useState(false)

  const {
    formState: { errors, isSubmitting, submitCount },
    handleSubmit,
    register,
  } = form

  const onSubmit = useCallback(
    async ({ email, orderID }: FormData) => {
      say(null)
      const refused = "Something went wrong. Try again."
      try {
        const result = await answerOf(sendOrderAccessEmail({ email, orderID }))
        if (result.success) setSuccess(true)
        else say(result.error || refused)
      } catch (error) {
        fail(error, refused)
      }
    },
    [say, fail]
  )

  if (success) {
    return (
      <FormAnswer>
        <h1 className="text-xl mb-4">Check your email</h1>
        <div className="prose dark:prose-invert">
          <p>
            {`If an order exists with the provided email and order ID, we've sent you an email with a link to view your order details.`}
          </p>
          {isUnanswered && <p>If two emails come, the link in either opens your order.</p>}
        </div>
      </FormAnswer>
    )
  }

  return (
    <Fragment>
      <h1 className="text-xl mb-4">Find my order</h1>
      <div className="prose dark:prose-invert mb-8">
        <p>{`Please enter your email and order ID below. We'll send you a link to view your order.`}</p>
      </div>
      <Form
        className="max-w-lg flex flex-col gap-8"
        presses={submitCount}
        onSubmit={handleSubmit(onSubmit)}
      >
        <FormItem error={errors.email?.message}>
          <Label htmlFor="email" className="mb-2">
            Email address
          </Label>
          <Input id="email" {...register("email", emailRule)} type="email" />
        </FormItem>
        <FormItem error={errors.orderID?.message}>
          <Label htmlFor="orderID" className="mb-2">
            Order ID
          </Label>
          <Input
            id="orderID"
            {...register("orderID", needed("Enter your order ID."))}
            type="text"
          />
        </FormItem>
        <Message className="my-0" error={failure} />
        <SubmitButton
          className={buttonVariants({ className: "self-start" })}
          busy={isSubmitting}
          waiting="Finding order"
        >
          Find order
        </SubmitButton>
      </Form>
    </Fragment>
  )
}
