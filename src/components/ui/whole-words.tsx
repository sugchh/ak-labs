import type { ReactNode } from "react"

// How wide a letter of Bricolage is at 700, in its font size, at the most of its kind.
const WIDTHS: [letters: RegExp, width: number][] = [
  [/[ijlI.,:;'’!()/]/, 0.25],
  [/[frtJ1?]/, 0.4],
  [/[mwMW]/, 0.88],
  [/[A-Z&]/, 0.66],
]
const OTHER = 0.57

const widthOf = (word: string) =>
  Array.from(word).reduce(
    (sum, letter) => sum + (WIDTHS.find(([letters]) => letters.test(letter))?.[1] ?? OTHER),
    0
  )

/** The width of the longest word, in the font size of the text. A line may break after a hyphen. */
const longestIn = (text: string) => Math.max(1, ...text.split(/[\s\u2010-]+/).map(widthOf))

/**
 * A heading's words, none of them broken in the middle. With the text enlarged on a phone, a long word
 * can be wider than its line, so the words are set smaller until the longest one fits: theme.css's
 * whole-words takes that word's width, and the width of the nearest box marked @container. `text` is what
 * the heading says, when its words are drawn in parts.
 */
export function WholeWords({
  children,
  text,
}: Readonly<{ children: string; text?: undefined } | { children: ReactNode; text: string }>) {
  const longest = { "--longest": longestIn(text ?? children).toFixed(2) }
  return (
    <span className="block whole-words" style={longest}>
      {children}
    </span>
  )
}
