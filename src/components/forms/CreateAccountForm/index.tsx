"use client"

import { FormError } from "@/components/forms/FormError"
import { FormItem } from "@/components/forms/FormItem"
import { Message } from "@/components/Message"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SubmitButton } from "@/components/ui/submit-button"
import { reasonOf, wordsFor, type Refusal } from "@/lib/answers"
import { NoAnswer, send } from "@/lib/send"
import { useAuth } from "@/providers/Auth"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { getSafeRedirect } from "payload/shared"
import React, { useCallback, useRef, useState, useTransition } from "react"
import { useForm } from "react-hook-form"

type FormData = {
  email: string
  password: string
  passwordConfirm: string
}

export const CreateAccountForm: React.FC = () => {
  const searchParams = useSearchParams()
  const allParams = searchParams.toString() ? `?${searchParams.toString()}` : ""
  const { login } = useAuth()
  const router = useRouter()
  const [isLeaving, leave] = useTransition()
  const [error, setError] = useState<null | string>(null)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    watch,
  } = useForm<FormData>()

  const password = useRef({})
  password.current = watch("password", "")

  // Whether a press before this one got no answer. It may have made the account.
  const isUnanswered = useRef(false)
  const onSubmit = useCallback(
    async (data: FormData) => {
      setError(null)
      try {
        const made = await send<Refusal>("users", { data })
        const reason = reasonOf(made.body) ?? "There was an error creating the account."
        if (!made.ok && !isUnanswered.current) return setError(reason)
        // An account that the lost press made has this password, so it signs in to it. Any other refuses it.
        await login(data).catch((error) => {
          throw made.ok || error instanceof NoAnswer ? error : new Error(reason)
        })
        const redirect = getSafeRedirect({
          fallbackTo: `/account?success=${encodeURIComponent("Account created successfully")}`,
          redirectTo: searchParams.get("redirect") ?? "",
        })
        leave(() => router.push(redirect))
      } catch (error) {
        isUnanswered.current ||= error instanceof NoAnswer
        setError(wordsFor(error, (error as Error).message))
      }
    },
    [login, router, searchParams]
  )

  return (
    <form className="max-w-lg py-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="prose dark:prose-invert mb-6">
        <p>
          {`This is where new customers can signup and create a new account. To manage all users, `}
          <Link href="/admin/collections/users">login to the admin dashboard</Link>.
        </p>
      </div>

      <Message error={error} />

      <div className="flex flex-col gap-8 mb-8">
        <FormItem>
          <Label htmlFor="email" className="mb-2">
            Email Address
          </Label>
          <Input
            id="email"
            {...register("email", { required: "Email is required." })}
            type="email"
          />
          {errors.email && <FormError message={errors.email.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="password" className="mb-2">
            New password
          </Label>
          <Input
            id="password"
            {...register("password", { required: "Password is required." })}
            type="password"
          />
          {errors.password && <FormError message={errors.password.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="passwordConfirm" className="mb-2">
            Confirm Password
          </Label>
          <Input
            id="passwordConfirm"
            {...register("passwordConfirm", {
              required: "Please confirm your password.",
              validate: (value) => value === password.current || "The passwords do not match",
            })}
            type="password"
          />
          {errors.passwordConfirm && <FormError message={errors.passwordConfirm.message} />}
        </FormItem>
      </div>
      <SubmitButton
        className={buttonVariants()}
        busy={isSubmitting || isLeaving}
        waiting="Creating account"
      >
        Create Account
      </SubmitButton>

      <div className="prose dark:prose-invert mt-8">
        <p>
          {"Already have an account? "}
          <Link href={`/login${allParams}`}>Login</Link>
        </p>
      </div>
    </form>
  )
}
