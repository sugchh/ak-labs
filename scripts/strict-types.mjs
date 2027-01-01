// The type rules of the store's own files, which eslint.config.mjs switches on. tsconfig.json has every strict flag
// of TypeScript on, for the template's files too. What gets round the types all the same is caught here: an `any`, a
// `!`, an `as` that nothing proves, a promise that nobody waits for, and a `switch` that forgets a case.
// strict-types.test.mjs holds both.
import tseslint from "typescript-eslint"

import { TEMPLATE } from "./template.mjs"

const rulesOf = (configs) => Object.assign({}, ...configs.map(({ rules }) => rules))

/** typescript-eslint's strictest set, and what it leaves out of it. */
const STRICT = {
  ...rulesOf(tseslint.configs.strictTypeChecked),
  "@typescript-eslint/no-unsafe-type-assertion": "error",
  "@typescript-eslint/switch-exhaustiveness-check": [
    "error",
    { considerDefaultExhaustiveForUnions: true },
  ],
  // Payload's types say that a field is there, where a draft in the live preview may lack it. These two rules would
  // take out the guards that keep such a page standing.
  "@typescript-eslint/no-unnecessary-condition": "off",
  "@typescript-eslint/no-useless-default-assignment": "off",
  // A number in a string reads as it should, and `return say()` at the end of a function that gives nothing is how
  // this store leaves one.
  "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
  "@typescript-eslint/no-confusing-void-expression": [
    "error",
    { ignoreArrowShorthand: true, ignoreVoidReturningFunctions: true },
  ],
  // eslint.config.mjs has its own options for it, and noUnusedLocals of tsconfig.json fails for the rest.
  "@typescript-eslint/no-unused-vars": "off",
}

/**
 * A case reads what it expects to be there, and fails when it isn't. So a `!` or an `as` that is wrong there stops a
 * test and misleads no shopper.
 */
const IN_TESTS = {
  "@typescript-eslint/no-non-null-assertion": "off",
  "@typescript-eslint/no-unsafe-type-assertion": "off",
  "@typescript-eslint/no-unsafe-argument": "off",
  "@typescript-eslint/no-unsafe-assignment": "off",
  "@typescript-eslint/no-unsafe-call": "off",
  "@typescript-eslint/no-unsafe-member-access": "off",
  "@typescript-eslint/no-unsafe-return": "off",
  "@typescript-eslint/no-invalid-void-type": "off",
  "@typescript-eslint/require-await": "off",
}

/** Rule options don't merge, so the tests' entry stands after the store's. */
export const strictTypes = [
  { files: ["**/*.{ts,tsx,mts}"], ignores: TEMPLATE, rules: STRICT },
  {
    files: ["tests/**/*.{ts,tsx}", "src/**/*.test.{ts,tsx}"],
    ignores: TEMPLATE,
    rules: IN_TESTS,
  },
]
