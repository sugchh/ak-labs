# The canvas is the design, and the store follows it

The whole new store is drawn on a canvas made with Claude: every page, its states and its movements, with all 255 gaps of the interface review fixed. On 1 January 2027 the store owner said that the rebuild follows this design. So the canvas is the one source for how the store looks. [design.md](../spec/design.md) has the rules, DSN-1 to DSN-10.

## Considered options

- **The old store's look, with each change written as a rule.** Hundreds of small choices would be made again by whoever builds a page, each a little differently.
- **A test that allows no different pixel.** It was the first plan. It needs a copy of every drawing in the repo and a store with exactly the drawings' products and dates, and it stops a page for differences that nobody sees. The store owner said that they don't mean it to the pixel.

## Consequences

- The design changes first and the store after it.
- A builder reads each value from the drawing and shows the page beside it, so the comparison rests on somebody looking.
- The canvas opens for the store owner's account alone, so whoever builds a page needs a session on that account.
- `DESIGN.md` still comes over and still names the tokens. Where it differs from the canvas, it changes.
