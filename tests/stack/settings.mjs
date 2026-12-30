// The settings of the two places where the store is tested (DEV-13 and DEV-30): the tests on Postgres,
// and the browser's. None is a real key, and none is this machine's.

/** The test databases' server, a container of its own: docker-compose.yml's `test-postgres`. */
export const POSTGRES = "postgres://ak-labs-test:ak_labs_test_only@127.0.0.1:5436"

/** The development database's port, which the sandbox refuses: docker-compose.yml's `postgres`. */
export const DEVELOPMENT_POSTGRES_PORT = 5435

/** Where the browser's store answers, beside the 3000 of `pnpm dev`. */
export const STORE = "http://localhost:3100"

/** The port that the browser's store holds from its first step to its end, so that a second one stops. */
export const STORE_LOCK_PORT = 3101

/** Where the browser's store finds the fake services. The tests on Postgres start their own. */
export const FAKES = "http://127.0.0.1:4010"

/** Chromium's switch for a browser that finds no other host than this machine. */
export const STAYS_HERE =
  "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1"

/** A made-up key for each setting that holds one. A service that joins the store adds its own here. */
export const KEYS = {
  PAYLOAD_SECRET: "payload-secret-not-for-production",
  PREVIEW_SECRET: "preview-secret-not-for-production",
  STRIPE_SECRET_KEY: "sk_test_not_for_production",
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: "pk_test_not_for_production",
  STRIPE_WEBHOOKS_SIGNING_SECRET: "whsec_not_for_production",
}
