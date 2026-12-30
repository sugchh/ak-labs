// The lint rule store/no-raw-html (DEV-33), which eslint.config.mjs switches on for every source
// file. It has a name of its own, so a line that switches off another rule never lets HTML through.
// It reads one file's words, so it can't see a name that only a run knows, a document that a function
// is handed under another name, or a method taken off its object first.
const PROPERTIES = new Set([
  "dangerouslySetInnerHTML",
  "innerHTML",
  "outerHTML",
  "srcDoc",
  "srcdoc",
])
const METHODS = new Set([
  "insertAdjacentHTML",
  "setHTMLUnsafe",
  "parseHTMLUnsafe",
  "createContextualFragment",
])
const DOCUMENT_METHODS = new Set(["write", "writeln"])

const nameOf = (node, computed) => {
  if (node.type === "Literal") return node.value
  if (node.type === "TemplateLiteral") return node.quasis[0].value.raw
  return computed ? undefined : node.name
}
const memberOf = (node) =>
  node.type === "MemberExpression" ? nameOf(node.property, node.computed) : undefined
/** Whether it is a document, a frame's too, as in document and frame.contentDocument. */
const isDocument = (node) => /document$/i.test(node.name ?? memberOf(node))
/** Whether a member is what a statement writes to: set, taken out of a pattern, or a loop's own. */
const isWritten = (node) => {
  const { type, left, key, parent } = node.parent
  if (type === "AssignmentExpression" || type === "AssignmentPattern") return left === node
  if (type === "ForOfStatement" || type === "ForInStatement") return left === node
  if (type === "Property") return key !== node && parent.type === "ObjectPattern"
  return type === "ArrayPattern" || type === "RestElement"
}
/** An argument's own words, or nothing when only a run knows them. */
const wordsOf = (node) => String((node && nameOf(node, true)) ?? "")
/** Whether a call puts HTML into a page, for the names that do so with the right arguments alone. */
const CALLS = {
  setAttribute: ([name]) => /^srcdoc$/i.test(wordsOf(name)),
  execCommand: ([command]) => /^insertHTML$/i.test(wordsOf(command)),
  parseFromString: ([, kind]) => /^text\/html$/i.test(wordsOf(kind)),
  set: ([, name], on) => on.name === "Reflect" && PROPERTIES.has(wordsOf(name)),
}

export const noRawHtml = {
  meta: {
    type: "problem",
    docs: { description: "Refuse a string that goes into a page as HTML" },
    messages: {
      raw: "{{name}} puts a string into the page as HTML, so a product's name could run a script. Write elements. Where it can't be helped, escape the string and give the reason beside an eslint-disable.",
    },
    schema: [],
  },
  create(context) {
    const report = (node, name) => context.report({ node, messageId: "raw", data: { name } })
    /** What a name stands for, as w.document after `const doc = w.document`, or the node itself. */
    const meantBy = (node) => {
      let scope = node.type === "Identifier" ? context.sourceCode.getScope(node) : null
      while (scope && !scope.set.has(node.name)) scope = scope.upper
      const made = scope?.set.get(node.name).defs[0]?.node
      return (
        (made?.type === "VariableDeclarator" && made.id.type === "Identifier" && made.init) || node
      )
    }
    return {
      JSXAttribute(node) {
        if (PROPERTIES.has(node.name.name)) report(node, node.name.name)
      },
      Property(node) {
        const name = nameOf(node.key, node.computed)
        if (node.parent.type === "ObjectExpression" && PROPERTIES.has(name)) report(node, name)
      },
      MemberExpression(node) {
        const name = memberOf(node)
        if (PROPERTIES.has(name) && isWritten(node)) report(node, name)
      },
      CallExpression({ callee, arguments: given }) {
        const name = memberOf(callee)
        const puts =
          METHODS.has(name) ||
          (Object.hasOwn(CALLS, name ?? "") && CALLS[name](given, callee.object)) ||
          (DOCUMENT_METHODS.has(name) &&
            (isDocument(callee.object) || isDocument(meantBy(callee.object))))
        if (puts) report(callee, name)
      },
    }
  },
}
