import { SearchIcon } from "@/components/icons/drawn"
import type { ComponentProps } from "react"

import { SEARCH_THE_STALL } from "@/lib/copy"
import { cn } from "@/lib/utils"

/** The most letters that a search takes. */
const SEARCH_MAX = 120

// A phone's keyboard shows Search on its Enter key, and leaves the words as they are typed:
// "Dhokra" is no misspelt "Dhaka".
const INPUT = {
  type: "search",
  name: "q",
  enterKeyHint: "search",
  autoComplete: "off",
  autoCorrect: "off",
  autoCapitalize: "none",
  spellCheck: false,
  maxLength: SEARCH_MAX,
} as const satisfies ComponentProps<"input">

/**
 * 44 px in the header; 48 px on the search page, 52 px from 1,024 px; 52 px on the not-found page.
 */
const HEIGHTS = { header: "min-h-11", page: "min-h-12 lg:min-h-13", tall: "min-h-13" } as const

type FieldProps = Readonly<{
  id: string
  height: keyof typeof HEIGHTS
  className?: string
}>

/**
 * The search field (DESIGN.md, Header and Search page): a cotton pill in a sutli edge with a 20 px
 * dust icon 12 px before its words, named "Search the stall" for a screen reader. With the text enlarged
 * its insides stay narrow, so that the hint has the room. It is a native
 * input named q for a plain GET form, so a search works with no script and is an address like any
 * listing's.
 */
export function SearchField({
  id,
  height,
  className,
  ...input
}: FieldProps & Pick<ComponentProps<"input">, "placeholder" | "defaultValue" | "autoFocus">) {
  return (
    <div className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">
        {SEARCH_THE_STALL}
      </label>
      <SearchIcon
        size={20}
        aria-hidden="true"
        focusable="false"
        className="pointer-events-none absolute top-1/2 left-[20px] size-5 -translate-y-1/2 text-dust"
      />
      <input
        id={id}
        {...INPUT}
        {...input}
        className={`${HEIGHTS[height]} w-full min-w-0 rounded-pill border border-sutli bg-cotton py-2 pr-[20px] pl-[calc(1.25rem+32px)] text-body text-kajal shadow-field transition-[border-color] focus-field placeholder:text-dust placeholder-shown:text-ellipsis over:border-kajal`}
      />
    </div>
  )
}
