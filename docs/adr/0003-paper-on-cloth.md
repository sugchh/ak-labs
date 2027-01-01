# The store looks like paper on cloth

The old store's design is flat: its `DESIGN.md` allows no soft shadow, no lift and no movement under a press. On 31 December 2026 the store owner asked for the finish of a good component library, and chose this one from drawings of every page. The colours, the two typefaces, the pills, the photographs, the plain words and one yellow button a view all stay. Depth, edges and movement change.

There are two materials. Cloth is the ground of a page where a shopper chooses or does something, and a sheet of cotton lies on it for each job. Four soft heights, drawn in the store's own kajal, say how near a thing is to the shopper. A press gives by a few hundredths, what opens comes from where it lives, and what leaves is quicker than what comes. [Step 1 of the spec](../spec/01-store-frame.md#the-finish-paper-on-cloth) holds the exact values and the rules, FRM-45 to FRM-63.

## Considered options

- **Keep the flat design.** Grounds and lines alone tell a page's parts apart. The store owner wants more depth than they give, and an answer that a finger can feel.
- **Take a component library's own look.** It would be finished from the first day, and look like every other store that did the same.
- **Move more:** sections that arrive as the page scrolls, prices that roll, photographs that drift. A shopper comes to look at the pieces, so nothing moves by itself but what FRM-55 names.

## Consequences

- `DESIGN.md` comes over in step 1 with these parts changed:
  - "Elevation & Depth" and its Ground Lifts Rule, which allow no shadow, give way to the four heights. The One Offset Rule stays: the hard shadow belongs to the sticker.
  - The Colour Only Press Rule gives way to a press that gives, and a card that rises under a pointer.
  - Motion eases out as it leaves too, where it eased in. The three curves and their times replace the old ones, and a change of colour takes 150 ms in place of 120.
  - Panels in khadi and cards with a jute edge become sheets of cotton on cloth. Khadi stays for the footer, for the ground behind a photograph and under a pointer.
  - A product's card, which had no fill, edge or shadow, becomes a sheet.
  - Its "Don't" list drops the lines against a soft shadow and a card that lifts. It keeps those against gradients, a blurred ground, true black and white, and skeletons. Two small things are let through: the hairline inside a photograph's edge is true black at 10 percent, and the words of a button blur by 2px as they change.
  - The page's loader shows its word to a shopper who asked for less motion, and a spinner fades in place of turning.
  - The table of colour pairs is written out in it, with the pairs on cloth and on the chosen wash.
- Forced colours take fills and shadows away, so each surface has an edge of its own there (FRM-57). The check that opens every page in forced colours holds this.
- Materials, heights and presses are CSS alone. A page keeps the row it has in `tests/lhci/budgets.mjs`, whatever the finish adds.
- A page is compared with its drawings, not with the old store's look ([ADR 4](0004-the-canvas-is-the-design.md)). What it does differs from the old store only where the spec says so.
