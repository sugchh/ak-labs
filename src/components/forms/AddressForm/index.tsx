"use client"
import React, { useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { defaultCountries as supportedCountries } from "@payloadcms/plugin-ecommerce/client/react"
import type { Address, Config } from "@/payload-types"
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
import { answerOf, Refused } from "@/lib/answers"
import { defined } from "@/lib/defined"
import { send } from "@/lib/send"
import { useAuth } from "@/providers/Auth"
import { deepMergeSimple } from "payload/shared"
import { Form } from "@/components/forms/Form"
import { FormItem } from "@/components/forms/FormItem"
import { needed } from "@/components/forms/rules"
import { useFields } from "@/components/forms/useFields"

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
  addressID?: Config["db"]["defaultIDType"] | undefined
  initialData?:
    (Omit<Address, "country" | "id" | "updatedAt" | "createdAt"> & { country?: string }) | undefined
  callback?: (data: Partial<Address>) => void
  /**
   * If true, the form will not submit to the API.
   */
  skipSubmission?: boolean | undefined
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
  return body?.docs?.find(isSame)?.id
}

export const AddressForm: React.FC<Props> = ({
  addressID,
  initialData,
  callback,
  skipSubmission,
}) => {
  const { form, failure, say, fail, isUnanswered } = useFields<AddressFormValues>(
    defined({ defaultValues: initialData })
  )
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, submitCount },
    setValue,
  } = form

  // Not the shop plugin's own way to save an address. That one asks nothing of the store unless the plugin
  // knows who is signed in, which one lost answer keeps from it until the page is loaded again.
  const { readShopAgain } = useAuth()

  const onSubmit = useCallback(
    async (data: AddressFormValues) => {
      const newData = deepMergeSimple(initialData || {}, data)
      say(null)
      try {
        if (!skipSubmission) {
          const id = addressID ?? (isUnanswered ? await savedAlready(data) : undefined)
          const [method, path] = id
            ? (["PATCH", `addresses/${id}`] as const)
            : (["POST", "addresses"] as const)
          const { ok } = await send(path, { method, data: newData })
          if (!ok) throw new Refused()
          // The list of addresses is the plugin's.
          await answerOf(readShopAgain())
        }
        callback?.(newData)
      } catch (error) {
        fail(error, "There was a problem saving the address.")
      }
    },
    [initialData, skipSubmission, callback, addressID, readShopAgain, isUnanswered, say, fail]
  )

  return (
    <Form presses={submitCount} onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <FormItem className="shrink" error={errors.title?.message}>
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
          </FormItem>

          <FormItem error={errors.firstName?.message}>
            <Label htmlFor="firstName">First name*</Label>
            <Input
              id="firstName"
              autoComplete="given-name"
              {...register("firstName", needed("Enter your first name."))}
            />
          </FormItem>

          <FormItem error={errors.lastName?.message}>
            <Label htmlFor="lastName">Last name*</Label>
            <Input
              autoComplete="family-name"
              id="lastName"
              {...register("lastName", needed("Enter your last name."))}
            />
          </FormItem>
        </div>

        <FormItem error={errors.phone?.message}>
          <Label htmlFor="phone">Phone</Label>
          <Input type="tel" id="phone" autoComplete="mobile tel" {...register("phone")} />
        </FormItem>

        <FormItem error={errors.company?.message}>
          <Label htmlFor="company">Company</Label>
          <Input id="company" autoComplete="organization" {...register("company")} />
        </FormItem>

        <FormItem error={errors.addressLine1?.message}>
          <Label htmlFor="addressLine1">Address line 1*</Label>
          <Input
            id="addressLine1"
            autoComplete="address-line1"
            {...register("addressLine1", needed("Enter your house number and street."))}
          />
        </FormItem>

        <FormItem error={errors.addressLine2?.message}>
          <Label htmlFor="addressLine2">Address line 2</Label>
          <Input id="addressLine2" autoComplete="address-line2" {...register("addressLine2")} />
        </FormItem>

        <FormItem error={errors.city?.message}>
          <Label htmlFor="city">City*</Label>
          <Input
            id="city"
            autoComplete="address-level2"
            {...register("city", needed("Enter your city."))}
          />
        </FormItem>

        <FormItem error={errors.state?.message}>
          <Label htmlFor="state">State</Label>
          <Input id="state" autoComplete="address-level1" {...register("state")} />
        </FormItem>

        <FormItem error={errors.postalCode?.message}>
          <Label htmlFor="postalCode">Zip Code*</Label>
          <Input id="postalCode" {...register("postalCode", needed("Enter your zip code."))} />
        </FormItem>

        <FormItem error={errors.country?.message}>
          <Label htmlFor="country">Country*</Label>

          <Select
            {...register("country", needed("Choose your country."))}
            onValueChange={(value) => {
              setValue("country", value, { shouldValidate: true })
            }}
            defaultValue={initialData?.country || ""}
          >
            {/* Not `required` on the Select: the browser would refuse the form itself, with no words of ours. */}
            <SelectTrigger id="country" className="w-full" aria-required>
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
        </FormItem>
      </div>

      <Message error={failure} />
      <SubmitButton className={buttonVariants()} busy={isSubmitting} waiting="Saving">
        Submit
      </SubmitButton>
    </Form>
  )
}
