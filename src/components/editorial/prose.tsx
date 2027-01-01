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
import { countsIn, PartOfWords, Whole } from "@/components/editorial/written-words"
import { WholeWords } from "@/components/ui/whole-words"
import { curly } from "@/lib/curly"
import { textLink } from "@/lib/layout"
import { addressOfTextLink } from "@/lib/link-address"

// The words of a page as the admin panel's editor saves them, drawn on the server in the store's type
// roles, so no script for them reaches the browser. Running text is held to the reading width: paragraphs
// 16 px apart and list items 8 px, an h2 48 px below what comes before it, and an h3 24 px. A page has its
// one h1 in its opening, so an h1 further down is drawn as an h2.
const READING = "mt-4 max-w-reading first:mt-0"
/** What the words are on the page: how far apart its blocks stand and how wide, and their type. */
const ROLES = {
  /** The page's one lead, in its opening. */
  opening: { block: READING, paragraph: "text-lead", list: "text-body" },
  /** The same, in a column beside photographs that holds the line by itself. */
  beside: { block: "mt-4 first:mt-0", paragraph: "text-lead", list: "text-body" },
  body: { block: READING, paragraph: "text-body", list: "text-body" },
  /** The words beside a band's heading, 736 px wide (DESIGN.md, Typography). */
  band: {
    block: "mt-4 max-w-184 first:mt-0 lg:mt-5",
    paragraph: "text-lead leading-7 font-normal",
    list: "text-lead leading-7 font-normal",
  },
  /** The words under a photograph, as wide as it is. */
  caption: { block: "mt-2 first:mt-0", paragraph: "text-small", list: "text-small" },
} as const
const HEADINGS = {
  h1: "text-display",
  h2: "mt-12 text-h2 first:mt-0",
  h3: "mt-6 text-h3 first:mt-0",
  h4: "mt-6 text-lead font-bold first:mt-0",
} as const
const isDrawnHeading = (tag: string): tag is keyof typeof HEADINGS => tag in HEADINGS

type Words = ComponentProps<typeof RichText>["data"]
type Args<Node extends SerializedLexicalNode> = JSXConverterArgs<Node>
type Parent = { children: SerializedLexicalNode[] }
const isParent = (node: SerializedLexicalNode): node is SerializedLexicalNode & Parent =>
  "children" in node
const isText = (node: SerializedLexicalNode): node is SerializedTextNode => "text" in node

/** What a node holds, drawn. */
function inside({
  node,
  nodesToJSX,
}: {
  node: Parent
  nodesToJSX: Args<SerializedLexicalNode>["nodesToJSX"]
}): ReactNode {
  return nodesToJSX({ nodes: node.children })
}

/** A line that the store owner ended, as words. */
const BREAK: SerializedTextNode = {
  type: "text",
  version: 1,
  text: "\n",
  detail: 0,
  format: 0,
  mode: "normal",
  style: "",
}

/** What a part of the page says, without its looks. */
export function textOf(node: SerializedLexicalNode | null | undefined): string {
  if (!node) return ""
  if (node.type === "linebreak") return BREAK.text
  if (isText(node)) return node.text
  return isParent(node) ? node.children.map(textOf).join("") : ""
}

// The editor keeps how a text looks as one number, a bit for each look.
const CODE = 16
const LOOKS: [bit: number, draw: (words: ReactNode) => ReactNode][] = [
  // The store's face has no italic, so emphasis is its 700, as DESIGN.md has it.
  [1, (words) => <strong className="font-bold">{words}</strong>],
  [2, (words) => <em className="font-bold not-italic">{words}</em>],
  [4, (words) => <s>{words}</s>],
  [8, (words) => <u className="underline-offset-4">{words}</u>],
  [32, (words) => <sub>{words}</sub>],
  [64, (words) => <sup>{words}</sup>],
]

/** Words in one look, and the node that holds them. */
type Run = Readonly<{ node: SerializedTextNode; of: Parent }>

/**
 * Puts each count whose words stand in several runs, as with a bold number, into a node of its own, which a
 * line takes whole. One that a link holds in part is left as it is, and so is one with something else between
 * its runs.
 */
function keepWhole(runs: readonly Run[], read: string) {
  let length = 0
  const placed = runs.map((run) => {
    const start = length
    length += run.node.text.length
    return { ...run, start, end: length }
  })
  const counts = countsIn(read)
    .map(({ 0: count, index }) => ({ from: index, to: index + count.length }))
    .filter(({ from, to }) => {
      const [first, ...rest] = placed.filter(({ start, end }) => start < to && end > from)
      if (!first || rest.length === 0) return false
      const { children } = first.of
      const at = children.indexOf(first.node)
      return rest.every(({ node }, i) => children[at + i + 1] === node)
    })
  // The runs at its two ends may hold other words too, so they are cut there first.
  const edges = counts.flatMap(({ from, to }) => [from, to])
  const pieces = placed.flatMap(({ node, of, start, end }) => {
    const cuts = [start, ...edges.filter((edge) => edge > start && edge < end), end]
    if (cuts.length === 2) return [{ node, of, start, end }]
    const cut = cuts.slice(1).map((end, part) => {
      const from = cuts[part] ?? start
      return {
        node: { ...node, text: node.text.slice(from - start, end - start) },
        of,
        start: from,
        end,
      }
    })
    of.children.splice(of.children.indexOf(node), 1, ...cut.map((piece) => piece.node))
    return cut
  })
  for (const { from, to } of counts) {
    const held = pieces.filter(({ start, end }) => start < to && end > from)
    const [first] = held
    if (!first) continue
    const { node, of } = first
    const whole = { type: "whole", version: 1, children: held.map((piece) => piece.node) }
    of.children.splice(of.children.indexOf(node), held.length, whole)
  }
}

/**
 * Turns the straight quotation marks of a node's words curly, and keeps its counts whole, each paragraph,
 * heading, item and cell by itself, since bold or a link may hold the words beside a mark or a number. Code
 * stays as it was typed.
 */
function readWhole(block: Parent) {
  const runs: Run[] = []
  const gather = (of: Parent) => {
    for (const child of of.children) {
      if (isText(child)) runs.push({ node: child, of })
      else if (child.type === "linebreak") runs.push({ node: { ...BREAK }, of })
      else if (isParent(child)) {
        const isLink = child.type === "link" || child.type === "autolink"
        ;(isLink ? gather : readWhole)(child)
      }
    }
  }
  gather(block)
  const isCode = ({ node }: Run) => (node.format & CODE) > 0
  const typed = runs.map((run) => (isCode(run) ? "x".repeat(run.node.text.length) : run.node.text))
  const read = curly(typed.join(""))
  let at = 0
  for (const run of runs) {
    const end = at + run.node.text.length
    if (!isCode(run)) run.node.text = read.slice(at, end)
    at = end
  }
  keepWhole(runs, read)
}

function text({ node }: Args<SerializedTextNode>) {
  const words = <PartOfWords text={node.text} />
  return LOOKS.reduce<ReactNode>(
    (drawn, [bit, draw]) => (node.format & bit ? draw(drawn) : drawn),
    words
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

function listItem(args: Args<SerializedListItemNode>) {
  // A list inside a list stands in an item of its own, which has no mark. A browser would count it all the
  // same, so each item of a numbered list has the number that the editor shows.
  const holdsList = args.node.children.some(({ type }) => type === "list")
  const isNumbered = "tag" in args.parent && args.parent.tag === "ol"
  return (
    <li
      value={isNumbered ? args.node["value"] : undefined}
      className={`mt-2 first:mt-0 ${holdsList ? "list-none" : ""}`}
    >
      {inside(args)}
    </li>
  )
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
}: Readonly<{ words: Words | null | undefined; as?: keyof typeof ROLES }>) {
  if (!words) return null
  const read = structuredClone(words)
  readWhole(read.root)
  const role = ROLES[as]
  const heading = (args: Args<SerializedHeadingNode>) => {
    const { tag } = args.node
    const isOpening = as === "opening" || as === "beside"
    const own = isDrawnHeading(tag) ? tag : "h4"
    const Heading = own === "h1" && !isOpening ? "h2" : own
    return (
      <Heading className={HEADINGS[Heading]}>
        <WholeWords text={textOf(args.node)}>{inside(args)}</WholeWords>
      </Heading>
    )
  }
  const paragraph = (args: Args<SerializedParagraphNode>) =>
    // An empty line in the editor is no paragraph: the space between two is the store's own.
    textOf(args.node).trim() && <p className={`${role.block} ${role.paragraph}`}>{inside(args)}</p>
  const list = (args: Args<SerializedListNode>) => {
    const { tag: List } = args.node
    const marks = List === "ol" ? "list-decimal" : "list-disc"
    return (
      <List className={`${role.block} ${marks} pl-6 ${role.list} marker:text-dust`}>
        {inside(args)}
      </List>
    )
  }
  return (
    <RichText
      data={read}
      className="@container"
      converters={({ defaultConverters }) => ({
        ...defaultConverters,
        text,
        whole: (args: Args<SerializedLexicalNode & Parent>) => <Whole>{inside(args)}</Whole>,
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
