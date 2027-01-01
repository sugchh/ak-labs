import { Fragment } from "react"

import { BreakBeforeAt } from "@/components/ui/break-before-at"
import { WholeWords } from "@/components/ui/whole-words"
import { curly } from "@/lib/curly"

const EMAIL = String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)+`
/** At least ten digits, with the spaces that people write in them. */
const PHONE = String.raw`\+?\d(?:[ -]?\d){9,}`
const NUMBER = String.raw`\d+(?:[,.:]\d+)*`
/**
 * A number with the word after it, as in "24 pieces" or "1 to 5 January", a price as in "₹ 1,500", and an
 * order's number as in "AK-1042".
 */
const COUNT = `(?<![\\p{L}\\d,.])(?:₹ ${NUMBER}|${NUMBER}(?: (?:to|or) ${NUMBER})? \\p{L}+|\\p{Lu}{2,}-\\d+)`
const KEPT_WHOLE = new RegExp(`(${EMAIL}|${PHONE}|${COUNT})`, "u")

type Words = Readonly<{ text: string }>

/**
 * Words that someone wrote in the admin panel. An email address among them breaks before its "@" alone, a
 * phone number never breaks across lines, and a count or a date only where a line has no room for it whole.
 * Straight quotation marks are drawn curly.
 */
export const WrittenWords = ({ text }: Words) => <PartOfWords text={curly(text)} />

/** The same for a part of a paragraph, whose quotation marks the whole of it has turned (prose.tsx). */
export function PartOfWords({ text }: Words) {
  // A split by a pattern in brackets gives what it matched too, at every second place.
  return text.split(KEPT_WHOLE).map((part, at) => {
    if (at % 2 === 0) return <Fragment key={at}>{part}</Fragment>
    if (part.includes("@")) return <BreakBeforeAt key={at} email={part} />
    const isCount = /[\p{L}₹]/u.test(part)
    return (
      <span
        key={at}
        className={
          isCount ? "inline-block max-w-full [text-decoration:inherit]" : "whitespace-nowrap"
        }
      >
        {part}
      </span>
    )
  })
}

/** The same in a heading, whose long words are set smaller where a line has no room for them. */
export const WrittenHeading = ({ text }: Words) => (
  <WholeWords text={text}>
    <WrittenWords text={text} />
  </WholeWords>
)
