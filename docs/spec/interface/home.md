# Interface gaps: Home

The 8 gaps on these pages, from the review of the old store's interface on 31 December 2026, the first to fix first. [The index](../interface.md) says how to read them.

## 121. The first screen never says what Kantha is

- **Priority:** Fix next. **Kind:** interface, writing.
- **Rules:** [HOM-11](../03-home.md)
- **Why it matters:** A first-time visitor meets a craft's name, a date and a place, with nothing to say what they are looking at.
- **In the old store:** 7 pieces, from a craft of Birbhum, West Bengal.
- **Change:** 7 pieces from Birbhum, West Bengal. Kantha is embroidery in simple running stitches.
- **Drawings:** `HomePhone`, `Main`, `TypesPhone`
- **How it was seen:** Read on the live page at 390 and 1,440 px.
- **Pages:** Home. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/home.ts:71`, `apps/storefront/src/lib/home.ts:73`, `apps/storefront/src/app/page.tsx:14`, `apps/storefront/src/app/layout.tsx:18`

## 122. "See everything new" opens the whole shop, not the new pieces

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [HOM-12](../03-home.md)
- **Why it matters:** The page it opens is called All pieces and holds all 72. With a new batch on Home, no link there says it leads to the whole shop.
- **In the old store:** See everything new
- **Change:** See all pieces
- **Drawings:** `HomeNoBatchLaptop`, `HomePhone`, `Main`
- **How it was seen:** Followed the link on the live store: title "All pieces", "72 pieces, newest first".
- **Pages:** Home, Header, Phone menu, Page not found, All pieces (/shop). **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/editorial/just-in.tsx:20`, `apps/storefront/src/components/layout/navigation.ts:18`, `apps/storefront/src/components/editorial/plate.tsx:27`, `apps/storefront/src/components/layout/navigation.ts:125`

## 123. On a small laptop, the home's one yellow button is below the first screen

- **Priority:** Fix next. **Kind:** interface, layout.
- **Rules:** [HOM-4](../03-home.md)
- **Why it matters:** A shopper on a common 1366 by 768 laptop sees types and half a sentence, and no way to press on until they scroll. The most important action should sit in the first view, not where the window's height cuts it off.
- **In the old store:** The words of the plate are centred against the photographs (`lg:self-center`, `gap-6`) and start 40px under Shop by type (`mt-6 lg:mt-10`), however short the window is.
- **Change:** Name a short laptop window in theme.css, as `beside` is named: `@custom-variant short (@media (min-width: 64rem) and (height < 47.5rem));`. Then add `short:self-start short:gap-4` to the words' column in showcase.tsx, and `short:mt-4` to PLACE in plate.tsx. Taller windows keep today's look. DESIGN.md's plate paragraph takes the same line.
- **In the new store:** On a short laptop screen the words move up and closer, so the yellow button is on the first screen.
- **Drawings:** `HomeSmallLaptop`
- **How it was seen:** Live store. In a 1366 by 625 window the button runs from 659 to 711px, so all of it is below the screen; at 1280 by 577 it runs from 642 to 694, and at 1440 by 700 from 665 to 717. The bar, the header and Shop by type take 314px of it before the plate starts. With the change tried in the page the button ends at 607px at 1366 by 625 and at 611 at 1440 by 700, both in view. By the same sums a 577px window would still cut it, by about 25px. On a phone held sideways (844 by 390) the shell and Shop by type fill 322px of the 390, which is known fault u48.
- **Pages:** Home. **Widths:** 1280, 1366, 1440 px.
- **Old files:** `apps/storefront/src/components/editorial/showcase.tsx:111`, `apps/storefront/src/components/editorial/plate.tsx:17`

## 124. When the newest batch sells out, the home loses its photographs and names crafts the stall doesn't have

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [HOM-3](../03-home.md), [HOM-8](../03-home.md)
- **Why it matters:** The newest batch is seven sarees with one of each, so this is a few sales away. The home would then open on words alone and promise woven and painted pieces that a shopper can't find.
- **In the old store:** const batch = stall.batches\[0\]: with that batch sold, the plate falls back to "Stitched, cast, woven and painted", "Kantha, dokra, sabai and pattachitra from West Bengal." and photos=\{\[\]\}
- **Change:** Head the home with the newest batch that still has a piece for sale. When none has, keep the store's words, hand Showcase the newest pieces' photographs, which the home has read already (stall.cards), and write the line from the crafts that have pieces.
- **Drawings:** `HomeNoBatchLaptop`
- **How it was seen:** The plate's No Batch story at 390 and 1440 px: a heading, a line and a button, with no photograph. In the code, batchesOf in the backend's resolver counts sold pieces, so a sold-out batch stays first, and selectPlate falls back when that batch lists no card. The live batch shows 7 pieces, each "1 left"; the live crafts page lists Dokra and Kantha alone.
- **Pages:** Home. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/home.ts:59`, `apps/storefront/src/lib/data/home.ts:30`, `apps/storefront/src/components/editorial/plate.tsx:15`, `apps/storefront/src/components/editorial/plate.tsx:28`, `apps/storefront/src/components/editorial/plate.tsx:16`

## 125. The big photographs at the top of Home can't be pressed

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [HOM-11](../03-home.md)
- **Why it matters:** They look like the piece cards below them, which are links. A shopper who likes the orange saree presses it and nothing happens. What looks pressable should be pressable.
- **In the old store:** Four plain photographs with no link
- **Change:** Make each photograph a link to its own piece, by passing the piece's handle with the photograph
- **Drawings:** `HomeNoBatchLaptop`, `HomePhone`, `Main`
- **How it was seen:** On the live page none of the four images sits inside a link.
- **Pages:** Home. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/editorial/showcase.tsx:144`

## 126. New pieces on Home never say which craft they are

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [HOM-12](../03-home.md)
- **Why it matters:** The craft is what this store sells. DESIGN.md (Just in at the stall) meant a line naming the districts to stand in for it, and that line was never built.
- **In the old store:** withoutCraftLine(withoutArrivalBadge(piece))
- **Change:** withoutArrivalBadge(piece), so each card keeps its craft and district, as the shop's cards do
- **Drawings:** `BagEmptyLaptop`, `BagEmptyPhone`, `BagEmptySignedOutPhone`, `HomeNoBatchLaptop`, `HomePhone`, `Main`, `NotFoundLaptop`, `NotFoundPhone`, `SearchNoMatchLaptop`, `SearchNoMatchPhone`
- **How it was seen:** The five cards show a name, a price and a count. The same pieces in the shop say "Kantha, Birbhum".
- **Pages:** Home, Bag, empty, Page not found. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/editorial/just-in.tsx:23`

## 127. A batch is still called fresh and new months later

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [HOM-13](../03-home.md)
- **Why it matters:** The cards stop saying "Arrived" after 21 days, so from 11 January 2027 the page would contradict itself.
- **In the old store:** The newest batch always has "Ek dum fresh!" and "new batch"
- **Change:** After the badge's 21 days (new\_badge\_days), leave out the chalk line and the word new
- **In the new store:** After 21 days the page stops saying fresh and new.
- **How it was seen:** selectPlate in lib/home.ts reads no date. BUSINESS.merchandising.new\_badge\_days is 21.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Home. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/home.ts:59`, `apps/storefront/src/components/editorial/plate.tsx:37`

## 201. "See everything new" floats above the line of the heading it belongs to

- **Priority:** Polish. **Kind:** interface, layout.
- **Rules:** [HOM-12](../03-home.md)
- **Why it matters:** The heading and its link should read as one line. DESIGN.md asks for this link at the heading's right to stand "on its baseline" in the store's See all part.
- **In the old store:** `flex items-end justify-between gap-6` lines up the bottoms of the two boxes. The link's box is 44px tall and the heading's 36px, so their words miss each other.
- **Change:** `flex items-baseline justify-between gap-6`, and `-mb-2` on the link so the cards keep their distance from the heading.
- **Drawings:** `HomeNoBatchLaptop`, `Main`
- **How it was seen:** Live home at 1440px: the heading's letters stand on 985px and the link's on 977, 8px apart. With `items-baseline` tried in the page both stand on 977. The `-mb-2` was not tried.
- **Pages:** Home. **Widths:** 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/editorial/just-in.tsx:55`, `apps/storefront/src/components/editorial/just-in.tsx:59`
