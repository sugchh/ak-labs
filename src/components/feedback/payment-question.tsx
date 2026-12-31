import { InfoIcon } from "lucide-react"

import { Notice } from "@/components/ui/notice"
import { WERE_YOU_PAYING } from "@/lib/paying"

/**
 * Under an error page of the checkout, or of a page that follows it: it points to the email that follows a
 * payment, before anyone pays twice. The store can stop answering in the middle of a payment.
 */
export function PaymentQuestion() {
  return (
    <div className="mt-8 w-full text-left">
      <Notice kind="info">
        <InfoIcon size={20} aria-hidden="true" focusable="false" />
        <p>
          <span className="font-bold">{WERE_YOU_PAYING.question}</span> {WERE_YOU_PAYING.answer}
        </p>
      </Notice>
    </div>
  )
}
