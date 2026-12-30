// The lint rule store/no-raw-html (DEV-33), which eslint.config.mjs switches on for every source
// file. It has a name of its own, so a line that switches off another rule never lets HTML through.
// It reads the words of one file, and a name one step back. So it can't see, for example, a property
// that only a run knows, a method taken off its object first, or a document that a function is handed,
// or a name is given later, under another name.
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

// What a type or a "?." puts around a value, as in e.contentDocument!, changes nothing of it.
const WRAPS = /^(TSNonNull|TSAs|TSSatisfies|Chain)Expression$|^TSTypeAssertion$/
const inside = (node) => (node && WRAPS.test(node.type) ? inside(node.expression) : node)
const around = (node) => (WRAPS.test(node.parent.type) ? around(node.parent) : node)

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
  const target = around(node)
  const { type, left, key, parent } = target.parent
  if (type === "AssignmentExpression" || type === "AssignmentPattern") return left === target
  if (type === "ForOfStatement" || type === "ForInStatement") return left === target
  if (type === "Property") return key !== target && parent.type === "ObjectPattern"
  return type === "ArrayPattern" || type === "RestElement"
}
/** An argument's own words, or nothing when only a run knows them. */
const wordsOf = (node) => String((node && nameOf(inside(node), true)) ?? "")
/** Whether a method takes HTML, for those that do so with the right arguments alone. */
const BY_ARGUMENTS = {
  setAttribute: ([name]) => /^srcdoc$/i.test(wordsOf(name)),
  execCommand: ([command]) => /^insertHTML$/i.test(wordsOf(command)),
  parseFromString: ([, kind]) => /^text\/html$/i.test(wordsOf(kind)),
  set: ([, name], object) => object.name === "Reflect" && PROPERTIES.has(wordsOf(name)),
}

export const noRawHtml = {
  meta: {
    type: "problem",
    docs: { description: "Refuse a string that goes into a page as HTML" },
    messages: {
      raw: "{{name}} takes a string as HTML, so a product's name could run a script. Write elements. Where it can't be helped, escape the string and give the reason beside an eslint-disable.",
    },
    schema: [],
  },
  create(context) {
    const report = (node, name) => context.report({ node, messageId: "raw", data: { name } })
    /** Whether a name was made as a document: `const doc = w.document`, or `{ document: doc } = w`. */
    const isNamedDocument = (node) => {
      if (node.type !== "Identifier") return false
      let scope = context.sourceCode.getScope(node)
      while (scope && !scope.set.has(node.name)) scope = scope.upper
      const made = scope?.set.get(node.name).defs[0]
      if (made?.type !== "Variable") return false
      const { type, key, computed } = made.name.parent
      if (type === "Property") return /document$/i.test(nameOf(key, computed))
      const from = made.node.id === made.name && inside(made.node.init)
      return Boolean(from) && isDocument(from)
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
        if (name === undefined) return
        const object = inside(callee.object)
        const takesHtml =
          METHODS.has(name) ||
          (Object.hasOwn(BY_ARGUMENTS, name) && BY_ARGUMENTS[name](given, object)) ||
          (DOCUMENT_METHODS.has(name) && (isDocument(object) || isNamedDocument(object)))
        if (takesHtml) report(callee, context.sourceCode.getText(callee))
      },
    }
  },
}
