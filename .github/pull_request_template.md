<!-- One change in one pull request: about 100 changed lines, and about 300 for one whole
slice, without the lockfile. Keep every heading, and write "None" under one that doesn't apply. -->

## Summary

<!-- The smallest picture that makes the point: a tree, a sketch of the diff, or a few lines of
pseudocode. Then one sentence on why. End with "Closes #n" or "Part of #n". -->

## Evidence

- **Before:** <!-- what failed, or what was missing -->
  **After:** <!-- the test that passes now, or what you saw when you ran it -->

## Merge Danger

**Door:** <!-- two-way if a revert undoes it, one-way if it changes data or something outside the repo -->

**Blast Radius:** <!-- what a mistake here could touch -->

## The bar

- [ ] `pnpm check` passes on this branch, and so does each slow job whose files it changes.
- [ ] A test came before the code, and I watched it fail: for code that already worked, on a deliberately broken copy of it.
- [ ] No skipped test without its ticket's number, and no number in `CONSTRAINTS.md` loosened.
- [ ] `/security-review` ran on this branch, and every finding is fixed or has an issue.
- [ ] `CHANGELOG.md` has a line for anything that a shopper or the store owner can see.
- [ ] An architecture decision has a record in `docs/adr/`.
