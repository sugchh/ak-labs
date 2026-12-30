# The tests run in a sandbox, with a store of their own

A test must read none of this machine's keys, and reach neither its development database nor a real service (DEV-13). Next.js, Payload and Vitest each read `.env` by themselves, so leaving a setting out isn't enough: the reader fills it in. So every test's process runs in a sandbox, `tests/stack/sandbox.mjs`, which takes this machine's settings away and refuses every address but the tests' own. The unit tests run in it too, so that no test has to be known as one that needs it.

The tests' databases are on a Postgres server of their own, apart from the development one. The browser tests and the speed budget open one store, a production build with a database of its own.

## Considered options

- **Set each key to a made-up value.** A setting that nobody thought of would still come from `.env` or the shell, and the first to find out would be a real service.
- **Another database on the development server.** The tests would hold a password that opens the development database.
- **Run the tests in a container, or in a network of their own.** The old store does this for agents that work side by side. It needs Linux and root, and the store owner works on a Mac.
- **A store for each file of browser tests**, as each file on Postgres has a database (DEV-30). Each would need a build of its own, since Next.js draws pages from the database as it builds. Instead each case signs in as users of its own, and checks nothing that another case changes.
- **Stripe's own test mode for the checkout.** It needs a key, which the check on GitHub must not hold, and its answers depend on another company's server.

## Consequences

- A new setting is missing in the tests until `tests/stack/settings.mjs` names it. That is meant: the test fails, and whoever adds the setting chooses its made-up value.
- The sandbox replaces functions of Node itself, so it holds for Node's processes alone, and against a mistake, not against code that sets out to get round it. The browser has a switch of its own that finds no other host.
- A service whose package takes no other address is sent to its fake by the sandbox. Today that is Stripe, and it goes at step 11.
- Two runs that open the store can't share a machine. The second one stops before it touches the first one's database.
