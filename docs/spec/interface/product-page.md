# Interface gaps: A product's page

The 36 gaps on these pages, from the review of the old store's interface on 31 December 2026, the first to fix first. [The index](../interface.md) says how to read them.

## 10. In the full-screen photo viewer, the focus line round the photo is black on black

- **Priority:** Fix first. **Kind:** accessibility, colors.
- **Rules:** [FRM-51](../01-store-frame.md)
- **Why it matters:** Someone on a keyboard tabs to the photo, which the arrow keys move and pan, and sees no mark of where they are. The focus line needs 3:1 against its ground, and DESIGN.md's own rule for this ground is a cotton line.
- **In the old store:** The photograph's region is a Tab stop with only `focus-inset`, so it takes the global `--focus-line: 2px solid var(--color-kajal)`, with no halo, on the viewer's solid kajal ground.
- **Change:** Add `focus-visible:outline-cotton` after `focus-inset` in the slide's class, as every other control in the viewer already has. On a pale photograph zoomed to fill the screen a cotton line is still faint, so look at that case as you build it.
- **In the new store:** The focus line is cotton on the dark ground.
- **How it was seen:** Tabbed through the viewer at 1440 and 390 px: outline rgb(34,28,22) 2px, offset -4px, box-shadow none, on a rgb(34,28,22) ground, which is 1:1. Only hairlines show where the line crosses the photograph. The five other controls in the viewer draw rgb(255,251,244), 16.34:1. Setting this outline to cotton in the page made the whole frame show (lightbox-focus-after.jpg beside this picture). The live store's own saree draws the same kajal line at 1440 px; only a faint hairline shows where it crosses the photograph.
- **Pages:** A piece's page (full-screen photographs), A piece's page, full-screen photograph. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/piece/gallery-viewer.tsx:343`, `apps/storefront/src/app/theme.css:439`

## 11. With large text, the delivery check never says it wants a PIN code, and cuts the digits typed

- **Priority:** Fix first. **Kind:** layout, typography.
- **Rules:** [FRM-72](../01-store-frame.md), [DEL-1](../09-delivery.md)
- **Why it matters:** Someone who reads with large text sees "6-digit P" and has to guess what to type, and can't check the six digits they typed. Words a task needs must not be clipped at 200% text, and a hint inside a field is the first thing to be cut.
- **In the old store:** \<label\>When will it reach you?\<span className="sr-only"\> Your PIN code\</span\>\</label\> over a field whose only visible hint is placeholder="6-digit PIN code"; the panel is padded p-5, which doubles with the text.
- **Change:** Show the label's second part: \<span className="block font-medium text-dust"\> Your PIN code\</span\>. Shorten the hint to placeholder="6 digits". Add phoneInset5 (lib/layout.ts) to the panel's classes, after p-5.
- **Drawings:** `BagAddedLaptop`, `BagAddedPhone`, `HairPinLaptop`, `MadeToOrderPhone`, `SareeLaptop`, `SareePhone`, `ShareCopiedLaptop`, `ShareMenuLaptop`, `SharePhone`, `SpectacleCaseLaptop`, `SpectacleCasePhone`
- **How it was seen:** In the page's stories with the root text at 200%: the field has 106 px for words at 390 px and 76 px at 360 px. The hint needs 214 px and "700029" as typed needs 114 px. Tested the three changes together: room grew to 143 and 116 px, so "6 digits" (98 px) and a typed PIN both show whole. The live page's 200% picture shows the same cut.
- **Pages:** A piece's page. **Widths:** 360, 390 px.
- **Old files:** `apps/storefront/src/components/piece/delivery-check.tsx:146`, `apps/storefront/src/components/piece/delivery-check.tsx:149`, `apps/storefront/src/components/piece/delivery-check.tsx:172`, `apps/storefront/src/components/piece/delivery-check.tsx:76`, `apps/storefront/src/components/piece/delivery-check.tsx:155`

## 12. Sarees over ₹5,000 promise cash on delivery that the bag then refuses

- **Priority:** Fix first. **Kind:** interface, writing.
- **Rules:** [PRD-5](../05-product-page.md)
- **Why it matters:** A shopper picks a saree meaning to pay at the door, and learns only in the bag that they can't. The page also contradicts the green bar at its own top. A label or a fact must match what the store then does.
- **In the old store:** On a ₹20,999 saree: "Cash on delivery available. Return it within 7 days of delivery and we'll pick it up free."
- **Change:** Give policySentences the price. Over BUSINESS.cod.max\_order\_paise it says: "Cash on delivery is for orders up to ₹5,000, so this piece is paid online. Return it within 7 days of delivery and we'll pick it up free." The delivery check leaves "Cash on delivery is available there." out for such a piece.
- **Drawings:** `AddRefusedPhone`, `BagAddedLaptop`, `BagAddedPhone`, `SareeLaptop`, `SareePhone`
- **How it was seen:** Checked twice. Counted again on the live store: 6 of 72 pieces cost more than ₹5,000, and all 6 promise cash.Read on all 72 live pieces: 6 cost more than ₹5,000 (₹7,499, ₹7,999, ₹17,990, ₹18,999, ₹20,999 and ₹22,999), and all 6 say "Cash on delivery available." under a bar that says "Cash on delivery on bags up to ₹5,000". policySentences reads the piece's flag alone, never its price. The same line also stays up after the check answers "cash on delivery isn't available there" (known g56). The new words, tried in the live page at 390 px, take one line more.
- **Pages:** A piece's page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/product.ts:227`, `apps/storefront/src/lib/product.ts:241`, `apps/storefront/src/lib/delivery-check.ts:60`, `apps/storefront/src/lib/product.ts:230`, `apps/storefront/src/lib/actions/delivery-check.ts:46`, `apps/storefront/src/app/products/[handle]/page.tsx:234`, `apps/storefront/src/components/piece/piece-record.tsx:56`

## 13. Every piece on sale gives its size as 0 cm

- **Priority:** Fix first. **Kind:** interface, writing.
- **Rules:** [CAT-8](../02-products-and-admin.md), [PRD-37](../05-product-page.md)
- **Why it matters:** A shopper can't tell whether a bangle fits or a saree is full length, and reads a number that can't be true. An unknown fact should say how to find it out, never state a zero.
- **In the old store:** "Saree length 0 cm", "Length 0 cm", "Diameter 0 cm", and under Seller details "Net quantity 0 m"
- **Change:** In factRows, leave out a measurement whose number is 0, and in its place write one row, Size: "Ask us for the measurements", linked to WhatsApp as Care's "Ask us how to care for this piece" already is. netQuantity counts pieces when the length is 0: "1 piece". The lasting fix is the real sizes, typed in Admin.
- **Drawings:** `HairPinLaptop`, `SareeLaptop`, `SareePhone`, `SpectacleCaseLaptop`, `SpectacleCasePhone`
- **How it was seen:** All 72 live pieces have at least one zero: Length 0 cm on 54, Saree length 0 cm on 10, Diameter 0 cm on 7, and Net quantity 0 m on 11 sarees.
- **Pages:** A piece's page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/product.ts:329`, `packages/shared/src/catalogue/declaration.ts:45`

## 14. On a phone, when the stall refuses an Add to bag from the bottom bar, the reason appears off the screen

- **Priority:** Fix first. **Kind:** interface, layout.
- **Rules:** [PRD-13](../05-product-page.md)
- **Why it matters:** The shopper presses the yellow bar, the page looks the same, and they can't tell that nothing went into the bag or why. A message has to be on the screen where the press was; the checkout does this, and DESIGN.md (Notices) asks it there at every width. ADR 0080 lists it as a known gap.
- **In the old store:** The refusal is drawn under the row's own button, in \<div role="status" className="mt-3 empty:mt-0"\>, and nothing brings it into view. Only a lost connection does, by taking the focus.
- **Change:** Give that div a ref, `outcome`, and add the effect the checkout has at checkout-form.tsx:470: useEffect(() =\> \{ if (failure) outcome.current?.scrollIntoView(\{ block: "nearest" \}) \}, \[failure\]). The page's scroll padding already keeps it clear of the bar.
- **Drawings:** `AddRefusedPhone`
- **How it was seen:** In the Refused story at 390 by 740, with 1,040 px put above the row to stand for the gallery and the name (on the live page the row's button is 1,071 px down), I pressed the bar's button. The notice, "We don't have that many of this piece. Try a smaller number.", stood at 914 px, 174 px below the screen's foot, and the focus stayed on the bar. Tested the fix: after scrollIntoView the notice ended at 648 px, 16 px above the bar.
- **Pages:** A piece's page, when an add is refused, A piece's page. **Widths:** 320, 390, 640 px.
- **Old files:** `apps/storefront/src/components/commerce/add-to-bag.tsx:253`, `apps/storefront/src/components/commerce/buy-bar.tsx:19`, `apps/storefront/src/components/commerce/add-to-bag.tsx:254`, `apps/storefront/src/components/feedback/action-failure.tsx:72`

## 15. The first screen on a phone or tablet doesn't say what the piece is

- **Priority:** Fix first. **Kind:** interface.
- **Rules:** [PRD-1](../05-product-page.md), [PRD-4](../05-product-page.md)
- **Why it matters:** Someone who opens a link from WhatsApp sees a photograph and a price, and can't tell whether it is a saree, a dupatta or a fabric. The most important words on a page should be in its first screen.
- **In the old store:** On a 390 by 844 phone: the photograph, a two-line caption, View larger, then the bar "Add to bag, ₹7,499". The name starts under the bar. On a 768 by 1,024 tablet there is no bar, so name, price and button are all below the screen.
- **Change:** Name the piece in the bar's own line, which options and made-to-order pieces already use: buyBarLine ends `return { text: option ?`$\{title\}, $\{option\}`: title, tone: "muted" }`. Show the bar to 1,023 px too: `md:hidden` becomes `lg:hidden` on its track, with theme.css's 768 px rules for it moved the same way. A made-to-order piece keeps its terms in that line. The photograph and the page's order stay as the owner chose.
- **Drawings:** `AddRefusedPhone`, `CheckAgainPhone`, `MadeToOrderPhone`, `OptionWaitingPhone`, `PieceSideways`, `PieceTablet`, `SareePhone`, `SharePhone`, `SpectacleCasePhone`
- **How it was seen:** Checked twice. Checked again on the live store: at 390 px the name starts at 822 px and the bar at 768. At 768 px the name starts at 1,045 of 1,024 px.Live saree page. 390 by 844: name at 822 px, bar from 768 px. 360 by 740: 785 and 664. 320 by 640: 735 and 564. 768 by 1,024: name at 1,045 px, price 1,179, Add to bag 1,265, no bar. 820 by 1,180: Add to bag at 1,291. I put the name in the bar's line on the live page in my browser: the bar grows from 76 to 108 px, its height with an option today, and the name fits on one line at 390 px. The tablet half of the change is not tested.
- **Pages:** A piece's page. **Widths:** 320, 390, 768 px.
- **Old files:** `apps/storefront/src/app/products/[handle]/page.tsx:233`, `apps/storefront/src/lib/product.ts:257`, `apps/storefront/src/components/commerce/buy-bar.tsx:16`

## 16. On a narrow or much-enlarged screen, a photograph can't be zoomed with the keyboard

- **Priority:** Fix first. **Kind:** accessibility.
- **Rules:** [PRD-28](../05-product-page.md)
- **Why it matters:** A browser enlarged to 300% or 400% on a laptop gets this same narrow layout. A shopper with low sight who uses the keyboard then sees the piece at the size of a stamp, with no way to make it larger, while one mouse click zooms it. It breaks WCAG 2.1.1 (Keyboard).
- **In the old store:** Zoom out and Zoom in are `hidden md:inline-flex beside:inline-flex`, so below 768 px on an upright screen they are gone. ADR 0182 and DESIGN.md (Lightbox) decide this, since a phone pinches and double taps.
- **Change:** On both buttons `${lightboxZoom} inline-flex`, and `flex-wrap` on the row at line 265 so that Close goes under the photograph's place with the text at 200%. Update ADR 0182, DESIGN.md's Lightbox and the test at gallery-viewer.test.tsx:113 with it.
- **Drawings:** `FullScreenPhotoPhone`
- **How it was seen:** Checked twice. Checked again on the live store: at 320 px both zoom buttons are there but hidden, and at 1,440 px they show.At 320 by 200, which is a 1280 by 800 screen at 400%, the photograph is 80 by 64 px. Enter, Space, + and = on it do nothing; one mouse click makes it 160 by 128. The same at 320 by 568, 390 by 844 and 390 by 844 with the text at 200%. After tried in the page: the two buttons fit at 320 px (160 to 252 px, Close from 260 to 304), and Enter on Zoom in zooms. At 200% text Close ran off the screen (337 to 425 of 390 px) until the row could wrap, and then stood at 270 to 358.
- **Pages:** A piece's page, full-screen photograph. **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/components/piece/gallery-viewer.tsx:283`, `apps/storefront/src/components/piece/gallery-viewer.tsx:292`, `apps/storefront/src/components/piece/gallery-viewer.tsx:265`

## 17. When Add to bag is refused, the advice can't be followed

- **Priority:** Fix first. **Kind:** writing.
- **Rules:** [PRD-12](../05-product-page.md), [BAG-6](../10-bag-and-checkout.md), [CHK-25](../10-bag-and-checkout.md)
- **Why it matters:** The shopper is told to do something the page doesn't offer, so they are stuck. An error has to name the next step, and the step has to exist.
- **In the old store:** "We don't have that many of this piece. Try a smaller number." when the number is already 1 or there is no number at all, and "This piece is no longer available." with nothing after it
- **Change:** In addToBag, when one was asked for and the bag already holds the piece: "Your bag already holds every one we have. View your bag to check out." When it doesn't: "This piece has just sold. See the similar pieces below." And in place of UNAVAILABLE: "This piece is no longer for sale. See the similar pieces below." Keep the old sentence for a quantity over 1.
- **Drawings:** `AddRefusedPhone`
- **How it was seen:** Checked twice. Checked again: "Try a smaller number." shows with a quantity of 1.Storybook, Add to bag, Refused, at 390 px: the notice says "Try a smaller number" beside a quantity of 1. On the live store 65 of 72 pieces say "1 left in this batch", and quantityChoice draws no number for those (fewer than 2 can go in). addToBag passes the shared sentence on whatever was asked. The live refusal itself was not triggered, since that needs a press of Add to bag.
- **Pages:** A piece's page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `packages/shared/src/errors.ts:33`, `apps/storefront/src/lib/actions/bag.ts:128`, `apps/storefront/src/lib/actions/bag.ts:53`

## 57. A PIN code typed with a space loses its last digit

- **Priority:** Fix next. **Kind:** accessibility, interaction, interface.
- **Rules:** [DEL-1](../09-delivery.md)
- **Why it matters:** Indian addresses are often written "700 019". The shopper typed six digits and is told they didn't. A field should take the usual ways of writing its value.
- **In the old store:** `maxLength={6}`: "700 019" becomes "700 01", and Check answers "Enter all 6 digits of your PIN code".
- **Change:** `maxLength={7}`, and take the spaces out before the rule reads it: `field(formData, "pincode").replace(/\s/g, "")` in the action. The checkout's field takes the same two changes.
- **In the new store:** Spaces are taken out, and all six digits count.
- **How it was seen:** Delivery check story: I typed "700 019" key by key and the field held "700 01". The checkout's field has the same limit in its code; I didn't type there.
- **Pages:** A piece's page, Checkout, An address's form, Check your email (the code step), Confirm your email, Add an address, Check out. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/piece/delivery-check.tsx:169`, `apps/storefront/src/components/commerce/address-fields.tsx:40`, `apps/storefront/src/lib/actions/delivery-check.ts:38`, `apps/storefront/src/app/register/confirm/page.tsx:99`, `apps/storefront/src/app/register/confirm/page.tsx:102`, `apps/storefront/src/lib/actions/register.ts:172`

## 58. A phone shows two yellow Add to bag buttons at once, and for a reserved piece they say different things

- **Priority:** Fix next. **Kind:** colors, interface, layout.
- **Rules:** [PRD-4](../05-product-page.md)
- **Why it matters:** Two main buttons for one action make a shopper wonder which to press, and on a reserved piece one says "Add to bag" and the other "Temporarily reserved". The bag and the checkout already keep to one: "the summary's own Checkout gives way to" the bar (DESIGN.md, Buy bar). One main action to a screen.
- **In the old store:** The row's own large button and the bar's button are both drawn below 768 px.
- **Change:** Hide the row's button where the bar stands: className=\{`${ADD_BUTTON} max-md:hidden`\} in add-to-bag.tsx, the same on the row's View bag link and on reserved-row.tsx's row button. The quantity, the terms and the notices stay.
- **Drawings:** `AddRefusedPhone`, `CheckAgainPhone`, `MadeToOrderPhone`, `OptionWaitingPhone`, `PieceTablet`, `SareePhone`, `SharePhone`, `SpectacleCasePhone`
- **How it was seen:** Live at 390 by 844, scrolled 480 px: "Add to bag" and, 189 px under it, "Add to bag, ₹7,499", same size and colour. Both stand whole on the screen for about 650 px of scrolling. With the row's button hidden in the stories, everything under it moved up 64 px and the bar was unchanged. ADR 0080 doesn't weigh hiding it.
- **Pages:** A piece's page, A reserved piece's page. **Widths:** 320, 390, 640 px.
- **Old files:** `apps/storefront/src/components/commerce/add-to-bag.tsx:209`, `apps/storefront/src/components/piece/reserved-row.tsx:30`, `apps/storefront/src/components/commerce/add-to-bag.tsx:213`, `apps/storefront/src/components/commerce/add-to-bag.tsx:238`, `DESIGN.md:565`, `apps/storefront/src/components/commerce/add-to-bag.tsx:223`

## 59. On most laptops the buy column scrolls away and leaves half the page empty, with no Add to bag in sight

- **Priority:** Fix next. **Kind:** interface, layout.
- **Rules:** [PRD-2](../05-product-page.md), [PRD-4](../05-product-page.md)
- **Why it matters:** A shopper reading the description, the size and the care has nothing at their right but blank page, and has to scroll back up to buy. DESIGN.md says the buy column stays "in view while the gallery and the piece's record under it scroll"; on a laptop-height window it doesn't.
- **In the old store:** lg:\[@media(min-height:55.5rem)\]:sticky: the column stays in view only in a window at least 888 px tall.
- **Change:** Lower it to lg:\[@media(min-height:45rem)\]:sticky (720 px) for a plain piece, and keep 55.5rem while the column holds more: a choice of options, a reserved piece, or ordering paused.
- **In the new store:** When Add to bag leaves the screen, a slim bar with the piece's name and Add to bag comes up from the foot, on laptops too.
- **Drawings:** `PieceScrolled`
- **How it was seen:** Live saree page in a 1,440 by 789 window: the column is 494 px tall and ends 772 px down the page, and the right half is then blank to 1,762 px. Add to bag is gone after 525 px of scrolling, and from about 700 to 970 px nothing at all stands at the right. Made sticky in the page, it sat from 93 to 587 px, whole, with 202 px to spare. Across the stories the column is 493 to 605 px tall, and a delivery answer adds 78 px, so a plain piece with a two-line name needs at most 717 px.
- **Pages:** A piece's page. **Widths:** 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/products/[handle]/page.tsx:70`, `apps/storefront/src/app/products/[handle]/page.tsx:69`

## 60. Turning the phone sideways makes the photograph on the page smaller than it was upright

- **Priority:** Fix next. **Kind:** interface, layout.
- **Rules:** [PRD-3](../05-product-page.md)
- **Why it matters:** The cap was made for a tablet's tall screen. On a phone's short one it leaves a small picture alone at the left with three quarters of the row empty. Photographs sell the piece, so they should get the room there is.
- **In the old store:** sm:max-lg:max-w-\[calc(min(60svh,40rem)\*4/5)\]
- **Change:** sm:max-lg:max-w-\[calc(clamp(18rem,60svh,40rem)\*4/5)\], so the photograph is never less than 288 px tall. Only screens under 480 px tall change.
- **In the new store:** The photograph is never smaller than 288 px tall.
- **Drawings:** `PieceSideways`
- **How it was seen:** Live at 844 by 340: the photograph is 163 by 204 px, against 350 by 438 upright, and starts 286 px down, so 54 px of it show at first. With the floor tried in the page it is 230 by 288. The owner chose to keep the empty side at tablet sizes (ADR 0183); this leaves that choice alone.
- **Pages:** A piece's page. **Widths:** 640, 844 px.
- **Old files:** `apps/storefront/src/components/piece/piece-gallery.tsx:21`, `apps/storefront/src/components/commerce/buy-bar.tsx:16`

## 61. Check again gives no sign that it did anything

- **Priority:** Fix next. **Kind:** accessibility, interface.
- **Rules:** [FRM-69](../01-store-frame.md)
- **Why it matters:** The shopper is waiting for the last one and presses again and again, unsure whether the page heard. Someone with a screen reader hears nothing at all. DESIGN.md asks a button that is working to say so ("Adding", "Placing order").
- **In the old store:** A plain link to the page it is on. While it reads there is no change, and if the piece is still held only the minute in "Checked at 8:06 pm." can differ. The stock line is in no status region.
- **Change:** Give the link the sign the options have: a small client part with useLinkStatus whose words turn to "Checking", and wrap the stock line in `<div role="status">` so the answer is read out.
- **In the new store:** The link says "Checking", and the answer is read out.
- **Drawings:** `CheckAgainPhone`
- **How it was seen:** Reserved story: the stock line has no role=status or aria-live around it, and the page's two status regions are empty. The link has no waiting state in its code, and ADR 0159 keeps the loader away from a change within one page. I couldn't time a real press: no live piece was reserved.
- **Pages:** A reserved piece's page, A piece's page, reserved. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/products/[handle]/page.tsx:221`, `apps/storefront/src/components/piece/stock-line.tsx:41`, `apps/storefront/src/app/products/[handle]/page.tsx:209`, `apps/storefront/src/app/products/[handle]/page.tsx:210`

## 62. The words under the photograph are often untrue for the piece shown

- **Priority:** Fix next. **Kind:** interface, writing.
- **Rules:** [CAT-28](../02-products-and-admin.md), [PRD-9](../05-product-page.md)
- **Why it matters:** "You get exactly this one" is the best reason to buy a handmade piece, and the page says nearly the opposite. On a sold piece "Yours" promises something nobody can have.
- **In the old store:** "These photos show the batch. Yours is one of its near-identical pieces." on every small batch: with one photograph, with one piece left, and when it is sold. A photograph that is cut at its sides says "The whole piece." or "This photo shows the full set."
- **Change:** Use the batch words only while two or more can be bought, and shorten them so they share View larger's row: "Yours is one of this batch." Otherwise use the shot's own words. Change "The whole piece." to "The main photo." and end the set's line "View larger to see the full set." In Admin, mark a piece that was made only once as One of a kind, which already says "The piece in the photos is the one you get."
- **Drawings:** `AddRefusedPhone`, `BagAddedLaptop`, `BagAddedPhone`, `CheckAgainPhone`, `FullScreenPhotoLaptop`, `FullScreenPhotoPhone`, `HairPinLaptop`, `MadeToOrderPhone`, `OptionWaitingPhone`, `SareeLaptop`, `SareePhone`, `ShareCopiedLaptop`, `ShareMenuLaptop`, `SharePhone`, `SoldPieceLaptop`, `SoldPiecePhone`, `SpectacleCaseLaptop`, `SpectacleCasePhone`
- **How it was seen:** Live: all 72 pieces for sale carry the batch words. 65 of them say "1 left in this batch", and 28 have a single photograph. The sold diary carries them too. The Sold story's turtle, cut at its head and tail, says "The whole piece.", and the Assorted Design story's fans are cut at both sides under "the full set". I didn't see those last two on the live pages, whose captions are all the batch's. With the shorter words in the live page, View larger moved up beside them, 48 px higher at 390 px.
- **Pages:** A piece's page, A sold piece's page, The full-screen photograph, Home. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/product.ts:369`, `apps/storefront/src/lib/product.ts:380`, `apps/storefront/src/lib/product.ts:386`, `apps/storefront/src/lib/product.ts:421`, `apps/storefront/src/lib/product.ts:387`, `apps/storefront/src/lib/piece.ts:188`, `apps/storefront/content/home.md:13`

## 63. On a phone, a sold piece looks as if it is for sale until you scroll

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [PRD-31](../05-product-page.md)
- **Why it matters:** About 135 live pieces can't be bought today, and old links and shared photographs lead to them. The shopper learns it only after a scroll, and the way on is further down still. Available and reserved pieces already say how they stand in the bar.
- **In the old store:** The first screen holds the photograph, "Yours is one of its near-identical pieces.", View larger and the name. "Sold out" and "See more Kantha" are below it. sold-note.tsx says a visitor "finds a way on in the first screen".
- **Change:** Give a sold piece the bar that a reserved one has: `<BuyBar kind="piece-line">` with the stock line's words ("Sold out", or "This piece has found a home") over an outline link, `rowButton("outline")`, "See more Kantha". DESIGN.md's "a sold piece has none" changes with it.
- **Drawings:** `AddRefusedPhone`, `SoldPiecePhone`
- **How it was seen:** Live, /products/sky-blue-floral-diary at 390 by 844: name at 791 px, "Sold out" at 921 px, "See more Kantha" at 1,057 px. I drew the proposed bar on the live page in my browser: it takes 108 px from 736 px, and both are in the first screen. The 135 is worked out: the earlier report counted 207 live pieces, and the sitemap lists the 72 that can be bought.
- **Pages:** A sold piece's page. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/app/products/[handle]/page.tsx:183`, `apps/storefront/src/components/piece/sold-note.tsx:9`, `apps/storefront/src/components/commerce/buy-bar.tsx:29`

## 64. The number a shopper chooses is left out of the phone's button and lost after a refusal

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [PRD-15](../05-product-page.md), [PRD-16](../05-product-page.md)
- **Why it matters:** The price on the button isn't what the press costs, and the advice after a refusal can't be followed, since no number is smaller than 1.
- **In the old store:** With 3 chosen, the bar says "Add to bag, ₹750" and adds three. After any answer the number goes back to 1, so "We don't have that many of this piece. Try a smaller number." stands beside a 1.
- **Change:** In the bar: `quantity > 1 ?`Add $\{quantity\} to bag`:`Add to bag, $\{price\}\``. Keep the number after a refusal, and start again at 1 only after an add that worked (`answer?.ok\`).
- **Drawings:** `SpectacleCasePhone`
- **How it was seen:** Stories With A Quantity and Refused at 390 px. With 3 in the stepper the bar reads "Add to bag, ₹750", where three cost ₹2,250. Refused steps to 2 and presses: the stepper then reads 1 beside "Try a smaller number." On the live store 7 of the 72 pieces for sale have more than one.
- **Pages:** A piece's page. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/components/commerce/add-to-bag.tsx:114`, `apps/storefront/src/components/commerce/add-to-bag.tsx:247`

## 65. A pressed option looks chosen before Add to bag knows about it

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [PRD-32](../05-product-page.md)
- **Why it matters:** On a slow phone line a shopper taps "Included", sees it chosen, presses Add to bag and gets the saree without its blouse piece, at the other price. A chosen look has to mean chosen.
- **In the old store:** OptionPending gives the pressed pill the chosen look at once. The form's `<input type="hidden" name="variant">` keeps the old option until the server has answered, and Add to bag stays live.
- **Change:** Mark the pending span `data-option-pending`, and in AddToBag's onSubmit stop a press while one is there: `if (pending || document.querySelector("[data-option-pending]")) { event.preventDefault(); return }`, with both buttons `aria-busy` for that moment.
- **In the new store:** Add to bag waits until the pressed option has arrived, so the bag gets what the shopper sees.
- **Drawings:** `OptionWaitingPhone`, `Buttons`
- **How it was seen:** Read in the code: useLinkStatus stays inside the link, and AddToBag gets variantId only from the server's page. The Pressed story draws the chosen look with no tick. No piece for sale has an option today, so I couldn't press one on the live store.This one was read in the code. Nobody has seen it on a page.
- **Pages:** A piece's page, with a choice. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/piece/option-pending.tsx:17`, `apps/storefront/src/components/piece/option-picker.tsx:75`, `apps/storefront/src/components/commerce/add-to-bag.tsx:162`

## 66. Press Enter on a wrong PIN code, and a screen reader hears nothing

- **Priority:** Fix next. **Kind:** accessibility.
- **Rules:** [FRM-69](../01-store-frame.md)
- **Why it matters:** The shopper hears "Checking delivery" and then silence, and doesn't know the code was refused or why. It breaks WCAG 4.1.3 (Status Messages); the other answers of the same check are all said.
- **In the old store:** \{invalid ? \<p id=\{`${id}-error`\} …\>…\</p\> : null\} stands above \<div role="status"\>, and the page relies on moving the focus back to the field to have it read. After Enter, or Go on a phone's keyboard, the focus never left the field, so nothing moves.
- **Change:** Move that \<p\> inside the \<div role="status" aria-atomic="true"\>, before \<Answer\>, without its own mt-3. The field keeps pointing at it with aria-describedby.
- **In the new store:** The answer stands beside its field and is read out.
- **Drawings:** `PieceLargeText`
- **How it was seen:** In Storybook, story wrong-pin at 390, with every focus move and live-region change logged. Enter in the field: "Checking delivery to 12345", then the region is emptied, and no focus move. Press Check instead: the same, then the focus moves to the field. Can't deliver, delivers and no answer each put their words in the region.
- **Pages:** A piece's page, delivery check. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/piece/delivery-check.tsx:183`, `apps/storefront/src/components/piece/delivery-check.tsx:192`

## 67. Outline buttons on a beige panel don't change when you point at them or press them

- **Priority:** Fix next. **Kind:** colors.
- **Rules:** [FRM-52](../01-store-frame.md)
- **Why it matters:** Every other button answers the pointer, so these feel dead, most of all Check on a phone, where a press shows no colour. DESIGN.md says a hover and a press change the colour; here the wash is the ground's own colour.
- **In the old store:** `outline` washes `hover:bg-khadi active:bg-khadi`, and these four buttons stand on a `bg-khadi` panel: Check, WhatsApp us, Email us and Call us.
- **Change:** Add a variant beside `outline` in button-variants.ts for a khadi panel, the same but with `hover:bg-cotton active:bg-cotton`, and use it in those two files. Say so in DESIGN.md's Outline line.
- **In the new store:** On beige, an outline button turns cotton under the pointer and when it is pressed.
- **How it was seen:** Pixels read inside each button at rest, under the pointer and, for Check, held down: 244,233,214 every time, a contrast of 1:1 between the states. With the cotton wash set in the page, WhatsApp us turned 255,251,244 under the pointer (hover-khadi-help-after.jpg).
- **Pages:** A piece's page (delivery check), Help and contact. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/ui/button-variants.ts:32`, `apps/storefront/src/components/piece/delivery-check.tsx:77`, `apps/storefront/src/components/information/help-page.tsx:77`, `DESIGN.md:663`

## 68. On a phone held sideways, the full-screen photograph can shrink to a stamp

- **Priority:** Fix next. **Kind:** layout.
- **Rules:** [PRD-28](../05-product-page.md)
- **Why it matters:** People turn the phone to see a photograph larger. When the browser's address bar leaves less than 320 px of height, the controls go back over and under the photograph and take almost half of that height. The wide layout still fits there, so it should hold until it breaks.
- **In the old store:** beside: (min-width: 35rem) and (min-height: 20rem) and (min-aspect-ratio: 6/5)
- **Change:** min-height: 16rem in both places (theme.css's beside and the viewer's SIZES), and the 20rem in DESIGN.md's Lightbox line.
- **In the new store:** The controls stand beside the photograph, and it takes the whole height of the screen.
- **How it was seen:** Lightbox story: at 844 by 340 the photograph is 425 by 340 px, half the screen; at 800 by 300 it is 205 by 164, 14 percent. With the query lowered in the page it is 375 by 300 at 800 by 300, 47 percent, and at 640 by 256 the place, the arrows, the zoom, Close and a four-line caption still stood clear of each other. ADR 0182 gives no reason for 20rem.
- **Pages:** The full-screen photographs. **Widths:** 640, 667, 800 px.
- **Old files:** `apps/storefront/src/app/theme.css:205`, `apps/storefront/src/components/piece/gallery-viewer.tsx:29`

## 69. With large text the buy bar grows over 41 percent of a phone's screen and breaks the price in two

- **Priority:** Fix next. **Kind:** layout.
- **Rules:** [FRM-17](../01-store-frame.md)
- **Why it matters:** A price that reads "₹3,80" over "0" is a wrong price at a glance, and the bar hides the page the shopper is reading. Let the padding give way before the words do.
- **In the old store:** className=\{`${ADD_BUTTON} tabular-nums`\}: the large button's px-8 doubles to 64 px a side, so its words get 93 px.
- **Change:** className=\{`${ADD_BUTTON} ${phoneInset6} tabular-nums`\}, one of the insets lib/layout.ts keeps for "a large button's inside", as the large buttons of the bag, About and the orders already take.
- **In the new store:** The bar keeps to the piece's name and one button, and a price never breaks in two.
- **Drawings:** `PieceLargeText`
- **How it was seen:** With a choice, text at 200%, 360 by 740: the bar is 305 px tall and its button takes four lines, "Add to / bag, / ₹3,80 / 0". With the inset tried in the page it is 225 px, 30 percent, in two lines: "Add to bag, / ₹3,800". At 390 px it goes from 265 to 225.
- **Pages:** A piece's page. **Widths:** 360, 390 px.
- **Old files:** `apps/storefront/src/components/commerce/add-to-bag.tsx:238`, `apps/storefront/src/components/piece/reserved-row.tsx:41`

## 70. A piece's page never says that delivery costs ₹99

- **Priority:** Fix next. **Kind:** writing.
- **Rules:** [PRD-33](../05-product-page.md)
- **Why it matters:** The hair pin really costs ₹248, and the shopper finds out only after adding it. A cost met late is a common reason to leave. A fact that decides the purchase belongs beside the button.
- **In the old store:** Under Add to bag on a ₹149 hair pin: "Cash on delivery available. Return it within 7 days…" The row called "Delivery and returns" gives returns, cash and cancelling, and no price of delivery.
- **Change:** Start the service line with the fee from the business record: "Delivery ₹99, free from ₹1,500. Cash on delivery available. Return it within 7 days of delivery and we'll pick it up free." For a piece of ₹1,500 or more: "Free delivery." Open the Delivery and returns row with the same sentence.
- **Drawings:** `AddRefusedPhone`, `CheckAgainPhone`, `HairPinLaptop`, `MadeToOrderPhone`, `OptionWaitingPhone`, `SareeLaptop`, `SareePhone`, `ShareCopiedLaptop`, `ShareMenuLaptop`, `SharePhone`, `SoldPieceLaptop`, `SoldPiecePhone`, `SpectacleCaseLaptop`, `SpectacleCasePhone`
- **How it was seen:** Live: 59 of 72 pieces cost less than ₹1,500. The hair pin's page holds "₹99", "delivery fee" and "Free delivery" 0 times in its main part, with every row open. The bar at the top says "Free delivery from ₹1,500", and never the fee below it. Only Help and the delivery policy name ₹99. The new line, tried live at 390 px, still takes two lines.
- **Pages:** A piece's page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/product.ts:241`, `apps/storefront/src/components/piece/piece-record.tsx:60`

## 71. Help says each piece's page tells when it leaves, and none does

- **Priority:** Fix next. **Kind:** writing.
- **Rules:** [PRD-7](../05-product-page.md)
- **Why it matters:** Someone buying a gift is sent from Help to the page, and the page has no answer. A promise in one place must be kept in the other.
- **In the old store:** Help and the delivery policy: "Each piece's page says when it leaves us." The page says nothing when its days aren't filled in.
- **Change:** Fill in Dispatch days for the live pieces, which brings back "Ready to ship. Leaves within 2 days." For a piece in stock without them, dispatchLine answers "Ready to ship. Enter your PIN code to see when it reaches you." instead of null.
- **Drawings:** `DeliveryLaptop`, `DeliveryPhone`, `HairPinLaptop`, `HelpLaptop`, `HelpPhone`, `SareeLaptop`, `SareePhone`, `ShareCopiedLaptop`, `ShareMenuLaptop`, `SharePhone`, `SpectacleCaseLaptop`, `SpectacleCasePhone`
- **How it was seen:** Read on all 72 live pieces: 0 have the dispatch line. dispatchLine returns null when dispatch\_days\_max is null, and the publish gate asks for the days only on a made-to-order piece. Storybook's small batch, which has its days, shows "Ready to ship. Leaves within 2 days."
- **Pages:** A piece's page, Help, Delivery and returns. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/product.ts:200`, `apps/storefront/content/help.md:19`, `apps/storefront/content/policies/delivery-and-returns.md:17`

## 72. A made-to-order piece says it can never be returned, though a damaged one can

- **Priority:** Fix next. **Kind:** writing.
- **Rules:** [PRD-34](../05-product-page.md)
- **Why it matters:** Someone whose ₹6,800 bedspread arrives torn would think they have lost the money. The page must not take away what the policy gives.
- **In the old store:** "Made to order: no returns, no cash on delivery." and "You can't return this piece (made to order)."
- **Change:** "Made to order: no returns for a change of mind, no cash on delivery." and, in the row, "You can't return this piece for a change of mind (made to order). If it arrives damaged or wrong, write to us within 7 days and we'll take it back."
- **Drawings:** `MadeToOrderPhone`
- **How it was seen:** Storybook, piece page, Made to order, at 390 px. Help says a damaged or wrong piece "always can" come back, and the policy takes back a damaged, wrong or late one within 7 days. None of the 72 live pieces is made to order today.
- **Pages:** A piece's page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/product.ts:233`, `apps/storefront/src/lib/product.ts:243`

## 227. On a slow line, pressing a photograph shows nothing at first, then a black screen

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [PRD-30](../05-product-page.md)
- **Why it matters:** The shopper asked to see the piece closer and gets a black screen with two arrows, so the store looks broken at the moment they are most interested. A press should answer at once, and what is already on the page should never be thrown away to wait for a better copy.
- **In the old store:** The press waits for the viewer's script (`setOpen(await viewer.fetch())`) with no sign that it was taken. On a laptop the viewer then asks for a wider file and draws plain kajal until it comes, though the page already holds a good copy of the same photograph.
- **Change:** Two small changes. (1) In gallery-viewer.tsx, put the file the gallery already shows under the wider one, until that one paints. `Photograph` takes an `under` address and sets it on the lightbox's img: `style={{ backgroundImage:`url("$\{under\}")`, backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" }}`, where `under` is the gallery img's `currentSrc`, read on the press. (2) In use-lightbox.tsx, call `viewer.warm()` once the page is idle (`requestIdleCallback`, skipped when `navigator.connection?.saveData` is on), so a phone, which never points before it presses, has the script by the time of the tap.
- **In the new store:** The photograph already on the page opens large at once, and the sharp one takes its place.
- **Drawings:** `Gallery`
- **How it was seen:** Live store, a bangle set with two photographs, on a line slowed to 1.6 Mbps with 150 ms of delay. Laptop at 1,440 px on a sharp screen: the viewer opened after 0.8 s, the 1,600 px file came at 2.2 s, and the screen between was black. Phone at 390 px: the photograph was there as the viewer opened, but the tap showed nothing for 0.4 to 1.3 s in five tries and 2.8 s in a sixth. With no slowing, five taps took 0.1 to 1.6 s. In two other slowed tries nothing opened in 5.7 s and in 15 s, and I did not find out why. Tried change 1 in the page: at the same moment the photograph is there whole (right-hand picture). Change 2 is not tried. It costs about 40 KB after the page has loaded, for shoppers who may never open a photograph, and goes against ADR 0069's "fetched at the first reach".
- **Pages:** A piece's page. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/piece/use-lightbox.tsx:41`, `apps/storefront/src/components/piece/use-lightbox.tsx:10`, `apps/storefront/src/components/piece/gallery-viewer.tsx:351`

## 228. Double-clicking a photograph opens it already zoomed in, so the whole piece is never seen

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [PRD-29](../05-product-page.md)
- **Why it matters:** Many people double-click pictures, and more so on a computer. They ask for the whole photograph and get a close-up with its edges cut off. A control should survive a quick second press.
- **In the old store:** The viewer takes presses from its first frame. The first click opens it, and the second lands on the photograph inside, which zooms to twice. Inside the viewer a double-click zooms in and straight out again, so it seems to do nothing.
- **Change:** In gallery-viewer.tsx: `onClick`: `if (mouse && !dragged && event.detail < 2) zoomTo(…)`, since the browser counts the second click of a pair as 2 even when it lands on something new. For a double tap, let the photograph answer only once the viewer has opened: `onOpenChangeComplete={setOpened}` on the Dialog, as bag-drawer.tsx does, and `if (opened && !press.current.mouse) zoomTo(…)` in `onDoubleClick`.
- **In the new store:** The first press opens. The second press of a pair does nothing, so the whole piece is seen.
- **Drawings:** `Gallery`
- **How it was seen:** Storybook, the gallery of three photographs, viewer's script already there. Two clicks 90, 150, 250 and 400 ms apart all ended on "Photo 1 of 3, zoomed", as did a double tap at 390 px with 150 ms between. Inside the viewer a double-click took the photograph from 1,136 px wide to 1,800 and back to 1,136 in 150 ms. Tried the fix by changing the built file on its way into the browser: a double-click and a double tap on the gallery open the photograph whole, a double-click inside zooms in and stays, and one more click zooms out.
- **Pages:** A piece's page. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/piece/gallery-viewer.tsx:201`, `apps/storefront/src/components/piece/gallery-viewer.tsx:205`

## 229. On a phone, a tiny pinch locks the full-screen photograph, and swiping to the next one stops working

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [PRD-29](../05-product-page.md)
- **Why it matters:** Two fingers brush the screen, the photograph looks the same, and swiping no longer moves it. A phone shows no zoom buttons, so nothing says that it is zoomed or how to get out. Phones' own photo viewers spring back from a small pinch, so shoppers expect it.
- **In the old store:** Any size over 1 counts as zoomed: the row stops swiping, and the dots and the caption go. A pinch that ends at 1.04 times stays there.
- **Change:** When the fingers lift, a photograph less than 1.15 times its whole size goes back to whole. In `onTouch`'s first branch, before `pinch.current = null`: `if (pinch.current && event.type !== "touchstart" && level > 1 && level < 1.15) zoomTo(1)`.
- **In the new store:** A photograph pinched less than 1.15 times settles back to whole, and swiping works.
- **How it was seen:** Storybook at 390 px with touch. Fingers moved from 200 to 208 px apart: the photograph went from 390 to 406 px wide, its name became "Photo 1 of 3, zoomed", the dots and the caption went, and two swipes left it on photo 1. Tried the fix in the browser: the same nudge returns to whole, the next swipe reaches photo 2, and a real pinch still zooms (390 to 780 px).
- **Pages:** A piece's page. **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/components/piece/gallery-viewer.tsx:220`, `apps/storefront/src/components/piece/gallery-viewer.tsx:324`

## 230. Closing the full-screen photograph puts the shopper back on the first photograph, not the one they were looking at

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [PRD-18](../05-product-page.md)
- **Why it matters:** The shopper finds the photograph they wanted, closes it to read on or buy, and the page shows another. It has to be found again. A thing should go back to where it was left. The dots, the thumbnails and the caption then mark the wrong photograph too.
- **In the old store:** The gallery tells the viewer where to start (`start`), and the viewer tells the gallery nothing back.
- **Change:** Let the gallery follow. `GalleryViewer` takes `onShow?: (slide: number) => void`, and its Lightbox calls it in an effect as `track.shown` changes. gallery-track.tsx passes its own `show` through: `useLightbox(photos, title, show)`. The gallery moves behind the black screen, so nobody sees it move.
- **In the new store:** The page's gallery moves to the photograph the shopper was looking at.
- **Drawings:** `Gallery`
- **How it was seen:** Storybook at 1,440 px: opened on photo 1, pressed the right arrow twice, closed with Escape: the gallery stood on photo 1 with the first thumbnail ringed. Tried the result by moving the row to photo 3 behind the open viewer: after Escape the gallery, its thumbnail and its status said photo 3, and the focus went back without scrolling the row, whether it was opened from the photograph or from View larger. The prop adds a few bytes to the page's first script, so run the weight check.
- **Pages:** A piece's page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/piece/use-lightbox.tsx:63`, `apps/storefront/src/components/piece/gallery-track.tsx:37`

## 255. On a laptop, a piece with one photograph shows it a third larger than a piece with several, and without the row of small photographs

- **Priority:** Fix next. **Kind:** layout.
- **Rules:** [PRD-27](../05-product-page.md)
- **In the old store:** One photograph: 644 by 805 px from x 64. Several: 558 by 698 px from x 150 beside the thumbnails. 28 of 72 live pieces have one (piece-gallery.tsx, SIZES\_ALONE).
- **Change:** One frame for every piece: the thumbnails column always stands, with the one photograph as its one, ringed thumbnail.
- **Drawings:** `HairPinLaptop`, `SareeLaptop`, `ShareCopiedLaptop`, `ShareMenuLaptop`, `SoldPieceLaptop`, `SpectacleCaseLaptop`
- **Pages:** A piece’s page. **Widths:** 1024 px and up.

## 153. The photo counter in the full-screen gallery jumps sideways as you move from photo to photo

- **Priority:** Polish. **Kind:** typography.
- **Rules:** [FRM-59](../01-store-frame.md)
- **Why it matters:** "of 3" moves each time the first number changes, a small twitch in a corner that should stand still. A number that changes in place needs digits of one width.
- **In the old store:** className="text-small font-medium text-jute"
- **Change:** className="text-small font-medium text-jute tabular-nums"
- **In the new store:** The counter's digits all have one width, so it stands still.
- **Drawings:** `Gallery`
- **How it was seen:** Storybook, first of three photographs at 1,440 px: 'of 3' starts at 42.64 px on photo 1 and 46.42 px on photo 2, a jump of 3.8 px. With tabular-nums, tried in the page, it starts at 46.86 px on both.
- **Pages:** A piece's page. **Widths:** 1440 px.
- **Old files:** `apps/storefront/src/components/piece/gallery-viewer.tsx:268`

## 154. In high-contrast mode the gallery's dots vanish, and every thumbnail looks chosen

- **Priority:** Polish. **Kind:** accessibility.
- **Rules:** [FRM-57](../01-store-frame.md), [PRD-19](../05-product-page.md)
- **Why it matters:** A shopper who needs strong contrast can't see how many photographs there are or which one is shown. No WCAG criterion covers this mode, so it is advice; the dots are their buttons' only mark.
- **In the old store:** The dots are only a background colour, bg-kajal and bg-sutli, which high-contrast mode repaints as the page's own. An unchosen thumbnail has border-transparent, which that mode draws.
- **Change:** Add forced-colors:bg-\[ButtonText\] to both dots, and forced-colors:border-\[Canvas\] to a thumbnail that isn't shown.
- **In the new store:** The dot and the thumbnail being shown keep their mark in high contrast.
- **How it was seen:** Chromium with forced colours: at 390 each dot is drawn white on white and the row under the photograph is empty; at 768 all three thumbnails have the same 2 px black border. With the dots' After put into the page the pill and both dots show. The thumbnails' After wasn't tried. The earlier report has the thumbnails, not the dots.
- **Pages:** A piece's page, gallery and full-screen photograph. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/piece/dot-pager.tsx:56`, `apps/storefront/src/components/piece/dot-pager.tsx:57`, `apps/storefront/src/components/piece/gallery-track.tsx:50`

## 155. Zooming a photograph says nothing to a screen reader

- **Priority:** Polish. **Kind:** accessibility.
- **Rules:** [PRD-28](../05-product-page.md)
- **Why it matters:** Many people with low sight use a screen reader and zoom together. They press Zoom in and get no answer that it worked. WCAG 4.1.3 asks for one.
- **In the old store:** The status says only the place, "Photo 1 of 3". "Zoomed" is added to the photograph's own name, while the focus is on Zoom in.
- **Change:** In the same status, after the place: \{zoomed ? \<span className="sr-only"\>, zoomed \{Math.round(level \* 10) / 10\} times\</span\> : null\}. A piece with one photograph has no such line, so it needs the status without the visible place.
- **In the new store:** It is said: "zoomed 2 times".
- **How it was seen:** At 1440, Enter on Zoom in: the photograph's name became "Photo 1 of 3, zoomed", the focus stayed on Zoom in, and the status still read "Photo 1 of 3".
- **Pages:** A piece's page, full-screen photograph. **Widths:** 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/piece/gallery-viewer.tsx:268`

## 156. On a tablet, Delivery and returns and Seller details run far past the column above them

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-62](../01-store-frame.md)
- **Why it matters:** The plus that opens a row stands far from its words and lines up with nothing else in the column. Things in one column should share their edges, and on a sold piece's page the same two rows already do.
- **In the old store:** const RECORD\_CELL = "mt-8 lg:col-span-6 lg:row-start-2"
- **Change:** const RECORD\_CELL = "mt-8 max-w-measure lg:col-span-6 lg:row-start-2 lg:max-w-none"
- **In the new store:** On a tablet the facts and the folds share one column width.
- **Drawings:** `PieceTablet`
- **How it was seen:** At 900 px the button, the delivery check and the description are 640 px wide, and the two rows 836, so the plus is 196 px further right (64 px at 768). On the Sold story the rows are 640 px at both widths. Tested: with the limit the rows are 640 px.
- **Pages:** A piece's page. **Widths:** 768, 900 px.
- **Old files:** `apps/storefront/src/app/products/[handle]/page.tsx:59`

## 245. A click on the black beside a full-screen photograph zooms in, where everywhere else it closes

- **Priority:** Polish. **Kind:** interaction.
- **Rules:** [PRD-18](../05-product-page.md)
- **Why it matters:** In the menu, the bag panel, the filters and Shop by type, a press on the dark part closes what is open. Here the same press does the opposite: the photograph grows to twice its size round a point that isn't on it.
- **In the old store:** The whole slide takes the click, its black sides included, and shows the zoom-in cursor over them.
- **Change:** In `onClick`, when the photograph is whole, work out its drawn box with `wholeInside`, as `zoomTo` does. A click outside it closes the viewer, and a click on it zooms as now. Move `cursor-zoom-in` from the slide to the img. Leave touch as it is, since a thumb rests on the black of a phone.
- **In the new store:** A click beside the photograph closes, as it does everywhere else.
- **Drawings:** `Gallery`
- **How it was seen:** Storybook at 1,440 px: the photograph's box starts at 152 px, but the drawn photograph is 900 px wide and starts at 270 px. A click at 200, 300, on the black, took it to 1,800 px wide, "Photo 1 of 3, zoomed". The Close button at the top right is the only pointer's way out. Not tried in the page.
- **Pages:** A piece's page. **Widths:** 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/piece/gallery-viewer.tsx:201`, `apps/storefront/src/components/piece/gallery-viewer.tsx:343`

## 246. Choosing an option makes the pills jump sideways, the one just pressed included

- **Priority:** Polish. **Kind:** interaction.
- **Rules:** [PRD-32](../05-product-page.md)
- **Why it matters:** The pill moves out from under the finger when the stall's answer comes, a moment after the press, so a second press can land on its neighbour. Nothing a person has just pressed should move.
- **In the old store:** Every pill has `px-4`. The chosen one gains a 16 px tick, an 8 px gap and heavier words, so it grows, and the one it replaces shrinks.
- **Change:** Give the others the tick's room at rest: take `px-4` out of `CHIP`, and use `px-7` on a pill that isn't chosen (28 px each side) and `px-4` on the chosen one. Both then hold 56 px beside the words. Each pill is 24 px wider, so a long row may wrap sooner.
- **In the new store:** Every option keeps room for its tick, so choosing one moves nothing.
- **Drawings:** `OptionWaitingPhone`, `Fields`
- **How it was seen:** Storybook, the saree with a choice at 320 and 390 px: choosing Included moves it from 175 to 148 px, 27 px to the left, and it grows from 92 to 118 px. In a made-up Red and Blue pair, Blue moves 25 px. Tried `px-7` in the page: Included moves 3 px, and both pills still fit one line at 320 px.
- **Pages:** A piece's page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/piece/option-picker.tsx:20`, `apps/storefront/src/components/piece/option-picker.tsx:61`, `apps/storefront/src/components/piece/option-picker.tsx:65`

## 247. Pressing plus twice quickly on an iPhone can zoom the page instead of adding two

- **Priority:** Polish. **Kind:** interaction.
- **Rules:** [BAG-4](../10-bag-and-checkout.md)
- **Why it matters:** Plus and minus are the only controls in the store made to be pressed several times in a row. An iPhone can read two quick taps as "zoom in here", and the page jumps while the shopper is counting. The store already guards the gallery against it, so this is one thing done two ways.
- **In the old store:** `stepButton` leaves the phone's double-tap zoom on. The gallery's dots, thumbnails and row all turn it off with `touch-manipulation`.
- **Change:** Add `touch-manipulation` to `stepButton`, which the piece's page and the bag both use.
- **In the new store:** A quick double tap on plus adds two and never zooms the page.
- **How it was seen:** The browser reads `touch-action: auto` on plus at 320 and 390 px, against `manipulation` on the dots and thumbnails. In Chrome with touch, three quick taps counted every one and stopped at the limit, and Add to bag stayed where it was. No iPhone was at hand, so the zoom itself was not seen.This one was read in the code. Nobody has seen it on a page.
- **Pages:** A piece's page, Bag. **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/components/ui/button-variants.ts:127`, `apps/storefront/src/components/piece/dot-pager.tsx:11`, `apps/storefront/src/components/piece/gallery-track.tsx:49`
