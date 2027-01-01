"use client"

import { Form } from "@/components/forms/Form"
import { FormItem } from "@/components/forms/FormItem"
import { email, needed } from "@/components/forms/rules"
import { useFields } from "@/components/forms/useFields"
import { Message } from "@/components/Message"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SubmitButton } from "@/components/ui/submit-button"
import { useAuth } from "@/providers/Auth"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { getSafeRedirect } from "payload/shared"
import React, { useCallback, useState, useTransition } from "react"

type FormData = {
  email: string
  password: string
}

export const LoginForm: React.FC = () => {
  const searchParams = useSearchParams()
  const allParams = searchParams.toString() ? `?${searchParams.toString()}` : ""
  const [redirect] = useState(() =>
    getSafeRedirect({
      fallbackTo: "/account",
      redirectTo: searchParams.get("redirect") ?? "",
    })
  )
  const { login } = useAuth()
  const router = useRouter()
  const [isLeaving, leave] = useTransition()

  const { form, failure, say, fail } = useFields<FormData>({
    lost: "We couldn’t sign you in.",
  })
  const {
    formState: { errors, isSubmitting, submitCount },
    handleSubmit,
    register,
  } = form

  const onSubmit = useCallback(
    async (data: FormData) => {
      say(null)
      try {
        await login(data)
        leave(() => router.push(redirect))
      } catch (error) {
        fail(error, "There was an error with the credentials provided. Try again.")
      }
    },
    [login, router, redirect, say, fail]
  )

  return (
    <Form className="" presses={submitCount} onSubmit={handleSubmit(onSubmit)}>
      <Message className="classes.message" error={failure} />
      <div className="flex flex-col gap-8">
        <FormItem error={errors.email?.message}>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" {...register("email", email)} />
        </FormItem>

        <FormItem error={errors.password?.message}>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            {...register("password", needed("Enter your password."))}
          />
        </FormItem>

        <div className="text-primary/70 mb-6 prose prose-a:hover:text-primary dark:prose-invert">
          <p>
            Forgot your password?{" "}
            <Link href={`/forgot-password${allParams}`}>Click here to reset it</Link>
          </p>
        </div>
      </div>

      <div className="flex gap-4 justify-between">
        <Button asChild variant="outline" size="lg">
          <Link href={`/create-account${allParams}`} className="grow max-w-[50%]">
            Create an account
          </Link>
        </Button>
        <SubmitButton
          className={buttonVariants({ size: "lg", className: "grow" })}
          busy={isSubmitting || isLeaving}
          waiting="Signing in"
        >
          Continue
        </SubmitButton>
      </div>
    </Form>
  )
}
