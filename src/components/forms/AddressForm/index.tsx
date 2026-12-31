"use client"
import React, { useCallback, useState } from "react"
import { useForm } from "react-hook-form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAddresses } from "@payloadcms/plugin-ecommerce/client/react"
import { defaultCountries as supportedCountries } from "@payloadcms/plugin-ecommerce/client/react"
import { Address, Config } from "@/payload-types"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { titles } from "./constants"
import { buttonVariants } from "@/components/ui/button"
import { SubmitButton } from "@/components/ui/submit-button"
import { Message } from "@/components/Message"
import { answerOf, Refused, wordsFor } from "@/lib/answers"
import { NoAnswer, send } from "@/lib/send"
import { deepMergeSimple } from "payload/shared"
import { FormError } from "@/components/forms/FormError"
import { FormItem } from "@/components/forms/FormItem"

type AddressFormValues = {
  title?: string | null
  firstName?: string | null
  lastName?: string | null
  company?: string | null
  addressLine1?: string | null
  addressLine2?: string | null
  city?: string | null
  state?: string | null
  postalCode?: string | null
  country?: string | null
  phone?: string | null
}

type Props = {
  addressID?: Config["db"]["defaultIDType"]
  initialData?: Omit<Address, "country" | "id" | "updatedAt" | "createdAt"> & { country?: string }
  callback?: (data: Partial<Address>) => void
  /**
   * If true, the form will not submit to the API.
   */
  skipSubmission?: boolean
}

/** The shop plugin gives a refusal and a lost line both as a line of text. The store's answer is in one. */
function tellRefusal(error: Error): never {
  throw error.message.includes('"errors":') ? new Refused() : error
}

/**
 * The number of the shopper's address with these words, if they have one. A press that got no answer may
 * have saved it, so the next one saves it again in its place, and not once more beside it.
 */
async function savedAlready(words: AddressFormValues) {
  const { body } = await send<{ docs: Address[] }>("addresses?depth=0&pagination=false", {
    method: "GET",
  })
  const isSame = (address: Address) =>
    Object.entries(words).every(
      ([field, word]) => (address[field as keyof Address] || "") === (word || "")
    )
  return body?.docs.find(isSame)?.id
}

export const AddressForm: React.FC<Props> = ({
  addressID,
  initialData,
  callback,
  skipSubmission,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<AddressFormValues>({
    defaultValues: initialData,
  })

  const { createAddress, updateAddress } = useAddresses()

  const [error, setError] = useState<null | string>(null)
  // Whether a press before this one got no answer. It may have saved the address.
  const [isUnanswered, setIsUnanswered] = useState(false)

  const onSubmit = useCallback(
    async (data: AddressFormValues) => {
      const newData = deepMergeSimple(initialData || {}, data)
      setError(null)
      try {
        if (!skipSubmission) {
          const id = addressID ?? (isUnanswered ? await savedAlready(data) : undefined)
          const saving = id ? updateAddress(id, newData) : createAddress(newData)
          await answerOf(saving.catch(tellRefusal))
        }
        callback?.(newData)
      } catch (error) {
        setIsUnanswered((before) => before || error instanceof NoAnswer)
        setError(wordsFor(error, "There was a problem saving the address."))
      }
    },
    [initialData, skipSubmission, callback, addressID, updateAddress, createAddress, isUnanswered]
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <FormItem className="shrink">
            <Label htmlFor="title">Title</Label>

            <Select
              {...register("title")}
              onValueChange={(value) => {
                setValue("title", value, { shouldValidate: true })
              }}
              defaultValue={initialData?.title || ""}
            >
              <SelectTrigger id="title">
                <SelectValue placeholder="Title" />
              </SelectTrigger>
              <SelectContent>
                {titles.map((title) => (
                  <SelectItem key={title} value={title}>
                    {title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.title && <FormError message={errors.title.message} />}
          </FormItem>

          <FormItem>
            <Label htmlFor="firstName">First name*</Label>
            <Input
              id="firstName"
              autoComplete="given-name"
              {...register("firstName", { required: "First name is required." })}
            />
            {errors.firstName && <FormError message={errors.firstName.message} />}
          </FormItem>

          <FormItem>
            <Label htmlFor="lastName">Last name*</Label>
            <Input
              autoComplete="family-name"
              id="lastName"
              {...register("lastName", { required: "Last name is required." })}
            />
            {errors.lastName && <FormError message={errors.lastName.message} />}
          </FormItem>
        </div>

        <FormItem>
          <Label htmlFor="phone">Phone</Label>
          <Input type="tel" id="phone" autoComplete="mobile tel" {...register("phone")} />
          {errors.phone && <FormError message={errors.phone.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="company">Company</Label>
          <Input id="company" autoComplete="organization" {...register("company")} />
          {errors.company && <FormError message={errors.company.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="addressLine1">Address line 1*</Label>
          <Input
            id="addressLine1"
            autoComplete="address-line1"
            {...register("addressLine1", { required: "Address line 1 is required." })}
          />
          {errors.addressLine1 && <FormError message={errors.addressLine1.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="addressLine2">Address line 2</Label>
          <Input id="addressLine2" autoComplete="address-line2" {...register("addressLine2")} />
          {errors.addressLine2 && <FormError message={errors.addressLine2.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="city">City*</Label>
          <Input
            id="city"
            autoComplete="address-level2"
            {...register("city", { required: "City is required." })}
          />
          {errors.city && <FormError message={errors.city.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="state">State</Label>
          <Input id="state" autoComplete="address-level1" {...register("state")} />
          {errors.state && <FormError message={errors.state.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="postalCode">Zip Code*</Label>
          <Input
            id="postalCode"
            {...register("postalCode", { required: "Postal code is required." })}
          />
          {errors.postalCode && <FormError message={errors.postalCode.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="country">Country*</Label>

          <Select
            {...register("country", {
              required: "Country is required.",
            })}
            onValueChange={(value) => {
              setValue("country", value, { shouldValidate: true })
            }}
            required
            defaultValue={initialData?.country || ""}
          >
            <SelectTrigger id="country" className="w-full">
              <SelectValue placeholder="Country" />
            </SelectTrigger>
            <SelectContent>
              {supportedCountries.map((country) => {
                const value = typeof country === "string" ? country : country.value
                const label =
                  typeof country === "string"
                    ? country
                    : typeof country.label === "string"
                      ? country.label
                      : value

                return (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
          {errors.country && <FormError message={errors.country.message} />}
        </FormItem>
      </div>

      <Message error={error} />
      <SubmitButton className={buttonVariants()} busy={isSubmitting} waiting="Saving">
        Submit
      </SubmitButton>
    </form>
  )
}
