import { Fragment } from "react"

import { BreakBeforeAt } from "@/components/ui/break-before-at"

// An email address, or a phone number of at least ten digits with the spaces that people write in it.
const KEPT_WHOLE = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+|\+?\d(?:[ -]?\d){9,})/

/**
 * Words that someone wrote in the admin panel. An email address among them breaks before its "@" alone,
 * and a phone number never breaks across lines.
 */
export function WrittenWords({ text }: Readonly<{ text: string }>) {
  // A split by a pattern in brackets gives what it matched too, at every second place.
  return text.split(KEPT_WHOLE).map((part, at) => {
    if (at % 2 === 0) return <Fragment key={at}>{part}</Fragment>
    if (part.includes("@")) return <BreakBeforeAt key={at} email={part} />
    return (
      <span key={at} className="whitespace-nowrap">
        {part}
      </span>
    )
  })
}
