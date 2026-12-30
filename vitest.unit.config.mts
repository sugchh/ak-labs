// First, so Vitest and each process it starts are in the sandbox (DEV-13).
import "./tests/stack/sandbox.mjs"

import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"
import tsconfigPaths from "vite-tsconfig-paths"

// The unit tests of the store's own code, beside the files they test. They read no .env and reach no
// database, so `pnpm check` runs them. tests/int has those that need Postgres.
export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    // Vitest's own 5 seconds ran out in the old store on a busy machine, in a case that loaded a part's
    // code or drew a PDF (DEV-34).
    testTimeout: 20_000,
    hookTimeout: 20_000,
  },
})
