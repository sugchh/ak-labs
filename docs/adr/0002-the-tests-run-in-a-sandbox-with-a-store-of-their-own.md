# The tests run in a sandbox, with a store of their own

A test must read none of this machine's keys, and reach neither its development database nor a real service (DEV-13). Next.js, Payload and Vitest each read `.env` by themselves, so leaving a setting out isn't enough: the reader fills it in. So every test's process loads one file first, `tests/stack/sandbox.mjs`. It empties the environment but for a short list, puts made-up keys in, hides each environment file, and refuses a connection that leaves this machine or goes to the development database. A process started from there is in it too, the store included.

The tests' databases are on a Postgres server of their own, in memory, which `docker-compose.yml` starts only by its name. The browser tests and the speed budget share one store: a production build, filled by a seed, on port 3100.

## Considered options

- **Set each key to a made-up value.** A setting that nobody thought of would still come from `.env` or the shell, and the first to find out would be a real service.
- **Another database on the development server.** The tests would hold a password that opens the development database.
- **Run the tests in a container, or in a network of their own.** The old store does this for agents that work side by side. It needs Linux and root, and the store owner works on a Mac.
- **Stripe's own test mode for the checkout.** It needs a key, which the check on GitHub must not hold, and its answers depend on another company's server.

## Consequences

- A new setting is missing in the tests until `tests/stack/settings.mjs` names it. That is meant: the test fails, and whoever adds the setting chooses its made-up value.
- The sandbox replaces functions of Node itself, so it holds for Node's processes alone. The browser has a rule of its own, in `playwright.config.ts` and `tests/lhci/lighthouserc.cjs`, that finds no other host.
- A service whose package takes no other address is sent to its fake by the sandbox. Today that is Stripe, and it goes at step 11.
- `pnpm dev` can stay up on port 3000. Two runs of the browser tests on one machine can't share port 3100, and the second one stops before it touches the first one's database.
- Vitest runs each test file in a process of its own, so a file's database is made by Payload as it starts, in about a second. Migrations take that over once step 18 brings them.
