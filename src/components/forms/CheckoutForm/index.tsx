"use client"

import { Message } from "@/components/Message"
import { buttonVariants } from "@/components/ui/button"
import { paymentAnswer } from "@/components/checkout/paymentAnswer"
import { SubmitButton } from "@/components/ui/submit-button"
import { failureOf, refusedWith, type Failure } from "@/lib/answers"
import { defined } from "@/lib/defined"
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js"
import { useRouter } from "next/navigation"
import React, { useCallback, useRef } from "react"
import { useCart, usePayments } from "@payloadcms/plugin-ecommerce/client/react"
import type { Address } from "@/payload-types"

type Props = {
  customerEmail?: string
  billingAddress?: Partial<Address> | undefined
  shippingAddress?: Partial<Address>
  setProcessingPayment: React.Dispatch<React.SetStateAction<boolean>>
}

export const CheckoutForm: React.FC<Props> = ({
  customerEmail,
  billingAddress,
  setProcessingPayment,
}) => {
  const stripe = useStripe()
  const elements = useElements()
  const [error, setError] = React.useState<Failure | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)
  const router = useRouter()
  const { clearCart } = useCart()
  const { confirmOrder } = usePayments()
  /** The payment that went through. A press after it pays nothing, and only asks for its order again. */
  const paid = useRef<string>(undefined)

  const handleSubmit = useCallback(
    async (e: React.SubmitEvent<HTMLFormElement>) => {
      e.preventDefault()
      if (!stripe || !elements) return
      setError(null)
      setIsLoading(true)
      setProcessingPayment(true)

      if (!paid.current) {
        try {
          const returnUrl = `${process.env.NEXT_PUBLIC_SERVER_URL}/checkout/confirm-order${customerEmail ? `?email=${customerEmail}` : ""}`

          const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
            confirmParams: {
              return_url: returnUrl,
              payment_method_data: {
                billing_details: defined({
                  email: customerEmail,
                  phone: billingAddress?.phone,
                  address: defined({
                    line1: billingAddress?.addressLine1,
                    line2: billingAddress?.addressLine2,
                    city: billingAddress?.city,
                    state: billingAddress?.state,
                    postal_code: billingAddress?.postalCode,
                    country: billingAddress?.country,
                  }),
                }),
              },
            },
            elements,
            redirect: "if_required",
          })

          if (stripeError?.message) {
            setError(refusedWith(stripeError.message))
            setIsLoading(false)
          }
          if (paymentIntent?.status !== "succeeded") return
          paid.current = paymentIntent.id
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Something went wrong."
          setError(refusedWith(`Error while submitting payment: ${msg}`))
          setIsLoading(false)
          setProcessingPayment(false)
          return
        }
      }

      try {
        const confirmResult = await paymentAnswer(
          confirmOrder("stripe", {
            additionalData: {
              paymentIntentID: paid.current,
              ...(customerEmail ? { customerEmail } : {}),
            },
          })
        )

        if (
          confirmResult &&
          typeof confirmResult === "object" &&
          "orderID" in confirmResult &&
          confirmResult.orderID
        ) {
          const accessToken =
            "accessToken" in confirmResult ? (confirmResult.accessToken as string) : ""
          const queryParams = new URLSearchParams()

          if (customerEmail) {
            queryParams.set("email", customerEmail)
          }
          if (accessToken) {
            queryParams.set("accessToken", accessToken)
          }

          const queryString = queryParams.toString()
          const redirectUrl = `/orders/${confirmResult.orderID}${queryString ? `?${queryString}` : ""}`

          // Clear the cart after successful payment
          clearCart()

          // Redirect to order confirmation page
          router.push(redirectUrl)
        }
      } catch (err) {
        console.log({ err })
        const msg = err instanceof Error ? err.message : "Something went wrong."
        setError(failureOf(err, `Error while confirming order: ${msg}`))
        setIsLoading(false)
      }
    },
    [
      setProcessingPayment,
      stripe,
      elements,
      customerEmail,
      billingAddress?.phone,
      billingAddress?.addressLine1,
      billingAddress?.addressLine2,
      billingAddress?.city,
      billingAddress?.state,
      billingAddress?.postalCode,
      billingAddress?.country,
      confirmOrder,
      clearCart,
      router,
    ]
  )

  return (
    <form onSubmit={handleSubmit}>
      <Message error={error} />
      {/* A refusal is about the card, and a lost answer isn't (FRM-70). */}
      <PaymentElement onChange={() => setError((said) => (said?.isRefusal ? null : said))} />
      <div className="mt-8 flex gap-4">
        <SubmitButton className={buttonVariants()} busy={isLoading} off={!stripe} waiting="Paying">
          Pay now
        </SubmitButton>
      </div>
    </form>
  )
}
