"use client"

import type { CartItem } from "@/components/Cart"
import { useCart } from "@payloadcms/plugin-ecommerce/client/react"
import { XIcon } from "lucide-react"
import React from "react"

import { CartButton } from "./CartButton"

export function DeleteItemButton({ item }: { item: CartItem }) {
  const { removeItem } = useCart()

  return (
    <form>
      <CartButton
        change={() => removeItem(item.id!)}
        className="ease hover:cursor-pointer flex h-[17px] w-[17px] items-center justify-center rounded-full bg-neutral-500 transition-all duration-200 aria-disabled:px-0"
        isOff={!item.id}
        label="Remove cart item"
      >
        <XIcon className="hover:text-accent-3 mx-px h-4 w-4 text-white dark:text-black" />
      </CartButton>
    </form>
  )
}
