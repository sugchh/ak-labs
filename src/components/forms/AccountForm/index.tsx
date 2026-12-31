"use client"

import { FormError } from "@/components/forms/FormError"
import { FormItem } from "@/components/forms/FormItem"
import { Message } from "@/components/Message"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SubmitButton } from "@/components/ui/submit-button"
import { useFailure } from "@/lib/answers"
import { send } from "@/lib/send"
import { User } from "@/payload-types"
import { useAuth } from "@/providers/Auth"
import { useRouter } from "next/navigation"
import React, { Fragment, useCallback, useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

type FormData = {
  email: string
  name: User["name"]
  password: string
  passwordConfirm: string
}

export const AccountForm: React.FC = () => {
  const { setUser, user } = useAuth()
  const [changePassword, setChangePassword] = useState(false)
  const { failure, say, fail } = useFailure()

  const {
    formState: { errors, isSubmitting, isDirty },
    handleSubmit,
    register,
    reset,
    watch,
  } = useForm<FormData>()

  const password = useRef({})
  password.current = watch("password", "")

  const router = useRouter()

  const onSubmit = useCallback(
    async (data: FormData) => {
      if (!user) return
      say(null)
      const refused = "There was a problem updating your account."
      try {
        const { ok, body } = await send<{ doc: User }>(`users/${user.id}`, {
          method: "PATCH",
          data,
        })
        if (!ok || !body) return say(refused)
        const { doc } = body
        setUser(doc)
        toast.success("Successfully updated account.")
        setChangePassword(false)
        reset({ name: doc.name, email: doc.email, password: "", passwordConfirm: "" })
      } catch (error) {
        fail(error, refused)
      }
    },
    [user, setUser, reset, say, fail]
  )

  useEffect(() => {
    if (user === null) {
      router.push(
        `/login?error=${encodeURIComponent(
          "You must be logged in to view this page."
        )}&redirect=${encodeURIComponent("/account")}`
      )
    }

    // The account can come late, on a slow line, so what was typed meanwhile stays.
    if (user) {
      reset(
        { name: user.name, email: user.email, password: "", passwordConfirm: "" },
        { keepDirtyValues: true }
      )
    }
  }, [user, router, reset])

  // Before the other fields come, since a reset once they stand there takes away what is typed meanwhile.
  const showOtherFields = () => {
    reset()
    say(null)
    setChangePassword(!changePassword)
  }

  return (
    <form className="max-w-xl" onSubmit={handleSubmit(onSubmit)}>
      {!changePassword ? (
        <Fragment>
          <div className="prose dark:prose-invert mb-8">
            <p className="">
              {"Change your account details below, or "}
              <Button
                className="px-0 text-inherit underline hover:cursor-pointer"
                onClick={showOtherFields}
                type="button"
                variant="link"
              >
                click here
              </Button>
              {" to change your password."}
            </p>
          </div>

          <div className="flex flex-col gap-8 mb-8">
            <FormItem>
              <Label htmlFor="email" className="mb-2">
                Email Address
              </Label>
              <Input
                id="email"
                {...register("email", { required: "Please provide an email." })}
                type="email"
              />
              {errors.email && <FormError message={errors.email.message} />}
            </FormItem>

            <FormItem>
              <Label htmlFor="name" className="mb-2">
                Name
              </Label>
              <Input
                id="name"
                {...register("name", { required: "Please provide a name." })}
                type="text"
              />
              {errors.name && <FormError message={errors.name.message} />}
            </FormItem>
          </div>
        </Fragment>
      ) : (
        <Fragment>
          <div className="prose dark:prose-invert mb-8">
            <p>
              {"Change your password below, or "}
              <Button
                className="px-0 text-inherit underline hover:cursor-pointer"
                onClick={showOtherFields}
                type="button"
                variant="link"
              >
                cancel
              </Button>
              .
            </p>
          </div>

          <div className="flex flex-col gap-8 mb-8">
            <FormItem>
              <Label htmlFor="password" className="mb-2">
                New password
              </Label>
              <Input
                id="password"
                {...register("password", { required: "Please provide a new password." })}
                type="password"
              />
              {errors.password && <FormError message={errors.password.message} />}
            </FormItem>

            <FormItem>
              <Label htmlFor="passwordConfirm" className="mb-2">
                Confirm password
              </Label>
              <Input
                id="passwordConfirm"
                {...register("passwordConfirm", {
                  required: "Please confirm your new password.",
                  validate: (value) => value === password.current || "The passwords do not match",
                })}
                type="password"
              />
              {errors.passwordConfirm && <FormError message={errors.passwordConfirm.message} />}
            </FormItem>
          </div>
        </Fragment>
      )}
      <Message error={failure} />
      <SubmitButton
        className={buttonVariants()}
        busy={isSubmitting}
        // Until the store has said whose details these are, there is nobody to save them for.
        off={!isDirty || !user}
        waiting={changePassword ? "Changing password" : "Updating account"}
      >
        {changePassword ? "Change Password" : "Update Account"}
      </SubmitButton>
    </form>
  )
}
