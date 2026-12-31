# Handoff, 31 December 2026

Where the work on tickets #4, #5 and #6 stands, for a new session that knows nothing of the last one. Delete this folder before the branch goes into `main`, once nothing in it is open.

## Where things are

| Branch                        | What it holds                                                                                                                                                                                       |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `claude/sharp-wozniak-cuuytr` | Tickets #4, #5 and #6, the fixes from their code review, and the fixes for five failures on the store owner's Mac. Finished and tested. It stands in for the `payload-port` that `AGENTS.md` names. |
| `claude/cart-at-sign-in`      | One more fix, cut from the branch above: a guest who signs in quickly keeps their cart. **Not merged.** Its state is under "What is open".                                                          |

`main` has none of this yet, and there is no pull request. The request was "Build tickets #4, #5 and #6 only, then stop", so no other ticket is started.

[notes.md](notes.md) says what was built where, and what trips people up. Read it before the next ticket. "Left for later steps", at the end of [step 1](../spec/01-store-frame.md), lists what each later step still owes.

## What is open

1. **The cart at a quick sign-in.** The case is `tests/e2e/pages/forms.e2e.spec.ts`, "Sign in: an address is saved, and the cart stays". On the Mac at `4e3f237` it failed in the full run, and then in 5 of 10 repeats: the sign-in was sent before the page had read the guest's stored cart, so the shop plugin had no cart to hand over, and dropped its secret all the same. The mend is `src/providers/Auth/useShopOf.ts`, with `tests/e2e/pages/whose-cart.e2e.spec.ts`. Read that branch's last commits, run the checks, and merge it into `claude/sharp-wozniak-cuuytr`.
2. **The browser tests on the Mac, once more**, after that merge. The Mac finds races that a quiet container doesn't.
3. **Two choices for the store owner:** how the branch goes into `main`, and whether #4, #5 and #6 are closed before it does. Closing #4 unblocks #7 and others, which need this code to build on.

Known and left alone: a flick can fail to close the menu when a phone is busy for a tenth of a second (Base UI), and saving the footer's settings gives a server error when a category it links to was deleted meanwhile.

## What the store owner decided

- `/about` alone opens in the store's own frame. Every other page keeps the template's look until its own step.
- Every change to the design and the words that the spec makes stays, the small ones of step 1 included.
- About gets the old store's layout and its statement "Photographed as it is". A comment on #19 says so, and replaces WRT-3 for About.
- The business details that the live site shows may stand in this public repo. Anything else about the business, its customers or its suppliers may not. Ask before step 7 whether the grievance officer's own phone and email go in.

## Running the checks in a cloud container

- `pnpm check` stops at one case that fails only as root: `docker-mirror.test.mjs`, "settings that can't be read stop the script". Run the rest by hand: `pnpm test:hooks && pnpm build:check && node tests/lhci/first-load.mjs`.
- `test:int`, `test:e2e` and `test:speed` need Docker, which isn't running at first: start `dockerd` for the run, and stop it afterwards. One store at a time, since the ports are fixed.
- Playwright may want a newer Chromium than the container has. A folder with a link from the wanted revision's name to the installed one, named in `PLAYWRIGHT_BROWSERS_PATH`, was enough.
- Lint stands at its limit of 35 warnings, and `/about` loads 153.4 KB of script of its 155 KB.
- The old store, the baseline of the spec, is the old store's own private repo at `a6b73be7`. A new session needs access to it from the next ticket on.
