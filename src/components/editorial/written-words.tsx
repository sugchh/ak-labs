import { Fragment, type ReactNode } from "react"

import { BreakBeforeAt } from "@/components/ui/break-before-at"
import { WholeWords } from "@/components/ui/whole-words"
import { curly } from "@/lib/curly"

const EMAIL = String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)+`
/** At least ten digits, with the spaces that people write in them. */
const PHONE = String.raw`\+?\d(?:[ -]?\d){9,}`
const NUMBER = String.raw`\d+(?:[,.:]\d+)*`
const MONTH =
  "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)"
/** One number, or two as in "1 to 5" and "5–7". */
const NUMBERS = `${NUMBER}(?:(?: (?:to|or) | ?[–-] ?)${NUMBER})?`
/**
 * A number with the word after it, as in "24 pieces" or "5–7 days", and a date with its year, as in
 * "15 September 2026". A price as in "₹ 1,500", and an order's number as in "AK-1042".
 */
const COUNT = `(?<![\\p{L}\\d,.])(?:₹ ${NUMBER}|${NUMBERS} (?:${MONTH} \\d{4}(?!\\d)|\\p{L}+(?![\\w.+-]*@))|\\p{Lu}{2,}-\\d+)`
const KEPT_WHOLE = new RegExp(`(${EMAIL}|${PHONE}|${COUNT})`, "gu")
const isCount = (words: string) => !words.includes("@") && /[\p{L}₹]/u.test(words)
/** Each count, date and price in a line of words, with its place there. None is a part of a phone number. */
export const countsIn = (words: string) =>
  [...words.matchAll(KEPT_WHOLE)].filter(([found]) => isCount(found))

/** A box for a few words that a line takes whole, and breaks only where it has no room for them. */
export const Whole = ({ children }: Readonly<{ children: ReactNode }>) => (
  <span className="inline-block max-w-full [text-decoration:inherit]">{children}</span>
)

/** What a field holds. A draft's may hold nothing yet. */
type Words = Readonly<{ text: string | null | undefined }>

/**
 * Words that someone wrote in the admin panel. An email address among them breaks before its "@" alone, a
 * phone number never breaks across lines, and a count or a date only where a line has no room for it whole.
 * Straight quotation marks are drawn curly.
 */
export const WrittenWords = ({ text }: Words) => <PartOfWords text={curly(text)} />

/** The same for a part of a paragraph, whose quotation marks the whole of it has turned (prose.tsx). */
export function PartOfWords({ text }: Readonly<{ text: string }>) {
  // A split by a pattern in brackets gives what it matched too, at every second place.
  return text.split(KEPT_WHOLE).map((part, at) => {
    if (at % 2 === 0) return <Fragment key={at}>{part}</Fragment>
    if (part.includes("@")) return <BreakBeforeAt key={at} email={part} />
    if (isCount(part)) return <Whole key={at}>{part}</Whole>
    return (
      <span key={at} className="whitespace-nowrap">
        {part}
      </span>
    )
  })
}

/** The same in a heading, whose long words are set smaller where a line has no room for them. */
export const WrittenHeading = ({ text }: Words) => (
  <WholeWords text={text ?? ""}>
    <WrittenWords text={text} />
  </WholeWords>
)
