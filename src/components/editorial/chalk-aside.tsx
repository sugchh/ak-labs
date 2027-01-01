import { WrittenWords } from "@/components/editorial/written-words"

// The chalk aside (DESIGN.md): a warm Hinglish line in Kalam 700, in neem, standing straight. One a
// page at most beside the footer's, never on a fact, and the page reads the same without it. The words of a
// page's greeting are the store owner's. Every other line comes from a closed list, one for each page state
// that has one. Each step that brings a page state brings its line here.
const ASIDES = {
  // Not a page's but the frame's: the footer's sign-off, under every page.
  footer: "Phir milenge!",
} as const

/** A line in chalk, marked as Hinglish written in Latin letters. */
export function ChalkLine({ words }: Readonly<{ words: string }>) {
  return (
    <p lang="hi-Latn" className="font-hand text-chalk text-neem">
      <WrittenWords text={words} />
    </p>
  )
}

/** The aside for a page state. */
export function ChalkAside({ state }: { state: keyof typeof ASIDES }) {
  return <ChalkLine words={ASIDES[state]} />
}
