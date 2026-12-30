// First, so Vitest and each process it starts are in the sandbox (DEV-13).
import "./tests/stack/sandbox.mjs"

import { defineConfig } from "vitest/config"
import tsconfigPaths from "vite-tsconfig-paths"

// The tests of the store's own entry points, on Payload with a real Postgres (DEV-11). The unit tests
// have a config of their own, vitest.unit.config.mts.
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: ["tests/int/**/*.int.spec.ts"],
    globalSetup: "./tests/int/global-setup.ts",
    setupFiles: ["./vitest.setup.ts"],
    // A file's first case waits for Payload, which makes the file's database and its tables. That takes
    // about a second on a quiet Mac, and Vitest's own 5 seconds could run out on a busy runner (DEV-34).
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
})
