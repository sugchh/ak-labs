import nextCoreWebVitals from "eslint-config-next/core-web-vitals"
import nextTypescript from "eslint-config-next/typescript"

import { noRawHtml } from "./scripts/no-raw-html.mjs"
import { storeStyles } from "./scripts/store-styles.mjs"
import { strictTypes } from "./scripts/strict-types.mjs"

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    // The files that Next's own config reads, since these rules are its plugins'.
    files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
    rules: {
      "react-hooks/preserve-manual-memoization": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "@typescript-eslint/ban-ts-comment": "error",
      "@typescript-eslint/no-empty-object-type": "warn",
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          vars: "all",
          args: "after-used",
          ignoreRestSiblings: false,
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^(_|ignore)",
        },
      ],
    },
  },
  {
    // A .cjs file has no other way to import, and Lighthouse CI loads its config with require().
    files: ["tailwind.config.mjs", "tests/lhci/*.cjs"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  {
    // Every kind of source file, so that none is a way round the rule (DEV-33).
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
    plugins: { store: { rules: { "no-raw-html": noRawHtml } } },
    rules: {
      "store/no-raw-html": "error",
      // By the store owner's word: what CSS can't do is left to Tailwind, and nothing of this repo needs Sass.
      "no-restricted-imports": [
        "error",
        { patterns: [{ group: ["*.scss", "*.sass"], message: "The styles are plain CSS." }] },
      ],
    },
  },
  {
    // It reads the types, so a file must be in tsconfig.json for the lint to read it.
    files: ["**/*.{ts,tsx,mts,cts}"],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      "@typescript-eslint/no-deprecated": "error",
    },
  },
  ...strictTypes,
  ...storeStyles,
  {
    // Node scripts hold no component, and a helper's callback may be called `use`.
    files: ["scripts/**"],
    rules: {
      "react-hooks/rules-of-hooks": "off",
    },
  },
  {
    ignores: [
      ".next/",
      // What a test run writes. ESLint doesn't read .gitignore.
      "coverage/",
      "playwright-report/",
      "test-results/",
      ".lighthouseci/",
      ".claude/skills/",
      ".claude/worktrees/",
      "src/payload-types.ts",
      "src/payload-generated-schema.ts",
      // Written by `pnpm cn:tables`, and held to theme.css by cn-tables.test.ts.
      "src/lib/cn-tables.ts",
    ],
  },
]

export default eslintConfig
