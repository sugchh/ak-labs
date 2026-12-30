// The lint rule store/no-raw-html (DEV-33), which eslint.config.mjs switches on for every source
// file. It has a name of its own, so a line that switches off another rule never lets HTML through.
const PROPS = new Set(["dangerouslySetInnerHTML", "srcDoc"])
const PROPERTIES = new Set(["innerHTML", "outerHTML", "srcdoc", ...PROPS])
const METHODS = new Set([
  "insertAdjacentHTML",
  "setHTMLUnsafe",
  "parseHTMLUnsafe",
  "createContextualFragment",
])
const DOCUMENT_METHODS = new Set(["write", "writeln"])

const nameOf = (node, computed) => {
  if (node.type === "Literal") return node.value
  return computed ? undefined : node.name
}
const memberOf = (node) =>
  node.type === "MemberExpression" ? nameOf(node.property, node.computed) : undefined
const isDocument = (node) => node.name === "document" || memberOf(node) === "document"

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
    return {
      JSXAttribute(node) {
        if (PROPS.has(node.name.name)) report(node, node.name.name)
      },
      Property(node) {
        const name = nameOf(node.key, node.computed)
        if (node.parent.type === "ObjectExpression" && PROPS.has(name)) report(node, name)
      },
      AssignmentExpression(node) {
        const name = memberOf(node.left)
        if (PROPERTIES.has(name)) report(node, name)
      },
      CallExpression(node) {
        const name = memberOf(node.callee)
        const writes = DOCUMENT_METHODS.has(name) && isDocument(node.callee.object)
        if (METHODS.has(name) || writes) report(node, name)
      },
    }
  },
}
