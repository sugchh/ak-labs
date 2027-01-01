"use client"

import { Spinner } from "@/components/ui/spinner"
import clsx from "clsx"
import React from "react"

import { useCartPress } from "./useCartPress"

/** A small button on a row of the cart: while its press works it turns, takes no other, and keeps the focus. */
export function CartButton({
  label,
  change,
  isOff,
  className,
  children,
}: {
  label: string
  change: () => Promise<void>
  /** Whether it takes no press now, such as plus at the last one in stock. */
  isOff: boolean
  className: string
  children: React.ReactNode
}) {
  const { press, isWaiting, isOff: isCartBusy } = useCartPress(change)
  const takesNone = isOff || isWaiting || isCartBusy
  return (
    <button
      aria-busy={isWaiting || undefined}
      aria-disabled={takesNone || undefined}
      aria-label={label}
      className={clsx(className, takesNone && "cursor-not-allowed")}
      onClick={() => {
        if (!takesNone) void press()
      }}
      type="button"
    >
      {isWaiting ? <Spinner className="size-4" /> : children}
    </button>
  )
}
