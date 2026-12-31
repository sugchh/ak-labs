"use client"

import type { ErrorPageProps } from "@/lib/error-page"
import { WERE_YOU_PAYING } from "@/lib/paying"

import { RouteError } from "."

/** The template's error page on the checkout, and on the pages that follow it. */
export default function PayingError(props: ErrorPageProps) {
  return (
    <RouteError {...props}>
      <p className="my-2">
        <strong>{WERE_YOU_PAYING.question}</strong> {WERE_YOU_PAYING.answer}
      </p>
    </RouteError>
  )
}
