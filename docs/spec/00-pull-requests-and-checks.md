# 0. Pull requests and checks

How a change reaches `main`. This step comes first, so every later step is held to it.

## What comes over

The old store's branch rule, git hooks, pull request template, check workflow, Dependabot settings, quality bar (`CONSTRAINTS.md`) and coding standards (`CODING_STANDARDS.md`), made to fit one Next.js app and pnpm.

## `main`

- **DEV-1** Nobody pushes to `main`. A ruleset on GitHub asks for a pull request and a green `check`, with no exceptions for anyone, and refuses a force push or a deletion. A pull request merges with a squash alone, so each is one commit on `main`; DEV-23 has the one exception. The test: a direct push from this machine is refused by GitHub itself, with the local hook switched off.
- **DEV-2** The pre-push hook refuses a push to `main` and any `v*` tag before anything leaves the machine.
- **DEV-3** The commit-msg hook asks for `<type>: <short description>`, with one of `feat`, `fix`, `refactor`, `test`, `docs` or `chore`. A pull request's title takes the same form, since GitHub names the squash after it, and the check reads it. git's own subject for a merge or an autosquash passes on a branch's commit and not as a title. A revert's passes as both.
- **DEV-4** The pre-commit hook refuses an environment file and any added line that holds a key: a private key, or a key of Amazon, Razorpay, Stripe, Google, GitHub, Sentry or Cloudflare. It names the file and never prints the key.
- **DEV-5** Installing the packages switches the hooks on. The hooks have tests of their own.
- **DEV-6** GitHub's secret scanning, push protection and Dependabot security updates are on.
- **DEV-7** Every pull request uses the old store's template: Summary, Evidence, Merge Danger and The bar.

## The check

- **DEV-8** The workflow runs on every pull request into `main`, a draft included. A newer push cancels the older run.
- **DEV-9** It holds no secret, and its token can only read. Every action is pinned to a commit.
- **DEV-10** Its jobs run side by side, and each runs the same command as on a Mac. No job may take more than 25 minutes, and the whole check stays under 20.
- **DEV-11** The jobs are:

| Job           | What it proves                                                                                                                                                                                                                                |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scope`       | Which slow jobs the changed files can reach. It runs `main`'s copy of its script, so a change can't choose its own jobs. Docs alone skip them all. The audit runs here too.                                                                   |
| `quick`       | Format, no stray skipped test, types, lint, unit tests, the build, and the weight of each page's script. `shellcheck` and `actionlint` read the scripts and the workflow. The run's summary lists the old test cases that the change touched. |
| `integration` | The data layer and the services on Payload with a real Postgres, in parts that run side by side.                                                                                                                                              |
| `browser`     | The store in Chromium at phone and laptop widths, in groups that run side by side, with axe on every page.                                                                                                                                    |
| `speed`       | Each page's bytes, script, fonts and paint times on a simulated slow phone, against the old store's budget.                                                                                                                                   |
| `check`       | Green only when every job above passed or was skipped by the scope. The ruleset asks for this one.                                                                                                                                            |

- **DEV-12** A high or critical advisory in a package stops the check. An exception names the advisory, the reason, the owner and the day it ends, and stops working the day after. This step starts by updating the packages that already have one.
- **DEV-13** Tests talk only to the fakes and to databases of their own. No test reads this machine's `.env`, and none can reach the development database.
- **DEV-14** The template's browser tests are repaired or replaced, with none skipped. A skipped test names the ticket it waits for, and no test is marked `only`.
- **DEV-15** The lint allows no new warning. The number it allows starts at today's 117, only goes down, and is 0 at the end of the spec.

## Packages

- **DEV-16** A new version is taken only when it is at least 7 days old. No package's install script runs unless it is on the short allowed list.
- **DEV-17** Dependabot proposes updates weekly in groups, with Payload's packages moving together, and leaves major versions to the store owner. Actions are checked monthly.
- **DEV-18** The checks need `@axe-core/playwright` and Lighthouse CI, as in the old store.

## Style

- **DEV-19** Prettier takes the old store's settings, so a ported file stays the same as its source, and a comparison between the two shows only real changes. The whole repo is formatted once, in a commit of its own.
- **DEV-20** `CHANGELOG.md` gets a line for every change that a shopper or the store owner can see.

## Building the whole spec

- **DEV-21** This step reaches `main` in a pull request of its own.
- **DEV-22** The other steps are built on one integration branch, `payload-port`. Each ticket has its own branch and worktree. It joins the integration branch when its own tests and the quick check pass.
- **DEV-23** A draft pull request from `payload-port` to `main` opens with the first ticket, so the whole check runs as the work grows. It becomes ready when every ticket is done and the final review's findings are fixed. It alone reaches `main` with a merge commit, which keeps each ticket's commits. The ruleset has to allow a merge commit for it, and a squash alone again after it.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **DEV-24** Workflows on a pull request from someone outside the repo wait for the store owner's approval. Old issue 304.
- **DEV-25** The check also reads each commit of a pull request for keys, those without a known prefix included, and for its subject's form, because a local hook can be skipped. A hook or a job that finds a key prints the file and the line's number, never the line. Old issue 68.
- **DEV-26** `only`, `todo`, `fixme` and a conditional skip count as skipped tests. `@ts-ignore` and an `eslint-disable` without a reason fail the check. Old issues 66, 87, 114.
- **DEV-27** The audit also runs every day on `main`. Old issue 72.
- **DEV-28** The Postgres image is pinned by its digest, Dependabot proposes its updates, and the check pulls it from a mirror that doesn't limit pulls. Old issues 7, 281.
- **DEV-29** Browser tests run on a production build, not on the development server. They also open the store's own error pages, check each page in forced colours, turn a phone with the bag drawer open, and fail a test that runs at no width. Old issues 87, 105, 114, 187.
- **DEV-30** Test files on Postgres that run together each have a database of their own and a folder of their own for photographs. The browser tests share one store, which has a database and a folder of its own: each case signs in as users of its own, and checks nothing that another case changes. Each service gets a made-up key and one fake, which the service tests and the browser tests share. Old issues 93, 252, 295.
- **DEV-31** The speed check also loads a bag with products, a filled checkout and a placed order, and measures the first press on the menu, Filters, a photograph and the bag. It fails when a page it should load has no report. Old issues 90, 110, 118.
- **DEV-32** A failed browser job keeps its traces for 7 days. They hold test data only. Old issue 168.
- **DEV-33** The lint refuses raw HTML in every form and every source file, and deprecated names. A test finds no list of common passwords in a page's scripts. Old issues 107, 204.
- **DEV-34** Tests that load code on a press or draw a PDF have time limits of their own, so a busy runner fails none. Old issues 301, 304, 321.
- **DEV-35** At the end no ported test is skipped. Each of the old store's 96 waiting cases runs, or is removed with its reason. Old issue 231.

## Not in this step

The old store's release workflow and deploy. They put a store on a server, so they come with step 18. The container images and their check come with step 17.
