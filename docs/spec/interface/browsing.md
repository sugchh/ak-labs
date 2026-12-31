# Interface gaps: Browsing the shop

The 33 gaps on these pages, from the review of the old store's interface on 31 December 2026, the first to fix first. [The index](../interface.md) says how to read them.

## 29. On a phone held sideways with large text, the Sort and Filters sheets hide their last buttons and can't be scrolled

- **Priority:** Fix first. **Kind:** accessibility, layout.
- **Rules:** [FRM-67](../01-store-frame.md)
- **Why it matters:** A shopper who reads with large text and turns the phone sideways can't choose "Price, high to low", and in Filters sees neither a checkbox nor the "Show" button. Nothing on the screen says that anything is missing. Rule: never park a critical action where resizing or zoom clips it.
- **In the old store:** The bottom sheet is at most 85% of the screen tall (max-h-\[85dvh\]) with no overflow rule. The sort sheet has no scrolling part at all. The filter sheet scrolls only its rows, and its title row and footer (both shrink-0) take the whole sheet on a short screen.
- **Change:** sheet.tsx:52, side bottom: add "overflow-y-auto overscroll-contain". filter-sheet.tsx:132: add "\[@media(height\<30em)\]:flex-none". filter-sheet.tsx:148: add "\[@media(height\<30em)\]:flex-none \[@media(height\<30em)\]:overflow-visible". On a short screen the whole sheet then scrolls as one.
- **In the new store:** The sheets scroll, and their last buttons can always be reached.
- **Drawings:** `FiltersSideways`
- **How it was seen:** 844 x 390 at 200% text, live store and Storybook: the sort sheet is 332 px tall and holds 546 px. "Price, high to low" starts at 446 px, under the 390 px screen; the wheel moves nothing, and Tab puts the focus on it off screen. In the filter sheet with a filter on, the rows get 72 px, all of it padding and the group names, and "Show 14 pieces" starts at 431 px, 0 px of it seen. At 320 x 256 with ordinary text (a 1,280 x 1,024 screen zoomed to 400%) "Price, high to low" shows 24 of its 56 px. At 150% text sideways it shows 41 of 84 px. Tested the After in the page: both sheets scroll to their last button, at 844 x 390 with 200% text and, for Filters, at 320 x 256. Shop by type already scrolls and passed.
- **Pages:** All pieces, Filters on, One type, Textiles, Home and living, Jewellery, One batch, The four kinds of piece, Search results, A craft's page. **Widths:** 320, 740, 844 px.
- **Old files:** `apps/storefront/src/components/ui/sheet.tsx:52`, `apps/storefront/src/components/listing/sort-picker.tsx:53`, `apps/storefront/src/components/listing/filter-sheet.tsx:132`, `apps/storefront/src/components/listing/filter-sheet.tsx:148`, `apps/storefront/src/components/listing/filter-sheet.tsx:166`

## 30. On many phones the filter sheet looks finished after the item types, and nobody can see that Craft and Price are below

- **Priority:** Fix first. **Kind:** interface.
- **Rules:** [LST-40](../04-listings-and-search.md)
- **Why it matters:** A shopper with ₹1,000 to spend opens Filters, sees only item types and a yellow button, and never learns that they can filter by price. The rule: content past a scroll edge needs a visible cue.
- **In the old store:** The sheet's body scrolls (`overflow-y-auto`), and nothing marks its foot. At 360 by 640 it ends in blank space after "Show 2 more".
- **Change:** Give that body a wash at its foot that goes once the end is reached, with no script. Add to its classes: `[background:linear-gradient(var(--color-cotton),var(--color-cotton))_bottom/100%_2.5rem_no-repeat_local,linear-gradient(transparent,var(--color-sutli))_bottom/100%_1.5rem_no-repeat_scroll]`.
- **Drawings:** `FiltersPhone`
- **How it was seen:** Checked twice. Checked again on the live store at 360 by 640: the sheet shows 380 of its 780 px, with Craft and Price below.Live /shop, sheet opened and measured. At 360x640 the body shows 380 of 780 px: Craft and Price are both out of view and what shows ends in blank space. At 320x568 it ends exactly under Dupatta, with "Show 2 more", Craft and Price hidden. At 412x800 it ends exactly under Kantha, with Price hidden. No scrollbar shows. At 390x844 the word PRICE peeks out by luck. I tried the fix in the page at 360x640: the wash showed at the foot and was gone at the end of the scroll. At 768x1024 and 1366x768 all three groups fit.
- **Pages:** All pieces, Textiles, Home and living, Jewellery, Search results, A craft's page. **Widths:** 320, 360, 412 px.
- **Old files:** `apps/storefront/src/components/listing/filter-sheet.tsx:148`

## 31. The filter sheet says there are 0 Dokra pieces when there are 43, and won't let the shopper tick it

- **Priority:** Fix first. **Kind:** interface.
- **Rules:** [LST-1](../04-listings-and-search.md)
- **Why it matters:** A shopper opens the sarees by their tile. To change to a Dokra piece they untick Saree, and Dokra stays grey with a 0, so the store seems to have none. The other way round, the sheet offers "Dokra 43" beside a ticked Saree, and that pair finds nothing. Numbers a shopper decides by must be true.
- **In the old store:** `{groups.map((group) => …` draws the counts the page was loaded with. Only the button recounts.
- **Change:** Let the count route send the groups too: `const body = { total, label, groups: panelFacets(answer.facets, { craft: crafts, type, price }) }`. In the sheet draw `(draft?.count?.groups ?? groups).map(…)`. The route already reads those facets.
- **Drawings:** `FiltersPhone`
- **How it was seen:** Checked twice. Checked again on the live store: after unticking Saree, "Dokra 0" stayed off beside "Show 72 pieces".Live /shop?type=saree at 390 px: opened Filters and unticked Saree. The button said "Show 72 pieces" while Dokra, Under ₹1,000 and ₹1,000 to ₹2,999 all stayed disabled at 0; the shop holds 43, 57 and 4. From /shop, ticking Saree left "Dokra 43" on offer; ticking it gave "No pieces match". The laptop's side panel recounts correctly. ADR 0065 lists this as a consequence it accepts, so it is reported against that record.
- **Pages:** All pieces, Textiles, Home and living, Jewellery, Search results, A craft's page. **Widths:** 320, 390, 768, 1024 px.
- **Old files:** `apps/storefront/src/components/listing/filter-sheet.tsx:150`, `apps/storefront/src/app/api/listing-count/route.ts:50`, `apps/storefront/src/lib/listing.ts:121`

## 221. In the phone's filter sheet, Clear all filters can land under your thumb, and one tap then wipes every tick

- **Priority:** Fix first. **Kind:** interaction.
- **Rules:** [LST-40](../04-listings-and-search.md)
- **Why it matters:** A shopper ticks one box and goes for the next, and the row they aimed at has become Clear all filters. Every tick is gone, with no undo. The skill's rule is that a quick second press must be safe; the store's own rule for a busy button is that it keeps its width.
- **In the old store:** The foot has a different shape for each answer. With no tick, Show 72 pieces fills the row. With a tick, Clear all filters appears beside it. When the button's words get long (Show 7 spectacle cases, Show 35 jewellery sets) the two no longer fit, so Clear all filters climbs onto a row of its own, 60 px up, over the list. Row: flex shrink-0 flex-wrap items-center gap-3. Clear: drawn only while anyChosen. Show: min-w-fit flex-1, with 32 px at each side.
- **Change:** Give the foot one shape for every answer. 1) Always draw Clear all filters. With nothing ticked it is aria-disabled, which the link button already draws in dust with no underline, and a press does nothing. 2) On Show, replace `min-w-fit flex-1` with `min-w-0 grow basis-40 px-4 py-1 md:px-8` (joined with `cn`, so they win over the large size's own padding), so long words fold inside the same 52 px and never push the row. 3) Delete `firstBox()?.focus()`, since the button no longer leaves and can keep the focus.
- **In the new store:** Clear all filters is always in the same place, and does nothing while nothing is ticked.
- **Drawings:** `Overlays`
- **How it was seen:** Checked twice. Checked again on the live store at 390 px: Clear all filters stands at 707 px beside "Show 35 jewellery sets", and at 767 px beside "Show 11 sarees".Live store, 390 by 844, by touch. With the list scrolled 52 px, Under ₹1,000 stands at 705 to 753 px. I tapped Spectacle case; once the count came, Clear all filters stood at 707 to 751 px, on that same spot, and the tap meant for Under ₹1,000 left nothing ticked. The list lost 56 px of its height (553 to 497). It happens at 360 and 390 px for spectacle cases and for jewellery sets, the first box in the list and 35 of the 72 pieces. Two more costs of the same cause: a second tap 150 ms after Clear all filters lands on Show 72 pieces, which has grown into its place, and closes the sheet; and Clear all filters throws the list back to its top (227 px to 0). I tried the new sizes in the live page, with a stand-in holding Clear's place: at 360, 390 and 430 px the list stays 553 px and both buttons stay put for none, Show 35 jewellery sets and Show 46 pieces.
- **Pages:** All pieces, The four kinds of piece, A search's results, A craft's page. **Widths:** 320, 360, 390, 430 px.
- **Old files:** `apps/storefront/src/components/listing/filter-sheet.tsx:166`, `apps/storefront/src/components/listing/filter-sheet.tsx:167`, `apps/storefront/src/components/listing/filter-sheet.tsx:173`, `apps/storefront/src/components/listing/filter-sheet.tsx:185`

## 99. A page of one necklace, or of sarees, or of the new batch is still headed "All pieces"

- **Priority:** Fix next. **Kind:** accessibility, interface, writing.
- **Rules:** [LST-11](../04-listings-and-search.md)
- **Why it matters:** The shopper presses Saree on the home and lands on a page called All pieces, so they wonder whether the press worked. Several open tabs all carry one name. A heading should say what the page holds.
- **In the old store:** `name: CRUMBS.shop.name` for the tab and `page={CRUMBS.shop}` for the heading, whatever is applied: "All pieces", over "1 necklace".
- **Change:** Name the page by the one thing that narrows it: "Sarees" for one type (`markedType(state)`, then `countedType(catalogue, state)?.many` with a capital), "Arrived 21 Dec" for one batch, "Gifts under ₹1,000" for the lowest price alone, and "All pieces" otherwise. Use the same name in the heading, the trail and the tab, and underline New in only when nothing narrows or sorts the list.
- **Drawings:** `BatchPhone`, `NoMatchLaptop`, `NoMatchPhone`, `SareesPriceLaptop`, `SareesPricePhone`
- **How it was seen:** Live: /shop?type=necklace has one card under the heading "All pieces" and the tab "All pieces \| ArtisanKatha". /shop?type=saree, ?batch=… and ?craft=kantha&price=under-1000 are the same at all five widths. New in stays underlined on Dupatta.
- **Pages:** All pieces, one type, All pieces, one batch, Gifts under ₹1,000, Home, All pieces (/shop), One batch, One type, Filters on, No match, All pieces. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/shop/page.tsx:18`, `apps/storefront/src/app/shop/page.tsx:45`, `apps/storefront/src/components/listing/listing-page.tsx:107`, `apps/storefront/src/lib/seo/canonical.ts:98`, `apps/storefront/src/app/shop/page.tsx:17`, `apps/storefront/src/components/layout/navigation.ts:18`, `apps/storefront/src/components/layout/navigation.ts:42`, `apps/storefront/src/components/editorial/just-in.tsx:20`, `apps/storefront/src/components/editorial/plate.tsx:41`, `apps/storefront/src/components/layout/navigation.ts:125`, `apps/storefront/src/lib/listing.ts:472`

## 100. On a wide screen the filters scroll away and leave the left quarter of the page empty

- **Priority:** Fix next. **Kind:** interface, layout.
- **Rules:** [FRM-63](../01-store-frame.md)
- **Why it matters:** After two rows of pieces the shopper has nothing to narrow the list with, and must scroll all the way back up to try another filter. Rule: keep a view's main controls in stable chrome.
- **In the old store:** The panel stands at the top of a column as tall as the cards: "xl:col-start-1 xl:col-end-4 xl:row-start-1 xl:row-end-3".
- **Change:** Add "xl:self-start xl:top-\[calc(var(--header-row-height)+--spacing(6))\] xl:\[@media(min-height:52rem)\]:sticky", the way a craft's opening stays in view (craft-opening.tsx:22). On a shorter screen it scrolls as now.
- **In the new store:** On a screen at least 832 px tall, the filters stay beside the pieces while they scroll.
- **Drawings:** `ShopScrolled`
- **How it was seen:** 1,440 x 900 on /shop: the panel is 720 px tall and ends at 1,194 px; the cards run to 3,124 px. So for 1,930 px a 334 px column is blank. Tested the sticky panel in the page: at 1,500 px of scroll it stands whole beside the cards, 93 px from the top.
- **Pages:** All pieces, Page 2, Filters on, Textiles, Home and living, Jewellery, Search results, A craft's page. **Widths:** 1440 px.
- **Old files:** `apps/storefront/src/components/listing/listing-page.tsx:274`, `apps/storefront/src/components/listing/facet-panel.tsx:25`, `apps/storefront/src/components/listing/facet-panel-live.tsx:76`

## 101. The first piece starts far down the screen, so a shopper sees names and buttons before any piece

- **Priority:** Fix next. **Kind:** interface, layout.
- **Rules:** [LST-12](../04-listings-and-search.md)
- **Why it matters:** People open a listing to see pieces. On a common small laptop they get a 57 px strip of the first photographs, and must scroll before they can judge anything. Rule: the most important content sits near the top.
- **In the old store:** Between the header and the first card stand the types (136 to 144 px), the way back (44 px), the name, Filters and Sort, and the count, with 32 px, 20 px and 32 px between them. Each type's name keeps room for two lines ("min-h-10") though every name today takes one.
- **Change:** type-tile.tsx:31: drop "min-h-10" (the row is as tall as its tallest tile without it; DESIGN.md records the two lines, so change it there too). type-rail.tsx:120: "pt-6 pb-2" to "pt-6". page-head.tsx:7: "mt-4" to "mt-1". listing-page.tsx:108: "mt-8" to "mt-5". listing-page.tsx:280: "mt-8" to "mt-4". Together with the one-row toolbar of layout-browse-2 from 768 px.
- **Drawings:** `BatchPhone`, `JewelleryLaptop`, `JewelleryPhone`, `NoMatchLaptop`, `NoMatchPhone`, `SareesPriceLaptop`, `SareesPricePhone`, `SearchNoMatchLaptop`, `SearchResultsLaptop`, `SearchResultsPhone`, `ShopLaptop`, `ShopPhone`, `SortLaptop`, `SortPhone`
- **How it was seen:** Top of the first photograph: 565 px on a 360 x 740 phone (76% of the screen), 511 px at 390 x 844, 592 px of 720 at 1,280 px, 593 px of 650 at 1,366 px. The words of a type name are 17 px in a 40 px box at every width measured. Tested the spacing changes in the page: 511 to 443 px at 390 px, and 593 to 525 px at 1,366 px. With two filters on, the first card is at 685 px at 360 px.
- **Pages:** All pieces, One type, Filters on, No match, Page 2, One batch, Textiles, Home and living, Jewellery. **Widths:** 320, 360, 390, 768, 1024, 1280, 1366 px.
- **Old files:** `apps/storefront/src/components/listing/type-tile.tsx:31`, `apps/storefront/src/components/listing/type-rail.tsx:120`, `apps/storefront/src/components/layout/page-head.tsx:7`, `apps/storefront/src/components/listing/listing-page.tsx:108`, `apps/storefront/src/components/listing/listing-page.tsx:280`, `apps/storefront/src/components/listing/listing-page.tsx:106`, `apps/storefront/src/components/listing/listing-page.tsx:245`

## 102. Below 1,440 px a keyboard or a screen reader goes to the filter chips first, then back up to Filters and Sort

- **Priority:** Fix next. **Kind:** layout.
- **Rules:** [LST-35](../04-listings-and-search.md)
- **Why it matters:** Someone who moves with the Tab key sees the focus jump down, then up, then down again, and can lose their place. Rule: visual order matches the order in the page, so nothing is moved with "order". DESIGN.md and ADR 0062 chose the drawing knowingly; it still breaks the rule.
- **In the old store:** The row of Filters and Sort comes after the count and the chips in the page, and "max-xl:order-first" draws it above them.
- **Change:** Drop "max-xl:order-first" and let the row stand where it is written: "flex flex-wrap gap-2.5 max-md:basis-full max-md:\*:min-w-fit max-md:\*:grow max-md:\*:basis-auto md:ml-auto". On a phone the pills come after the count and the chips. From 768 px the count is at the left and Filters and Sort at the right of one row. ADR 0062 records today's order, so it needs a new line there.
- **Drawings:** `JewelleryPhone`, `NoMatchPhone`, `SareesPricePhone`, `ShopPhone`, `SortPhone`
- **How it was seen:** Tab from the h1 at 390 px on /shop?craft=kantha&price=under-1000: the chips at y 499, Clear all filters at 555, back up to Filters and Sort at 390, then the first card. At 1,024 px: 531, then up to 467. Tested the After: the order runs down the page at 390 px, no height is added there, and from 768 px the row it saves lifts the first card (1,280 px: 592 to 547 px; 1,024 px with two filters: 607 to 543 px). With two chips at 768 px the pills still take a row of their own.
- **Pages:** Filters on, One type, No match, Search results, A craft's page. **Widths:** 320, 390, 768, 1024 px.
- **Old files:** `apps/storefront/src/components/listing/listing-page.tsx:245`, `apps/storefront/src/components/listing/listing-page.tsx:223`

## 103. A shared filter link with a comma at its end says the store is broken

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [LST-8](../04-listings-and-search.md)
- **Why it matters:** A friend shares the sarees on WhatsApp and the link opens an error. Try again can never work, because the address is what is wrong. This file's own comment promises that "a mangled link still shows the listing".
- **In the old store:** `type: values(params.type)` trims spaces only, so `saree,` goes on to the backend, which refuses it. The page says "Something went wrong on our side … Please try again in a moment."
- **Change:** In `parseListingParams`, drop the marks a chat app adds from craft, type and price: `values(params.type).map((key) => key.replace(/[^a-z0-9]+$/, "")).filter(Boolean)`. Every such key ends in a letter or a digit. Leave `values()` itself alone, since a search's words go through it.
- **In the new store:** A mark added to the end of a shared link is ignored, and the filter works.
- **How it was seen:** Live at 390 px: /shop?type=saree, opened the error page. I pressed Try again, and the same page came back at the same address. The fix is not tested.
- **Pages:** All pieces, Textiles, Home and living, Jewellery, Search results, A craft's page, Search. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `packages/shared/src/catalogue/facets.ts:65`, `packages/shared/src/catalogue/facets.ts:39`, `packages/shared/src/catalogue/facets.ts:37`

## 104. The phone's Back button leaves the page instead of closing the filter sheet, and the ticks are lost

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [FRM-8](../01-store-frame.md)
- **Why it matters:** On Android most people press Back to close what is on top. Here it takes them to the page before and drops what they had ticked. The same Sheet serves Sort, All types, the menu and the bag.
- **In the old store:** `<SheetPrimitive.Root data-slot="sheet" {...props} />`: a sheet knows Escape, its Close and the scrim, but not Back.
- **Change:** In `Sheet`, while it is open and where the browser has it, ask for the platform's own close signal: `const watcher = new CloseWatcher(); watcher.onclose = () => onOpenChange(false)`, and `watcher.destroy()` when it closes. Chrome on Android then sends Back to the sheet. Try it on a real phone before it ships.
- **In the new store:** The phone's Back button closes the sheet, and the page keeps its place.
- **Drawings:** `Overlays`
- **How it was seen:** Live at 390 px: Textiles, then the Saree tile, then Filters with ₹3,000 to ₹9,999 ticked, then Back. The address went to /shop/textiles, 15 pieces, and the sheet was gone. The fix is not tested: this Mac's browser can't send Android's Back.
- **Pages:** All pieces, Textiles, Home and living, Jewellery, Search results, A craft's page, A piece's page, Every page with a sheet or a dialog. **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/components/ui/sheet.tsx:26`, `apps/storefront/src/components/ui/dialog.tsx:26`, `apps/storefront/src/components/ui/sheet.tsx:25`, `apps/storefront/src/components/piece/gallery-viewer.tsx:98`

## 105. On a slow line nothing shows that a filter, a sort or a page is on its way

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [FRM-64](../01-store-frame.md), [LST-2](../04-listings-and-search.md)
- **Why it matters:** On a weak mobile signal the shopper presses "Show 11 sarees", sees the same 72 pieces and presses again or gives up. Search and a piece's choices show that they are working; the shop's list is the one place that doesn't.
- **In the old store:** `router.push(address, { scroll: false })` on its own: the sheet closes at once and the old list stays, still counted "72 pieces".
- **Change:** Wrap the push in `useTransition`, as SearchForm in shell-islands.tsx does. Keep the sheet open until the answer comes, with its button in DESIGN.md's Loading form: a 20px spinner and "Finding 11 sarees". For chips and page links read `useLinkStatus`, as option-pending.tsx does for a piece's choices.
- **In the new store:** The thing that was pressed answers at once, and the loader stands over the pieces until the new ones come.
- **Drawings:** `FindingPhone`, `OrdersWaitingPhone`, `SearchFindingLaptop`, `ShopFilteringLaptop`, `ShopPageFailedPhone`, `ShopTurningLaptop`, `ShopTurningPhone`
- **How it was seen:** Live, each answer held back 4 seconds. At 300, 1,500 and 3,000 ms after "Show 11 sarees" (390 px), a tick on Saree (1440 px) and Next (1440 px), the count, the cards and the address were unchanged and nothing was marked busy. Only the ticked box itself changed on the laptop. DESIGN.md says the page stays in place meanwhile; it doesn't say that it should give no sign.
- **Pages:** All pieces, Textiles, Home and living, Jewellery, Search results, A craft's page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/listing/filter-sheet.tsx:119`, `apps/storefront/src/components/listing/facet-panel-live.tsx:72`, `apps/storefront/src/components/listing/sort-picker.tsx:48`, `apps/storefront/src/components/listing/sort-menu.tsx:58`, `apps/storefront/src/components/listing/facet-chips.tsx:34`, `apps/storefront/src/components/ui/pagination.tsx:50`

## 106. On a phone with a slow line, sorting straight after filtering throws the filter away

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [LST-3](../04-listings-and-search.md)
- **Why it matters:** The shopper asks for sarees, then for the cheapest first, and gets all 72 pieces. They have to notice, and filter again. A choice the shopper made must not vanish without a word.
- **In the old store:** `sortedAddress(path, new FormData(form), next)` reads the boxes of the page still on the screen, which don't have the new filter yet.
- **Change:** Keep the filter sheet open until its answer comes (the fix for the missing loading sign). Sort can't be pressed under it, so both choices count.
- **In the new store:** The sheet stays until its answer comes, so no choice is lost.
- **How it was seen:** Live at 390 px with answers held back 3 seconds: "Show 11 sarees", then Sort, "Price, low to high". The page that came was /shop?sort=price\_asc with 72 pieces. On a laptop the same two steps keep both, because the ticked box is on the page: /shop?type=saree&sort=price\_asc, 11 sarees.
- **Pages:** All pieces, Textiles, Home and living, Jewellery, Search results, A craft's page. **Widths:** 320, 390, 768, 1024 px.
- **Old files:** `apps/storefront/src/components/listing/sort-control.tsx:72`, `apps/storefront/src/components/listing/filter-sheet.tsx:119`

## 107. A Shop by type tile silently drops the shopper's price limit, craft and sort

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [LST-36](../04-listings-and-search.md)
- **Why it matters:** A shopper looking for gifts under ₹1,000 presses Dupatta and is shown dupattas at ₹1,400 and ₹1,800, newest first. Two controls with one name on one screen should not do different things.
- **In the old store:** `listingSearch({ type: [type.key] })`: a tile always starts again. The checkbox of the same name, further down the same screen, adds to what is chosen.
- **Change:** On the shop, hand the rail the page's state and let a tile keep it: `listingSearch({ ...state, type: [type.key], page: 1 })`. Where that would find nothing (the type's count under the other filters is 0), lead to the type alone, as now. If that is too much, keep the sort at least.
- **In the new store:** A type tile keeps the price, the craft and the order already chosen.
- **How it was seen:** Live at 1440 px on /shop?craft=kantha&price=under-1000&sort=price\_asc, 14 pieces: the panel shows "Dupatta 0", greyed out, while the Dupatta tile above it works. Pressing it gave /shop?type=dupatta, sorted by newest, priced ₹1,400 ₹1,800 ₹1,800 ₹1,400. Back from a tile brings the first list back whole. DESIGN.md says a tile leads to the shop's listing of its type, so this is reported against that line. The fix is not tested.
- **Pages:** All pieces. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/listing/type-tile.tsx:57`, `apps/storefront/src/components/listing/type-rail.tsx:124`

## 108. Page 2 opens looking like page 1, and leaves a keyboard shopper at its very end

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [LST-37](../04-listings-and-search.md)
- **Why it matters:** On a phone the only word that says which page this is stands under 24 pieces. Someone using a keyboard or a screen reader lands after the pieces they asked for, and hears nothing new. The rule: focus follows the order of the content (WCAG 2.4.3).
- **In the old store:** The count says "72 pieces" on every page. The focus stays on Next, under the last card.
- **Change:** Say the page in the count from page 2 on: "72 pieces, page 2 of 3". And after a page turn put the focus on that count (`tabIndex={-1}`), as the old store did: the comment at the top of pagination.tsx says that this move was left out.
- **In the new store:** The count says "72 pieces, page 2 of 3", and the focus goes to it.
- **Drawings:** `ShopLastPageLaptop`, `ShopPageTwoLaptop`
- **How it was seen:** Live at 1440 px: Enter on Next opened page 2 at its top (scroll 0) with the focus on Next at 3,164 px, and the next Tab went to the footer's mark. The status still read "72 pieces, newest first", and the browser announced "All pieces". At 390 px the first screen of page 2 names no page. The tab's title does say "page 2".
- **Pages:** All pieces, Textiles, Home and living, Jewellery, Search results, A craft's page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/listing/listing-page.tsx:220`, `apps/storefront/src/components/ui/pagination.tsx:50`

## 109. On a 360 px phone Filters and Sort take a row each, though both fit on one

- **Priority:** Fix next. **Kind:** layout.
- **Rules:** [LST-12](../04-listings-and-search.md)
- **Why it matters:** 360 px is a very common Android width, and the second row pushes the pieces 54 px further down. Rule: hold the wide arrangement until it really stops fitting. ADR 0062 chose half the row or a row each; an uneven share of one row was not among its options.
- **In the old store:** Each pill starts at half the row: "max-md:\*:basis-\[calc(50%\_-\_--spacing(1.25))\]". Sort needs 161 px and half a 360 px phone's row is 155 px, so Sort drops to a second row and both stretch to 320 px.
- **Change:** "max-md:\*:basis-auto" in place of the half: each pill starts as wide as its words and then grows to fill the row.
- **Drawings:** `JewelleryPhone`, `KanthaPhone`, `NoMatchPhone`, `SareesPricePhone`, `ShopPhone`, `SortPhone`, `ThreadAndBeadPhone`
- **How it was seen:** Filters is 114 px (142 px with a number), Sort 161 px, the gap 10 px: 285 to 313 px in a 320 px row. Tested in the page at 360 px: the two stand side by side with and without a number, and the first card rises from 565 to 511 px, or from 685 to 631 px with two filters. At 320 px, and with "Price, high to low" on a phone, they still take a row each, as they must.
- **Pages:** All pieces, Filters on, One type, Textiles, Home and living, Jewellery, Page 2, No match. **Widths:** 360 px.
- **Old files:** `apps/storefront/src/components/listing/listing-page.tsx:245`

## 110. The error pink marks almost every piece in the shop, so it no longer means anything

- **Priority:** Fix next. **Kind:** colors.
- **Rules:** [LST-13](../04-listings-and-search.md)
- **Why it matters:** A mark on every card points at none of them, and a shopper learns to ignore the colour that also says something is wrong. One colour should carry one meaning; DESIGN.md gives this one three.
- **In the old store:** A pink dot (`bg-rani`) before "1 left" on every card with five or fewer, and a pink "Arrived 21 Dec" badge, in the same rani as a form's errors.
- **Change:** Delete the dot's `<span>` in piece-card.tsx: "1 left" in bold already says it. Keep the dot on the piece's own page, where it stands once. As a second step for you to decide, draw the arrival badge as `border-transparent bg-kajal text-cotton` (16.34:1), which leaves rani for errors alone. Either one changes DESIGN.md's Rani For Three Rule.
- **Drawings:** `BatchPhone`, `HomePhone`, `JewelleryLaptop`, `JewelleryPhone`, `KanthaLaptop`, `KanthaPhone`, `KanthaStoryLaptop`, `KanthaStoryPhone`, `Main`, `SareesPriceLaptop`, `SareesPricePhone`, `SearchNoMatchLaptop`, `SearchNoMatchPhone`, `SearchResultsLaptop`, `SearchResultsPhone`, `ShopFilteringLaptop`, `ShopLaptop`, `ShopLastPageLaptop`, `ShopPageFailedPhone`, `ShopPageTwoLaptop`, `ShopPhone`, `ShopScrolled`, `ShopTurningLaptop`, `ShopTurningPhone`, `ThreadAndBeadLaptop`, `ThreadAndBeadPhone`
- **How it was seen:** Counted on the live store at 1440 px: 23 of the 24 cards on All pieces have the dot and 7 have the badge; page 2 and Jewellery have 24 dots on 24 cards; a search for saree has 11 on 11 and 7 badges. The same colour draws the error text, field edges and error icons at checkout. Hiding the dots in the live page left the counts readable in bold (rani-after.jpg).
- **Pages:** All pieces, Textiles, Jewellery, Kantha, Search results, Home, A piece's page (Similar pieces), Your bag, empty, Page not found. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/piece/piece-card.tsx:154`, `apps/storefront/src/components/ui/badge.tsx:20`, `apps/storefront/src/components/piece/stock-line.tsx:19`, `DESIGN.md:567`

## 111. Pressing Enter on a filter box reloads the page and ticks nothing

- **Priority:** Fix next. **Kind:** accessibility.
- **Rules:** [LST-38](../04-listings-and-search.md)
- **Why it matters:** Many people press Enter where Space is needed. Here the page loads again from the start, no filter is applied, and the keyboard's place goes back to 'Skip to content', so the shopper walks past the header and the types again. WCAG 2.4.3 Focus Order.
- **In the old store:** `<div ref={root} data-panel-live={wide ? "" : undefined} onChange={apply}>`: the hidden 'Show pieces' button is still the form's submit button, so Enter in a box sends the whole form.
- **Change:** Add to the same div: `onKeyDown={(event) => { if (wide && event.key === "Enter" && event.target instanceof HTMLInputElement) event.preventDefault() }}`. Space still ticks the box.
- **In the new store:** Enter does nothing on a filter's box, and Space ticks it, as everywhere on the web.
- **How it was seen:** Live /shop at 1,440 px, focus on the second price box, page scrolled 250 px. Enter: a full page load of /shop?sort=newest, 0 boxes ticked, scroll 0, focus on nothing, next Tab on 'Skip to content'. With the change tried in the page: Enter did nothing, 0 loads, and Space then applied the filter ('4 pieces') with the focus kept on the box.
- **Pages:** All pieces, The four kinds of piece, Search results, A craft's page. **Widths:** 1440 px.
- **Old files:** `apps/storefront/src/components/listing/facet-panel-live.tsx:76`, `apps/storefront/src/components/listing/facet-panel.tsx:44`

## 112. On a laptop, the keyboard passes 23 controls before the first piece, even after Skip to content

- **Priority:** Fix next. **Kind:** accessibility.
- **Rules:** [LST-38](../04-listings-and-search.md)
- **Why it matters:** A shopper who uses only a keyboard and no screen reader can't jump by headings, so they press Tab 24 times on each page of 24 pieces. This is a recommendation: the headings and landmarks already meet WCAG 2.4.1 Bypass Blocks.
- **In the old store:** 'Skip to content' stops before Shop by type. Then come 8 types, the trail, Sort and 13 filter controls, on every listing and every page of it.
- **Change:** Give listings a second link of the same kind, 'Skip to the pieces', first in the page's content, to the list of cards (`<ul id="pieces" tabIndex={-1}>`). It uses the skip link's own classes, so nothing shows until the keyboard reaches it.
- **In the new store:** A second hidden link, "Skip to the pieces", takes the keyboard past the filters.
- **Drawings:** `ShopPageTwoLaptop`
- **How it was seen:** Live /shop: 'Skip to content', then Tab until a card has the focus: 24 presses at 1,440 px and 8 at 390 px. A link to a part of the page would meet known fault g98 (Back does nothing after 'Skip to content'), so fix the two together.
- **Pages:** All pieces, The four kinds of piece, Search results. **Widths:** 1440 px.
- **Old files:** `apps/storefront/src/components/listing/listing-page.tsx:205`, `apps/storefront/src/components/listing/type-rail.tsx:120`, `apps/storefront/src/components/listing/facet-panel.tsx:21`, `apps/storefront/src/components/piece/piece-card.tsx:96`

## 236. Press a filter chip twice, and the filter beside it goes too

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [LST-5](../04-listings-and-search.md)
- **Why it matters:** Nothing answers the first press, so a second one is natural, and it takes off a filter the shopper wanted to keep. The store already guards against this on a piece's options, where a comment says it makes 'a second tap on a slow phone less likely'. So the same kind of press is answered in one place and not in the other.
- **In the old store:** A pressed chip looks the same until the new page arrives, about 0.2 to 1 second later. Then it vanishes and the next chip slides into its place, under the same finger.
- **Change:** Do what the options on a piece's page already do, for this same reason. 1) Inside each chip's link (add `relative isolate`), a small client part reads `useLinkStatus()` and, while pending, draws `<span data-pending aria-hidden className="absolute inset-0 -z-10 rounded-pill border border-sutli bg-khadi" />`: the pill's own unticked look, at once. 2) On the list: `has-data-pending:pointer-events-none has-data-pending:delay-0 transition-[pointer-events] transition-discrete duration-0 delay-400`, so a second press in the 400 ms after the chips move does nothing.
- **In the new store:** A chip that is being taken off can't pass a second press to its neighbour.
- **How it was seen:** Live store, /shop with Saree, Bangle and Diary on. Two presses on Saree's cross, 300 to 500 ms apart, at 390 and 1,440 px. In 4 of 6 tries in the last set both Saree and Bangle went and only Diary was left; in the other two the second press most likely came before the page had changed. A single press took 179 to 256 ms in 8 of 9 tries and 1,006 ms in the ninth. With the 400 ms guard put on the live page, the same two presses took off Saree alone, and a later press worked as usual. The waiting look itself I did not try.
- **Pages:** All pieces, filters on, The four kinds of piece, A search's results. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/listing/facet-chips.tsx:30`, `apps/storefront/src/components/listing/facet-chips.tsx:34`, `apps/storefront/src/components/piece/option-pending.tsx:11`

## 237. On tablets and most laptops, Show 2 more makes the whole filter sheet jump up, and a second press ticks a box

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [LST-40](../04-listings-and-search.md)
- **Why it matters:** The thing a shopper pressed leaves from under their pointer, and a box takes its place. A double-click ticks Necklace. Something that opens should grow away from the press, and what was pressed should stay to be pressed again.
- **In the old store:** From 768 px the sheet is only as tall as its list, and it stands on the bottom of the screen. So two more rows push everything above them upwards: the title, the Close, and the words just pressed.
- **Change:** Give this one sheet a fixed height: `<SheetContent side="bottom" className="h-[85dvh]" …>`. It is the height it already has on a phone, and its list already scrolls inside it.
- **In the new store:** The sheet keeps one height, so nothing moves under the finger.
- **How it was seen:** Live store. At 1,024 by 768 the sheet's top goes from 208 to 115 px in one step and Show 2 more moves up 93 px; at 1,280 by 800 it moves 96 px, at 768 by 1,024 it moves 70 px. A second press on the same spot ticked Necklace at all three widths. With the height set to 85dvh in the live page, nothing moved at any of the three and the second press closed the two rows again. The cost is some empty cotton under the list on a tall tablet.
- **Pages:** All pieces, A search's results, A craft's page. **Widths:** 768, 1024, 1280 px.
- **Old files:** `apps/storefront/src/components/listing/filter-sheet.tsx:131`, `apps/storefront/src/components/ui/sheet.tsx:52`, `apps/storefront/src/components/listing/facet-group.tsx:70`

## 238. After a tick, the yellow button goes on answering for the old ticks, and after No pieces match it stays dead

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [LST-26](../04-listings-and-search.md)
- **Why it matters:** With Saree and Bangle ticked, the button says Show 11 sarees, which isn't true. And a shopper who fixes a dead end by unticking a box presses a button that ignores them. ADR 0065 says a press while a count is on its way applies the ticks the shopper sees; after a 0 it doesn't.
- **In the old store:** While a new count is on its way the button keeps the last words, and only a screen reader is told that it is busy: setDraft(\{ filters, count: shown, counting: true \}). If the last count was 0 it also stays grey and refuses a press: const nothing = shown?.total === 0.
- **Change:** Use the words the button already has for no count, Show pieces. In choose(): `setDraft({ filters, count: nothing ? null : shown, counting: true })`, so after No pieces match the button works again at once. For the other counts, set `count: null` from a 200 ms timer that the answer clears, so a quick answer never flickers and a slow one reads Show pieces and not a wrong number.
- **In the new store:** While it counts, the button reads "Show pieces" and works.
- **Drawings:** `FiltersCountingPhone`
- **How it was seen:** Live store, 390 px. On a slowed line (400 ms delay, 1.5 Mbps) the button read Show 11 sarees with Saree and Bangle ticked, for 2.5 seconds, with no visible sign. With Saree and Under ₹1,000 it read No pieces match; I unticked Under ₹1,000, and 300 ms later the button was still grey and a tap on it did nothing: the sheet stayed open and the button then changed to Show 11 sarees. On a fast line the first count took 892 ms and the next five about 116 ms, and a tap 60 ms after the untick was lost there too. The change itself I did not try.
- **Pages:** All pieces, The four kinds of piece, A search's results. **Widths:** 320, 390, 768, 1024 px.
- **Old files:** `apps/storefront/src/components/listing/filter-sheet.tsx:99`, `apps/storefront/src/components/listing/filter-sheet.tsx:102`, `apps/storefront/src/components/listing/filter-sheet.tsx:114`, `apps/storefront/src/components/listing/filter-sheet.tsx:187`

## 184. Removing a filter chip jumps to the top and drops the keyboard's place, though unticking the same filter doesn't

- **Priority:** Polish. **Kind:** accessibility, interface.
- **Rules:** [LST-5](../04-listings-and-search.md)
- **Why it matters:** One action has two behaviours, and a screen reader is left on nothing. The rule: one thing works one way, and focus isn't lost (WCAG 2.4.3).
- **In the old store:** `<Link href={hrefFor(chip)}>` and `<Link href={clearHref}>` scroll to the top, and the pressed link is gone afterwards.
- **Change:** Add `scroll={false}` to both links, as every tick and sort has, and move the focus to the count after a press.
- **In the new store:** The list stays where it is, and the focus goes to the count.
- **How it was seen:** Live at 1440 px: with the page 250 px down, Enter on the Kantha chip brought the page to 0 and the focus to the page's body; "Clear all filters" did the same. A tick kept both the place and the focus. In Chrome the next Tab still goes on to the next chip, so the loss is small there.
- **Pages:** All pieces, Textiles, Home and living, Jewellery, Search results, A craft's page, All pieces, filters on, The four kinds of piece. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/listing/facet-chips.tsx:34`, `apps/storefront/src/components/listing/facet-chips.tsx:42`, `apps/storefront/src/components/listing/listing-page.tsx:220`

## 185. On Jewellery the Price filter can't narrow anything

- **Priority:** Polish. **Kind:** interface.
- **Rules:** [LST-39](../04-listings-and-search.md)
- **Why it matters:** Four rows of a phone's sheet go to one box that changes nothing and three that can't be pressed. The store's own rule (ADR 0062) is that a group needs two values to be drawn.
- **In the old store:** `if (values.length < FACET_MIN_VALUES && applied.length === 0) return []` counts the four price bands even when three of them hold nothing.
- **Change:** Count the values that hold a piece: `values.filter(({ count }) => count > 0).length < FACET_MIN_VALUES`, and only while no filter is applied, so a group still keeps its shape as the shopper narrows.
- **Drawings:** `JewelleryLaptop`, `ThreadAndBeadLaptop`
- **How it was seen:** Live /shop/jewellery: 44 pieces, and Price reads Under ₹1,000 44, then 0, 0 and 0, all three greyed out.
- **Pages:** Jewellery. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/listing.ts:134`

## 186. An old link to a later page of the shop says the page has wandered off

- **Priority:** Polish. **Kind:** interface.
- **Rules:** [LST-9](../04-listings-and-search.md)
- **Why it matters:** Pages disappear by themselves as pieces sell, so a saved or shared link breaks through no fault of the shopper's. The shop is still there and should open.
- **In the old store:** `if (!hasPage(catalogue)) notFound()`
- **Change:** Send the shopper to the last page there is: `redirect(…)` to the same state with `page: catalogue.page_count`.
- **In the new store:** The shopper gets the last page there is.
- **How it was seen:** Live /shop?page=9 (the shop has 3 pages): "This page has wandered off", under the tab title "All pieces, page 9".
- **Pages:** All pieces, Textiles, Home and living, Jewellery. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/shop/page.tsx:35`, `apps/storefront/src/app/shop/[category]/page.tsx:53`

## 187. When the chips fill the row, Sort drops to a line of its own at the right edge

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [LST-35](../04-listings-and-search.md)
- **Why it matters:** On the page that "See the new batch" opens, Sort hangs at the right with a blank beside it. On a wide screen with four filters, choosing a price order moves the Sort pill and every card down as the words grow. Rule: put everything on a small set of shared edges.
- **In the old store:** The count, the chips and Sort share one wrapping row, and Sort is pushed right with "ml-auto". Once they don't fit, Sort alone goes to the next line.
- **Change:** From 1,440 px: "xl:flex-nowrap xl:items-start" on the row, "xl:flex xl:min-h-11 xl:items-center" on the count, "xl:flex-1 xl:min-w-0" on the chips and "xl:shrink-0" on the box round Sort, so the chips wrap inside their own space and Sort keeps its corner. With no filter panel (line 246): "ml-auto max-w-full" to "max-w-full max-md:basis-full md:ml-auto", so on a phone Sort fills its row as it does on every other listing.
- **Drawings:** `BatchPhone`
- **How it was seen:** /shop?batch=arrived-kantha-2026-12-21 at 390 px: Sort is 161 px wide at x 209, with 189 px blank before it. /shop with four filters at 1,440 px: Sort at y 474 on "Newest" and at y 538 on "Price, high to low", with the first card at 550 and then 614 px. Tested both: at 1,440 px Sort stays at y 474 and "Clear all filters" wraps under the chips; at 390 px Sort runs from x 20 to 370.
- **Pages:** One batch, Filters on. **Widths:** 320, 360, 390, 430, 1440 px.
- **Old files:** `apps/storefront/src/components/listing/listing-page.tsx:212`, `apps/storefront/src/components/listing/listing-page.tsx:246`, `apps/storefront/src/components/listing/facet-chips.tsx:30`

## 188. The foot of the filter sheet stands a few pixels off the lines above it

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-62](../01-store-frame.md)
- **Why it matters:** The eye reads the sheet down one left edge, and three nearly equal edges look like a slip. Rule: DESIGN.md's Left Edge Rule, and one shared edge for a column.
- **In the old store:** The title and the rows are 20 px in ("px-5"), and the footer 16 px ("px-4"). "Clear all filters" keeps a link's own 9.5 px of space before its words.
- **Change:** filter-sheet.tsx:166: "px-4" to "px-5". Line 175: "flushLink", as "Show 8 more" above it uses, in place of buttonVariants(\{ variant: "link" \}).
- **Drawings:** `FiltersPhone`
- **How it was seen:** Filter sheet with one filter on: at 360 and 390 px the title, group names and boxes start at x 21, the words "Clear all filters" at 26, and "Show 5 diaries" ends 4 px past the counts (343 against 339 px). At 844 and 1,024 px the same link starts at 42 against 33. The After is not tested in the page.
- **Pages:** Filters on. **Widths:** 360, 390, 844, 1024 px.
- **Old files:** `apps/storefront/src/components/listing/filter-sheet.tsx:166`, `apps/storefront/src/components/listing/filter-sheet.tsx:175`

## 189. With text at 200% on a phone, Sort's arrow falls onto a line of its own

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-72](../01-store-frame.md)
- **Why it matters:** The arrow under the words reads as a separate button, and the pill grows by half for nothing. Rule: a row wraps by its words, and an icon stays with its label.
- **In the old store:** The pill is a wrapping row ("flex-wrap"), so its arrow is the first thing to wrap.
- **Change:** Drop "flex-wrap". The words still wrap inside the pill when they must, and the arrow stays at their right.
- **In the new store:** Sort's words wrap inside its pill, and the arrow stays beside them.
- **Drawings:** `SortLargeText`
- **How it was seen:** 390 px at 200% text: the pill is 140 px tall with the arrow alone on line two; 256 px tall on "Price, high to low". Tested without the wrap: 88 px and 184 px, the arrow beside the words, nothing past the edge.
- **Pages:** All pieces, One type, Filters on, No match, Page 2, One batch, Textiles, Home and living, Jewellery. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/components/listing/toolbar-pill.ts:12`

## 190. In the filters on a wide screen, each count stands closer to the photographs than to its own name

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-45](../01-store-frame.md)
- **Why it matters:** "35" stands beside the first saree and far from "Jewellery set", so the eye has to cross a gap to pair them. Rule: the space between groups is at least twice the space inside one.
- **In the old store:** The panel fills its three columns (310 px), and each row sends its count to the far right.
- **Change:** facet-panel.tsx:25: "mt-6 xl:mt-0 xl:mr-12", so the counts move 48 px toward their names and away from the cards.
- **Drawings:** `JewelleryLaptop`, `KanthaLaptop`, `NoMatchLaptop`, `SareesPriceLaptop`, `ShopLaptop`, `SortLaptop`, `ThreadAndBeadLaptop`
- **How it was seen:** 1,440 px on /shop: 152 to 233 px between a name and its count, and 24 px between the counts and the first card. The After is worked out, not tested: 72 px to the card and 104 to 185 px to the name.
- **Pages:** All pieces, Filters on, Textiles, Home and living, Jewellery. **Widths:** 1440 px.
- **Old files:** `apps/storefront/src/components/listing/facet-panel.tsx:25`, `apps/storefront/src/components/listing/facet-group.tsx:38`

## 191. On a slow line, a filter list opened early shuts by itself

- **Priority:** Polish. **Kind:** accessibility.
- **Rules:** [FRM-29](../01-store-frame.md)
- **Why it matters:** The shopper opens Filters, starts reading, and the list vanishes. The keyboard's place goes with it. WCAG 2.4.3 Focus Order.
- **In the old store:** `if (wide === null) return children`: until the scripts run the pill is a `<details>` that works. Then a button takes its place, whether or not the shopper has it open.
- **Change:** Keep the first version while it is open or has the focus, and swap to the button once it closes and the focus has moved on.
- **In the new store:** A list that is open stays open.
- **How it was seen:** Live /shop?type=saree at 390 px with the scripts held back 5 seconds: Enter on Filters opened the list; once the scripts ran the list was hidden and the focus was on nothing. Sort has the same code and wasn't tried.
- **Pages:** All pieces, The four kinds of piece, Search results, A craft's page. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/components/listing/filter-control.tsx:66`, `apps/storefront/src/components/listing/sort-control.tsx:65`

## 192. Pale photographs melt into the page, and into the bag panel's card

- **Priority:** Polish. **Kind:** ui.
- **Rules:** [FRM-49](../01-store-frame.md)
- **Why it matters:** The bangles, the hair pin and the necklace were shot on cream linen, so their cards have no clear shape beside the dark sarees, and in the bag panel the photograph and its card are one colour. A photograph's edge should hold whatever is in it.
- **In the old store:** `aspect-piece rounded-md bg-khadi object-cover`: a photograph has no edge of its own, and once it loads it hides the khadi well.
- **Change:** One utility in theme.css, `@utility photo-edge { outline: 1px solid oklch(0 0 0 / 0.1); outline-offset: -1px }`, added to every look in photograph.tsx but `lightbox`, and to PhotoWell. A neutral at 10 % never tints a photograph, so DESIGN.md's rule on true black needs one line for it.
- **Drawings:** `BatchPhone`, `CraftsLaptop`, `CraftsPhone`, `JewelleryLaptop`, `JewelleryPhone`, `KanthaLaptop`, `KanthaPhone`, `NoMatchLaptop`, `NoMatchPhone`, `SareesPriceLaptop`, `SareesPricePhone`, `SearchNoMatchLaptop`, `SearchNoMatchPhone`, `SearchResultsLaptop`, `SearchResultsPhone`, `SearchStartLaptop`, `SearchStartPhone`, `ShopLaptop`, `ShopPhone`, `SortLaptop`, `ThreadAndBeadLaptop`, `ThreadAndBeadPhone`
- **How it was seen:** Contrast of the pixels just inside each edge, on all 72 pieces in the live shop: 7 photographs stand out from the page by less than 1.3 to 1 (the lowest 1.19, Grey & White Thread-Wrapped Bangle Set) and 14 by less than 1.5. Against khadi, the bag panel's card, 10 are under 1.2, and the same bangle is 1.02 to 1. Tested the After on the live listing and in the drawer: each photograph keeps its shape and the dark ones look the same.
- **Pages:** All pieces and every listing, The bag drawer, Payment being confirmed, Shop by type, Home. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/piece/photograph.tsx:21`, `apps/storefront/src/components/piece/photograph.tsx:26`, `apps/storefront/src/components/piece/photograph.tsx:28`, `apps/storefront/src/components/piece/photograph.tsx:30`, `apps/storefront/src/components/piece/photograph.tsx:33`, `apps/storefront/src/components/piece/photograph.tsx:36`, `apps/storefront/src/components/piece/photo-well.tsx:25`, `apps/storefront/src/components/commerce/bag-drawer.tsx:126`, `apps/storefront/src/components/order/pending-page.tsx:191`

## 193. Previous and Next light up when pressed even when they lead nowhere

- **Priority:** Polish. **Kind:** ui.
- **Rules:** [FRM-52](../01-store-frame.md)
- **Why it matters:** The button answers the press and then nothing happens, so a shopper takes it for a fault. The page numbers beside it do the opposite: they work, and don't answer (ui-store-1).
- **In the old store:** The turned-off step adds `hover:bg-transparent` to the outline button's classes, which still hold `active:bg-khadi`.
- **Change:** In the outline variant write `not-aria-disabled:hover:bg-khadi not-aria-disabled:active:bg-khadi`, as the stepper does, and delete `hover:bg-transparent` from pagination.tsx. Every outline button that is off then stays still.
- **In the new store:** A button that leads nowhere doesn't light up.
- **Drawings:** `ShopLastPageLaptop`
- **How it was seen:** Pressed state forced on the first page's Previous in Storybook at 1,440 px: its fill goes from clear to rgb(244, 233, 214) while aria-disabled is true (lower picture). The other turned-off controls checked (Checkout, plus at its stop, Save changes) hold still.
- **Pages:** All pieces and every listing, on the first and last page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/ui/pagination.tsx:43`, `apps/storefront/src/components/ui/button-variants.ts:32`

## 251. On a wide screen, the Sort menu misses a quick arrow key, and it leaves more slowly than it comes

- **Priority:** Polish. **Kind:** interaction.
- **Rules:** [FRM-54](../01-store-frame.md)
- **Why it matters:** A shopper who presses Enter and then the down arrow quickly finds the menu still on Newest, so the next Enter keeps Newest. A press by keyboard needs no fade. And DESIGN.md says exits are no slower than entries: every other overlay keeps to that, and this one is half as long again.
- **In the old store:** The menu fades in over 100 ms and out over 150 ms, for the keyboard as for the mouse: transition-opacity duration-150 ease-in data-open:duration-100 data-open:ease-out. The keyboard is put on the chosen order only when the fade has ended (onOpenChangeComplete).
- **Change:** 1) Swap the two lengths: `duration-100 ease-in data-open:duration-150 data-open:ease-out`. 2) When a key opened it, skip the fade: in sort-control.tsx a press by Enter or Space has `event.detail === 0`; hand that to SortMenu, which adds `transition-none` to DropdownMenuContent. The chosen order then has the focus at once.
- **In the new store:** A quick arrow key moves in the menu at once, and the menu leaves faster than it comes.
- **Drawings:** `Overlays`
- **How it was seen:** Live store, 1,440 px, the menu's code already fetched. With the down arrow 60, 100 or 130 ms after Enter, the key was lost all three times and the highlight ended on Newest or never left the pill. With the fade switched off in the page, all three moved to Price, low to high. The lengths, 100 ms in and 150 ms out, were read from the running animations. ADR 0059 names those two numbers, so it needs a line when they change.
- **Pages:** All pieces, The four kinds of piece, A search's results, Item type pages, Craft pages, Search. **Widths:** 1440 px.
- **Old files:** `apps/storefront/src/components/ui/dropdown-menu.tsx:51`, `apps/storefront/src/components/listing/sort-menu.tsx:69`, `apps/storefront/src/components/listing/sort-menu.tsx:74`, `apps/storefront/src/components/listing/sort-control.tsx:87`

## 252. On a phone, the Sort sheet leaves still showing the old order as chosen

- **Priority:** Polish. **Kind:** interaction.
- **Rules:** [LST-2](../04-listings-and-search.md)
- **Why it matters:** The last thing a shopper sees is that their choice was not taken, and on a slow line the pill behind still says Newest too. On a wide screen the Sort menu moves its check before it closes, on purpose (ADR 0059). So one act is confirmed in one place and not in the other.
- **In the old store:** A tap on Price, low to high closes the sheet at once, but the filled dot and the yellow row stay on Newest as it slides away: aria-pressed=\{option.value === value\}, where value changes only when the new page comes.
- **Change:** Keep the press in the sheet: `const [picked, setPicked] = useState(value)`, call `setPicked(next)` first in choose(), and draw `aria-pressed={option.value === picked}`. Set it back to `value` when the sheet has closed. The sheet still leaves at once, so no time is added.
- **In the new store:** The new order is marked before the sheet leaves.
- **Drawings:** `Overlays`
- **How it was seen:** Live store, 390 px, read at every frame. In all of the frames before the page changed, the marked row was Newest while the sheet moved from 569 px to the bottom edge. On a slowed line the sheet had gone after 273 ms, and the pill said Newest until 720 ms. The right half of the picture is my trial: the row's mark set at the press, seen about 0.1 second into the exit.
- **Pages:** All pieces, The four kinds of piece, A search's results. **Widths:** 320, 390, 768, 1024 px.
- **Old files:** `apps/storefront/src/components/listing/sort-picker.tsx:44`, `apps/storefront/src/components/listing/sort-picker.tsx:45`, `apps/storefront/src/components/listing/sort-picker.tsx:69`
