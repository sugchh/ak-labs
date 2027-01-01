import assert from "node:assert/strict"
import path from "node:path"
import { before, test } from "node:test"

import { ESLint } from "eslint"
import ts from "typescript"

const ROOT = path.resolve(import.meta.dirname, "..")
const { config } = ts.readConfigFile(path.join(ROOT, "tsconfig.json"), ts.sys.readFile)
const { options } = ts.convertCompilerOptionsFromJson(config.compilerOptions, ROOT)

/** Every flag that makes TypeScript stricter, and what it is set to. `strict` holds eight more. */
const FLAGS = {
  strict: true,
  allowUnreachableCode: false,
  allowUnusedLabels: false,
  erasableSyntaxOnly: true,
  exactOptionalPropertyTypes: true,
  noFallthroughCasesInSwitch: true,
  noImplicitOverride: true,
  noImplicitReturns: true,
  noPropertyAccessFromIndexSignature: true,
  noUncheckedIndexedAccess: true,
  noUncheckedSideEffectImports: true,
  noUnusedLocals: true,
  noUnusedParameters: true,
  verbatimModuleSyntax: true,
}

test("every strict flag of TypeScript is on, for the store's files and the template's", () => {
  const set = Object.fromEntries(Object.keys(FLAGS).map((flag) => [flag, options[flag]]))
  assert.deepEqual(set, FLAGS)
})

// What gets round the types, each with the rule that refuses it.
const WAYS_ROUND = {
  "no-explicit-any": "export const way = (given: any) => String(given)",
  "no-unsafe-return": "export const way = (words: string) => JSON.parse(words)",
  "no-non-null-assertion": "export const way = (words: string[]) => words[0]!.length",
  "no-unsafe-type-assertion": "export const way = (given: unknown) => given as string",
  "no-floating-promises": "export const way = () => { Promise.resolve(1) }",
  "switch-exhaustiveness-check":
    'export function way(kind: "a" | "b") { switch (kind) { case "a": break } }',
}
let eslint
before(() => {
  eslint = new ESLint({ cwd: ROOT })
})
/** The type rules that the words break, as if they stood in that file, which has to exist. */
async function brokenBy(words, file) {
  const [result] = await eslint.lintText(`${words}\n`, { filePath: path.join(ROOT, file) })
  return result.messages
    .filter(({ severity }) => severity === 2)
    .map(({ ruleId }) => ruleId.replace("@typescript-eslint/", ""))
}

test("a file of the store's own has no way round the types", async () => {
  for (const [rule, words] of Object.entries(WAYS_ROUND)) {
    assert.ok((await brokenBy(words, "src/lib/phone.ts")).includes(rule), rule)
  }
})

test("a test may say what it expects to be there, and still waits for each promise", async () => {
  const broken = (rule) => brokenBy(WAYS_ROUND[rule], "src/lib/phone.test.ts")
  assert.deepEqual(await broken("no-non-null-assertion"), [])
  assert.deepEqual(await broken("no-unsafe-type-assertion"), [])
  assert.deepEqual(await broken("no-floating-promises"), ["no-floating-promises"])
})

test("a file of the template's is held to the flags alone, until a step replaces it", async () => {
  const words = WAYS_ROUND["no-non-null-assertion"]
  assert.deepEqual(await brokenBy(words, "src/components/Price.tsx"), [])
})
