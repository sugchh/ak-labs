import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { ESLint } from "eslint"

const ROOT = fileURLToPath(new URL("..", import.meta.url))
const eslint = new ESLint({ cwd: ROOT })

/** The errors of the repo's own lint in a file with that text, by their rule. */
async function errorsIn(code, file) {
  const [result] = await eslint.lintText(code, { filePath: path.join(ROOT, file) })
  assert.ok(result, `the lint skips ${file}`)
  return result.messages
    .filter(({ severity }) => severity === 2)
    .map(({ ruleId, message }) => ruleId ?? message)
}

// Every way a page's source puts a string into the page as HTML.
const RAW = {
  "a tag's attribute": "export const A = ({ h }) => <p dangerouslySetInnerHTML={{ __html: h }} />",
  "a frame's page, as HTML writes it":
    "export const A = ({ h }) => <iframe srcdoc={h} title='a' />",
  "a frame's page, set as an attribute": "export const f = (e, h) => e.setAttribute('srcdoc', h)",
  "a frame's own document": "export const f = (e, h) => e.contentDocument.write(h)",
  "properties set together": "export const f = (e, h) => Object.assign(e, { innerHTML: h })",
  "innerHTML in a template": "export const f = (e, h) => { e[`innerHTML`] = h }",
  "innerHTML in a list": "export const f = (e, h) => { [e.innerHTML] = [h] }",
  "a frame's page": "export const A = ({ h }) => <iframe srcDoc={h} title='a' />",
  "props in an object": "export const p = (h) => ({ dangerouslySetInnerHTML: { __html: h } })",
  "props in quotes": "export const p = (h) => ({ 'dangerouslySetInnerHTML': { __html: h } })",
  "a property set later":
    "export const f = (p, h) => { p.dangerouslySetInnerHTML = { __html: h } }",
  "innerHTML, set": "export const f = (e, h) => { e.innerHTML = h }",
  "innerHTML, added to": "export const f = (e, h) => { e.innerHTML += h }",
  "innerHTML in brackets": "export const f = (e, h) => { e['innerHTML'] = h }",
  "outerHTML, set": "export const f = (e, h) => { e.outerHTML = h }",
  "srcdoc, set": "export const f = (e, h) => { e.srcdoc = h }",
  insertAdjacentHTML: "export const f = (e, h) => e.insertAdjacentHTML('beforeend', h)",
  "a call that may not happen": "export const f = (e, h) => e?.insertAdjacentHTML('beforeend', h)",
  setHTMLUnsafe: "export const f = (e, h) => e.setHTMLUnsafe(h)",
  createContextualFragment: "export const f = (r, h) => r.createContextualFragment(h)",
  "document.write": "export const f = (h) => document.write(h)",
  "document.writeln": "export const f = (h) => window.document.writeln(h)",
  parseHTMLUnsafe: "export const f = (h) => Document.parseHTMLUnsafe(h)",
  "a page read from a string":
    "export const f = (h) => new DOMParser().parseFromString(h, 'text/html')",
  "innerHTML, set by Reflect": "export const f = (e, h) => Reflect.set(e, 'innerHTML', h)",
  "innerHTML in an object's pattern": "export const f = (e, o) => { ({ h: e.innerHTML } = o) }",
  "innerHTML in a pattern, with a value to fall back on":
    "export const f = (e, o) => { ({ h: e.innerHTML = '' } = o) }",
  "innerHTML, set by a loop": "export const f = (e, a) => { for (e.innerHTML of a); }",
  "an editor's command": "export const f = (h) => document.execCommand('insertHTML', false, h)",
  "a document under another name":
    "export const f = (w, h) => { const doc = w.document; doc.write(h) }",
  "a document taken out of its window":
    "export const f = (w, h) => { const { document: doc } = w; doc.write(h) }",
}

test("the lint refuses raw HTML in every form, under a rule of its own (DEV-33)", async () => {
  for (const [form, code] of Object.entries(RAW)) {
    assert.deepEqual(await errorsIn(code, "src/a.jsx"), ["store/no-raw-html"], form)
  }
})

// What a type adds hides none of them. The lint reads a typed file only when the project holds it.
test("the lint refuses raw HTML behind a type's marks too (DEV-33)", async () => {
  const f = "export const f = (e: HTMLIFrameElement, h: string) =>"
  for (const body of [
    "{ const doc = e.contentDocument!; doc.write(h) }",
    "e.contentDocument!.write(h)",
    "{ const doc = e?.contentDocument; doc?.write(h) }",
    "{ e.innerHTML! = h }",
    "{ (e.innerHTML as string) = h }",
    "new DOMParser().parseFromString(h, 'text/html' as const)",
  ]) {
    const found = await errorsIn(`${f} ${body}`, "src/utilities/deepMerge.ts")
    assert.ok(found.includes("store/no-raw-html"), body)
  }
})

test("the lint reads every kind of source file (DEV-33)", async () => {
  const code = "export const f = (e, h) => { e.innerHTML = h }"
  for (const kind of ["js", "jsx", "mjs", "cjs"]) {
    assert.ok((await errorsIn(code, `src/a.${kind}`)).includes("store/no-raw-html"), kind)
  }
  // A typed file is read with its types, so it must be one that the project holds.
  const typed = "export const f = (e: Element, h: string) => { e.innerHTML = h }"
  for (const file of [
    "src/utilities/deepMerge.ts",
    "src/blocks/RenderBlocks.tsx",
    "vitest.config.mts",
  ]) {
    assert.deepEqual(await errorsIn(typed, file), ["store/no-raw-html"], file)
  }
})

test("reading HTML, and writing to a stream, is no raw HTML", async () => {
  const code = "export const f = (e, stream) => { stream.write(e.innerHTML); e.textContent = 'a' }"
  assert.deepEqual(await errorsIn(code, "src/a.jsx"), [])
})

test("what only looks like the ways above is no raw HTML", async () => {
  for (const code of [
    "export const f = (s) => new DOMParser().parseFromString(s, 'application/xml')",
    "export const f = (e, o) => { ({ h: e.textContent } = o) }",
    "export const f = (e, o) => { const { innerHTML: h, [e.innerHTML]: other } = o; return [h, other] }",
    "export const f = (e, a) => { for (const h of e.innerHTML) a.push(h) }",
    "export const f = (e, a) => Reflect.set(a, 'html', e.innerHTML)",
    "export const f = () => document.execCommand('copy')",
    // A PDF is a doc too, and what a document holds may be a stream.
    "export const f = (s) => { const doc = newPdf(); doc.write(s) }",
    "export const f = (document, s) => { const { stream } = document; stream.write(s) }",
    "export const f = (document, s) => { const { stream = s } = document; stream.write(s) }",
  ]) {
    assert.deepEqual(await errorsIn(code, "src/a.jsx"), [], code)
  }
})

// A browser test that kept its trace leaves a viewer's own script there, and git ignores it.
test("the lint leaves out what a test run writes", async () => {
  for (const folder of ["playwright-report", "test-results", "coverage"]) {
    assert.ok(await eslint.isPathIgnored(path.join(ROOT, folder, "trace/a.js")), folder)
  }
  assert.equal(await eslint.isPathIgnored(path.join(ROOT, "tests/e2e/a.js")), false)
})

test("the lint refuses a deprecated name (DEV-33)", async () => {
  const code = [
    "/** @deprecated Use `now`. */",
    "const before = () => 1",
    "export const now = () => before()",
  ].join("\n")
  assert.deepEqual(await errorsIn(code, "src/utilities/deepMerge.ts"), [
    "@typescript-eslint/no-deprecated",
  ])
})

// It started at 117 on 30 December 2026. A lower number goes here and in package.json; a higher
// one goes in neither (CONSTRAINTS.md).
const ALLOWED = 104
test("the lint allows no new warning (DEV-15)", () => {
  const { scripts } = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"))
  const allowed = scripts.lint.match(/--max-warnings (\d+)/)?.[1]
  assert.ok(Number(allowed) <= ALLOWED, `the lint allows ${allowed} warnings`)
})
