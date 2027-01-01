"use client"
import { useCurrency } from "@payloadcms/plugin-ecommerce/client/react"
import React, { useMemo } from "react"

type BaseProps = {
  className?: string
  currencyCodeClassName?: string
  as?: "span" | "p"
}

type PriceFixed = {
  amount: number
  currencyCode?: string | undefined
  highestAmount?: never
  lowestAmount?: never
}

type PriceRange = {
  amount?: never
  currencyCode?: string | undefined
  highestAmount: number
  lowestAmount: number
}

type Props = BaseProps & (PriceFixed | PriceRange)

export const Price = ({
  amount,
  className,
  highestAmount,
  lowestAmount,
  currencyCode: currencyCodeFromProps,
  as = "p",
}: Props & React.ComponentProps<"p">) => {
  const { formatCurrency, supportedCurrencies } = useCurrency()

  const Element = as

  const currencyToUse = useMemo(() => {
    if (currencyCodeFromProps) {
      return supportedCurrencies.find((currency) => currency.code === currencyCodeFromProps)
    }
    return undefined
  }, [currencyCodeFromProps, supportedCurrencies])

  const options = currencyToUse ? { currency: currencyToUse } : {}

  if (typeof amount === "number") {
    return (
      <Element className={className} suppressHydrationWarning>
        {formatCurrency(amount, options)}
      </Element>
    )
  }

  if (highestAmount && highestAmount !== lowestAmount) {
    return (
      <Element className={className} suppressHydrationWarning>
        {`${formatCurrency(lowestAmount, options)} - ${formatCurrency(highestAmount, options)}`}
      </Element>
    )
  }

  if (lowestAmount) {
    return (
      <Element className={className} suppressHydrationWarning>
        {`${formatCurrency(lowestAmount, options)}`}
      </Element>
    )
  }

  return null
}
