// First, so Playwright and each process it starts are in the sandbox (DEV-13).
import "./tests/stack/sandbox.mjs"

import { defineConfig, devices, type PlaywrightTestProject } from "@playwright/test"

import { FAKES, STORE } from "./tests/stack/settings.mjs"

/**
 * The projects of one run. GitHub runs them in groups, each a job with a store of its own, and
 * E2E_PROJECTS names a job's group, such as "journeys admin". Unset, every project runs, as on your
 * Mac. tests/e2e/groups.test.mjs proves that the groups hold every test.
 */
function projectsOfGroup(projects: PlaywrightTestProject[]) {
  const names = process.env.E2E_PROJECTS?.split(" ").filter(Boolean) ?? []
  if (names.length === 0) return projects
  const unknown = names.filter((name) => !projects.some((project) => project.name === name))
  if (unknown.length > 0) throw new Error(`E2E_PROJECTS names no project ${unknown.join(", ")}`)
  return projects.filter((project) => names.includes(project.name!))
}

const LAPTOP = { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } }

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "**/*.e2e.spec.ts",
  forbidOnly: true,
  fullyParallel: true,
  timeout: 60_000,
  // A press can load a part's code before it shows, and a busy runner takes its time (DEV-34).
  expect: { timeout: 15_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: STORE,
    trace: "retain-on-failure",
    // No page reaches another site: to this browser, no other host has an address.
    launchOptions: {
      args: ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1"],
    },
  },
  projects: projectsOfGroup([
    // Every page, at the old store's two widths: a phone's 360 px and a laptop's 1,280 px.
    {
      name: "phone",
      testMatch: "pages/**/*.e2e.spec.ts",
      use: { ...devices["Pixel 7"], viewport: { width: 360, height: 740 } },
    },
    { name: "laptop", testMatch: "pages/**/*.e2e.spec.ts", use: LAPTOP },
    // What shoppers and the store owner do, each at the width of the one who does it most.
    { name: "journeys", testMatch: "frontend.e2e.spec.ts", use: LAPTOP },
    { name: "admin", testMatch: "admin.e2e.spec.ts", use: LAPTOP },
  ]),
  // Playwright starts both, and stops them after the tests. An address that answers already stops the
  // run, so it never tests another store.
  webServer: [
    {
      command: "node tests/fakes/server.mjs",
      url: `${FAKES}/health`,
      env: { PORT: new URL(FAKES).port },
      reuseExistingServer: false,
    },
    {
      command: "node tests/stack/store.mjs",
      url: STORE,
      reuseExistingServer: false,
      // It fills a database and builds the store first.
      timeout: 300_000,
      gracefulShutdown: { signal: "SIGTERM", timeout: 5_000 },
    },
  ],
})
