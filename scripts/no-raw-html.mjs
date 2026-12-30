// The lint rule store/no-raw-html (DEV-33), which eslint.config.mjs switches on for every source
// file. It has a name of its own, so a line that switches off another rule never lets HTML through.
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
        if (PROPERTIES.has(node.name.name)) report(node, node.name.name)
      },
      Property(node) {
        const name = nameOf(node.key, node.computed)
        if (node.parent.type === "ObjectExpression" && PROPERTIES.has(name)) report(node, name)
      },
      AssignmentExpression(node) {
        const name = memberOf(node.left)
        if (PROPERTIES.has(name)) report(node, name)
      },
      "ArrayPattern > MemberExpression"(node) {
        const name = memberOf(node)
        if (PROPERTIES.has(name)) report(node, name)
      },
      CallExpression(node) {
        const name = memberOf(node.callee)
        const writes = DOCUMENT_METHODS.has(name) && isDocument(node.callee.object)
        const setsPage = name === "setAttribute" && /^srcdoc$/i.test(node.arguments[0]?.value)
        if (METHODS.has(name) || writes || setsPage) report(node, name)
      },
    }
  },
}
