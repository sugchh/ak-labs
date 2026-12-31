import type {
  SerializedAutoLinkNode,
  SerializedHeadingNode,
  SerializedLinkNode,
  SerializedListItemNode,
  SerializedListNode,
  SerializedParagraphNode,
  SerializedTableCellNode,
  SerializedTableNode,
  SerializedTableRowNode,
  SerializedTextNode,
} from "@payloadcms/richtext-lexical"
import type { SerializedLexicalNode } from "@payloadcms/richtext-lexical/lexical"
import { RichText, type JSXConverterArgs } from "@payloadcms/richtext-lexical/react"
import type { ComponentProps, ReactNode } from "react"

import { WrittenLink } from "@/components/editorial/written-link"
import { WrittenWords } from "@/components/editorial/written-words"
import { WholeWords } from "@/components/ui/whole-words"
import { textLink } from "@/lib/layout"
import { addressOfTextLink } from "@/lib/link-address"

// The words of a page as the admin panel's editor saves them, drawn on the server in the store's type
// roles, so no script for them reaches the browser. Running text is held to the reading width: paragraphs
// 16 px apart and list items 8 px, an h2 48 px below what comes before it, and an h3 24 px. A page has its
// one h1 in its opening, so an h1 further down is drawn as an h2.
const TEXT = "mt-4 max-w-reading first:mt-0"
const LEADS = {
  /** The first words of a page: its h1 in Display, and what follows as its one lead. */
  opening: { h1: "text-display", p: "text-lead" },
  body: { h1: "text-h2", p: "text-body" },
} as const
const HEADINGS = {
  h2: "mt-12 text-h2 first:mt-0",
  h3: "mt-6 text-h3 first:mt-0",
  h4: "mt-6 text-lead font-bold first:mt-0",
} as const

type Words = ComponentProps<typeof RichText>["data"]
type Args<Node extends SerializedLexicalNode> = JSXConverterArgs<Node>

/** What a node holds, drawn. */
function inside({
  node,
  nodesToJSX,
}: {
  node: { children: SerializedLexicalNode[] }
  nodesToJSX: Args<SerializedLexicalNode>["nodesToJSX"]
}): ReactNode {
  return nodesToJSX({ nodes: node.children })
}

/** What a part of the page says, without its looks. */
export function textOf(node: SerializedLexicalNode | null | undefined): string {
  if (!node) return ""
  if ("text" in node) return String(node.text)
  const children = "children" in node ? (node.children as SerializedLexicalNode[]) : []
  return children.map(textOf).join("")
}

// The editor keeps how a text looks as one number, a bit for each look.
const LOOKS: [bit: number, draw: (words: ReactNode) => ReactNode][] = [
  // The store's face has no italic, so emphasis is its 700, as DESIGN.md has it.
  [1, (words) => <strong className="font-bold">{words}</strong>],
  [2, (words) => <em className="font-bold not-italic">{words}</em>],
  [4, (words) => <s>{words}</s>],
  [8, (words) => <u className="underline-offset-4">{words}</u>],
  [32, (words) => <sub>{words}</sub>],
  [64, (words) => <sup>{words}</sup>],
]

function text({ node }: Args<SerializedTextNode>) {
  const words = <WrittenWords text={node.text} />
  return LOOKS.reduce(
    (drawn, [bit, draw]) => (node.format & bit ? draw(drawn) : drawn),
    words as ReactNode
  )
}

function link({ node, nodesToJSX }: Args<SerializedLinkNode | SerializedAutoLinkNode>) {
  const words = nodesToJSX({ nodes: node.children })
  const address = addressOfTextLink(node.fields)
  if (!address) return words
  return (
    <WrittenLink address={address} newTab={node.fields.newTab} className={textLink}>
      {words}
    </WrittenLink>
  )
}

function list(args: Args<SerializedListNode>) {
  const { tag: List } = args.node
  const marks = List === "ol" ? "list-decimal" : "list-disc"
  return <List className={`${TEXT} ${marks} pl-6 text-body marker:text-dust`}>{inside(args)}</List>
}

function listItem(args: Args<SerializedListItemNode>) {
  // A list inside a list stands in an item of its own, which has no mark.
  const holdsList = args.node.children.some(({ type }) => type === "list")
  return <li className={`mt-2 first:mt-0 ${holdsList ? "list-none" : ""}`}>{inside(args)}</li>
}

/** A table wider than its column scrolls inside it, by the keyboard too, and never the page. */
function table(args: Args<SerializedTableNode>) {
  return (
    <div role="region" aria-label="Table" tabIndex={0} className="mt-4 overflow-x-auto first:mt-0">
      <table className="border-collapse text-body">
        <tbody>{inside(args)}</tbody>
      </table>
    </div>
  )
}

function tableCell(args: Args<SerializedTableCellNode>) {
  const { headerState, colSpan, rowSpan } = args.node
  const Cell = headerState ? "th" : "td"
  return (
    <Cell
      colSpan={colSpan}
      rowSpan={rowSpan}
      className="border-1 border-jute px-3 py-2 text-left align-top"
    >
      {inside(args)}
    </Cell>
  )
}

/** Words of the admin panel as the store draws them. `as` is what they are on the page. */
export function Prose({
  words,
  as = "body",
}: Readonly<{ words: Words | null | undefined; as?: keyof typeof LEADS }>) {
  if (!words) return null
  const heading = (args: Args<SerializedHeadingNode>) => {
    const { tag } = args.node
    const isOwn = tag === "h1" && as === "opening"
    const Heading = tag === "h1" && !isOwn ? "h2" : tag
    const look = isOwn ? LEADS.opening.h1 : HEADINGS[Heading as keyof typeof HEADINGS]
    return (
      <Heading className={look}>
        <WholeWords text={textOf(args.node)}>{inside(args)}</WholeWords>
      </Heading>
    )
  }
  const paragraph = (args: Args<SerializedParagraphNode>) =>
    // An empty line in the editor is no paragraph: the space between two is the store's own.
    textOf(args.node).trim() && <p className={`${TEXT} ${LEADS[as].p}`}>{inside(args)}</p>
  return (
    <RichText
      data={words}
      className="@container"
      converters={({ defaultConverters }) => ({
        ...defaultConverters,
        text,
        paragraph,
        heading,
        link,
        autolink: link,
        list,
        listitem: listItem,
        table,
        tablerow: (args: Args<SerializedTableRowNode>) => <tr>{inside(args)}</tr>,
        tablecell: tableCell,
      })}
    />
  )
}
