# Constraints

The bar that every pull request meets before it merges, brought over from the old store. A change that can't meet a rule says so in its pull request. Nobody edits this file to make a change pass, and a looser number needs the store owner's yes and a record in `docs/adr/`.

The rules' IDs, such as DEV-12, are those of [step 0 of the spec](docs/spec/00-pull-requests-and-checks.md).

## Floor

- A pull request merges only after the job named `check` is green on GitHub. It is green only when every other job passed, or was skipped because the pull request changes no file that the job reads.
- A test comes before its code, and fails first. A case for code that already works goes red on a deliberately broken copy of it, then green on the real one.
- A failing test is fixed, or the code is. Nobody deletes it or skips it.
- A skipped test waits for a ticket and names it: `it.skip("ticket 12: …")`. No test is marked `only`. A browser test may skip one width in `tests/e2e/pages/` with `test.skip(isMobile, "why")`, since it runs at the other.
- No secret, key or `.env` file is committed. Tests and the fakes may hold stand-ins shaped like keys, so the check passes over them, and a review looks at each.

## Enforced today

Each rule has a command, and a pull request fails when the command does. `pnpm check` runs on your Mac and in the job `quick`. "The unit tests" are `pnpm test:unit`, which `pnpm check` runs. The jobs `integration`, `browser` and `speed` run the last commands of the table, in parts side by side, and you can run each on your Mac with Docker up.

| Rule                                                                                                                             | Command                                            | Where it runs                        |
| -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------ |
| Prettier finds nothing to change                                                                                                 | `pnpm format:check`                                | `pnpm check`                         |
| No skip without a ticket, and no `only`                                                                                          | `node scripts/check-skips.mjs`                     | `pnpm check`                         |
| No `@ts-ignore`, and no `eslint-disable` without a reason                                                                        | `node scripts/check-skips.mjs`                     | `pnpm check`                         |
| No file of `src/` that nothing uses, and no such package but those of `unused-exceptions.json`                                   | `node scripts/check-unused.mjs`                    | `pnpm check`                         |
| Every test file's cases can be read                                                                                              | `node scripts/changed-cases.mjs --all`             | `pnpm check`                         |
| No type error                                                                                                                    | `pnpm typecheck`                                   | `pnpm check`                         |
| Every strict flag of TypeScript is on, for every file                                                                            | `pnpm test:unit`                                   | `pnpm check`                         |
| The store's own files have no `any`, no `!`, no unproven `as`, no promise left alone and no `switch` with a gap                  | `pnpm lint`                                        | `pnpm check`                         |
| No lint error, and no more than 31 warnings                                                                                      | `pnpm lint`                                        | `pnpm check`                         |
| No raw HTML in any form or source file, and no deprecated name in TypeScript                                                     | `pnpm lint`                                        | `pnpm check`                         |
| The styles are plain CSS, and no file brings in SCSS                                                                             | `pnpm lint`                                        | `pnpm check`                         |
| The store's own files name no class that its design doesn't make, and never say "Please try again"                               | `pnpm lint`                                        | `pnpm check`                         |
| `DESIGN.md` and the store's stylesheet give the same values, and `cn` knows every class of theirs                                | the unit tests                                     | `pnpm check`                         |
| Each list and setting of Payload's has its pages drawn again after a change, or a reason not to                                  | the unit tests                                     | `pnpm check`                         |
| The types and the admin panel's import map are what Payload writes from its config                                               | the unit tests                                     | `pnpm check`                         |
| Every unit test passes: the store's own, the scripts' and the hooks'                                                             | `pnpm test:unit`                                   | `pnpm check`                         |
| The store compiles, with no database and no settings (see below)                                                                 | `pnpm build:check`                                 | `pnpm check`                         |
| No page loads more script than its row allows, or 290 KB until its step comes, and each page has a row                           | `node tests/lhci/first-load.mjs`                   | `pnpm check`                         |
| No page's script holds the list of common passwords                                                                              | `node tests/lhci/first-load.mjs`                   | `pnpm check`                         |
| A commit's subject, and a pull request's title, has one of six types, or is a revert's; a commit's may be a merge's or a fixup's | `check-commits.mjs`, and `ci.yml` for titles       | the commit-msg hook, and `quick`     |
| No environment file and no key in a commit                                                                                       | `node scripts/check-commits.mjs`                   | the pre-commit hook, and `quick`     |
| No push to `main`; no `v*` tag, pushed or deleted                                                                                | `.githooks/pre-push`                               | each push from a Mac                 |
| Nobody changes `main` but through a green pull request, squashed to one commit                                                   | the ruleset `.github/rulesets/main.json`           | GitHub, once `--apply` ran (By hand) |
| No high or critical advisory without an exception                                                                                | `node scripts/check-audit.mjs`                     | `scope`, and every day on `main`     |
| pnpm takes only versions at least 7 days old, the lockfile's too                                                                 | `minimumReleaseAge` in `pnpm-workspace.yaml`       | every `pnpm install`                 |
| No package's install script runs unless allowed; none is                                                                         | `allowBuilds` in `pnpm-workspace.yaml`             | every `pnpm install`                 |
| Each old case that a change touches is read and listed                                                                           | main's `scripts/changed-cases.mjs`                 | `quick`, before any install          |
| shellcheck finds nothing but style in a script                                                                                   | `shellcheck`                                       | `quick`, before any install          |
| actionlint finds nothing in a workflow                                                                                           | `actionlint`, pinned by its SHA-256                | `quick`, before any install          |
| No secret in a workflow, its token only reads, each action is pinned                                                             | the unit tests                                     | `pnpm check`                         |
| Each job of the check ends within 25 minutes                                                                                     | the unit tests                                     | `pnpm check`                         |
| No browser test is skipped at both widths, and every spec file and every page has a run                                          | `check-skips.mjs`, and the unit tests              | `pnpm check`                         |
| Every image is pinned by its digest                                                                                              | the unit tests                                     | `pnpm check`                         |
| No test reads this machine's settings, reaches its development database, or connects outside it                                  | `tests/stack/sandbox.mjs`, in each process of Node | every test but the hooks'            |
| The store's own entry points work on Payload with a real Postgres                                                                | `pnpm test:int`                                    | `integration`                        |
| The store builds whole, and every page opens at 360 and at 1,280 px                                                              | `pnpm test:e2e`                                    | `browser`                            |
| axe finds no fault of the WCAG 2.2 AA rules, no page scrolls sideways, and forced colours take no edge or focus line away        | `pnpm test:e2e`                                    | `browser`                            |
| Each page has one heading of the first level, which a screen reader hears after a page change                                    | `pnpm test:e2e`                                    | `browser`                            |
| A page in the store's own frame has targets of 44 px, and at 200% no broken word and no line out of its box                      | `pnpm test:e2e`                                    | `browser`                            |
| What shoppers and the store owner do works in a browser                                                                          | `pnpm test:e2e`                                    | `browser`                            |
| Each page stays within its row on a simulated slow phone: bytes, script, fonts, images, shifts, blocking and paint               | `pnpm test:speed`                                  | `speed`                              |

`pnpm build:check` compiles the store and draws no page, since a page reads the database. A static page that calls `useSearchParams()` outside a `<Suspense>` passes it, and fails the full build that `pnpm test:e2e` makes.

Until its step comes, a page is the template's. It is held to what the template does today: the rules that `tests/e2e/pages/pages.ts` says it breaks, where breaking any other fails and so does mending one without taking it off the list, and the limits named `TEMPLATE` in `tests/lhci/budgets.mjs`. The step that replaces the page takes both away.

## By hand

GitHub's own settings are in no file that GitHub reads, so no pull request can prove them. `node scripts/github-settings.mjs` says whether GitHub holds each one, and `--apply` writes them: the ruleset on `main`, how a squash is named, secret scanning with push protection, Dependabot's alerts and security updates, and your approval before an outsider's pull request runs a workflow (DEV-1, DEV-3, DEV-6 and DEV-24).

GitHub fills each new pull request with `.github/pull_request_template.md` (DEV-7). A reviewer checks that its headings are kept and its boxes are true.

## Which pull requests run which jobs

Every pull request runs `scope`, with the audit, and `quick`. The scope reads the pull request's files with `main`'s copy of `scripts/ci-scope.mjs`, and says which slow jobs they can reach:

| A pull request whose every file is                                                                        | Skips            |
| --------------------------------------------------------------------------------------------------------- | ---------------- |
| docs: under `docs/`, or Markdown at the root, in `.claude/` or `.github/`                                 | every slow job   |
| docs, `.claude/`, `scripts/` but for `docker-mirror`, or `tests/` in its `e2e`, `int` or `helpers` folder | the speed budget |
| anywhere else                                                                                             | nothing          |

## Measured on 30 December 2026

| What                                 | Today                             | Direction                                           |
| ------------------------------------ | --------------------------------- | --------------------------------------------------- |
| Lint warnings                        | 31, from 117 on 30 December       | only down, and 0 at the end of the spec             |
| Script on the template's pages       | 226 to 286 KB, held to 290        | down to each row of `tests/lhci/budgets.mjs`        |
| Paint of the template's pages        | 2.9 to 5.2 s on the slow phone    | down to 2 s, or its row in `tests/lhci/budgets.mjs` |
| `pnpm test:speed` on the owner's Mac | 15 minutes, for 15 pages          | GitHub runs it in four parts                        |
| Cases that wait for a ticket         | 0                                 | 0 at the end of the spec                            |
| Advisories                           | 4, all moderate, and no exception | none may be high                                    |
| Install scripts allowed              | none                              | a reason in `pnpm-workspace.yaml` for each          |
| `pnpm check` on the owner's Mac      | 47 s, from 34 s that morning      | the whole check stays under 20 minutes              |

## Exceptions

None today. An exception to the audit is an entry in `audit-exceptions.json`: the advisory's id, the reason, the owner, and the day it ends as `YYYY-MM-DD`. The check stops at an entry that lacks one of them, and again from the day after it ends. Name the package and how it comes in too, for the next reader.
