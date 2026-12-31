# Interface gaps: Search and crafts

The 21 gaps on these pages, from the review of the old store's interface on 31 December 2026, the first to fix first. [The index](../interface.md) says how to read them.

## 32. Thread, bead and clay jewellery is described as cast in brass

- **Priority:** Fix first. **Kind:** interface, writing.
- **Rules:** [CRF-8](../06-crafts.md)
- **Why it matters:** A shopper reads that a ₹199 thread bangle belongs to a brass-casting craft. That is wrong about what they are buying, and a buyer who believed it has good reason to complain.
- **In the old store:** Under a thread-wrapped bangle set: "Dokra. Figures and ornaments cast in brass, bronze and bell metal by the lost-wax method." On Crafts of India the same words stand beside a hair pin wound in thread and cowries.
- **Change:** Give these pieces a craft of their own, for example "Thread and bead jewellery", with the summary "Bangles, necklaces and sets wound in thread and strung with beads, shells and clay." Until the owner approves one, don't draw the craft's passage on a piece whose materials name no metal.
- **Drawings:** `CraftsLaptop`, `CraftsPhone`, `SearchNoMatchLaptop`, `SearchNoMatchPhone`, `SearchStartLaptop`, `SearchStartPhone`, `ThreadAndBeadLaptop`, `ThreadAndBeadPhone`
- **How it was seen:** Live, 43 of 72 pieces are listed under Dokra. 9 of them list no metal at all, 36 list textile, clay or plant fibre, and none lists brass or bronze: a live search for "brass" answers "Nothing in the stall matches brass". The owner has put them under Dokra for now, so this is about the words a shopper meets meanwhile.
- **Pages:** A piece's page, Crafts of India, Dokra's page, A craft's page, Search. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/content/crafts/dokra.md:2`, `apps/storefront/src/components/piece/craft-passage.tsx:71`, `apps/storefront/src/components/editorial/craft-list.tsx:57`, `packages/shared/src/vocab/crafts.ts:82`

## 33. A craft's page keeps its pieces two screens down, and "See 43 pieces" doesn't lead to them

- **Priority:** Fix first. **Kind:** interface, layout.
- **Rules:** [CRF-1](../06-crafts.md), [CRF-2](../06-crafts.md)
- **Why it matters:** Someone who pressed "See 43 pieces" meets a long article and no piece. On a laptop the left half is empty and nothing there looks pressable. What a link promises should be what it opens.
- **In the old store:** \<details open …\> below 1,024 px; from 1,024 px "43 pieces for sale" is a link drawn as plain text (PLAIN\_FROM\_LG, lg:text-dust, lg:text-kajal); the index's "See 43 pieces" opens the top of the story
- **Change:** 1. Delete `open` from the \<details\>: it folds below 1,024 px, and lg:details-content:\[content-visibility:visible\] still shows it from there. 2. Delete PLAIN\_FROM\_LG, lg:text-dust and lg:text-kajal, so the figure looks like the link it is at every width. DESIGN.md's "an open accordion" changes with it.
- **Drawings:** `CraftsLaptop`, `CraftsPhone`, `KanthaLaptop`, `KanthaPhone`, `KanthaStoryLaptop`, `KanthaStoryPhone`, `ThreadAndBeadLaptop`, `ThreadAndBeadPhone`
- **How it was seen:** Live /crafts/dokra: the first photograph starts at 2,014 px on a 390 by 844 phone, 1,639 px at 768 and 1,412 px on a 1,440 by 900 laptop. With `open` removed in the page it started at 685 px on the phone, inside the first screen, and at 732 px at 768; at 1,440 the story still showed whole, so there the visible link is the fix. The figure's computed style at 1,440 is kajal with no underline.
- **Pages:** A craft's page, Crafts of India. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/editorial/craft-story.tsx:47`, `apps/storefront/src/components/editorial/craft-opening.tsx:66`, `apps/storefront/src/components/editorial/craft-list.tsx:61`, `apps/storefront/src/app/crafts/[handle]/page.tsx:69`, `apps/storefront/src/app/crafts/[handle]/page.tsx:77`

## 34. After pressing "43 pieces for sale", Back from a piece leaves the shopper stuck on that piece

- **Priority:** Fix first. **Kind:** interface.
- **Rules:** [FRM-7](../01-store-frame.md), [CRF-3](../06-crafts.md)
- **Why it matters:** Back changes the address to the craft's page, but the screen still shows the piece, scrolled somewhere into its middle. The shopper must press Back again. On a phone that link is the quickest way to the pieces, and Skip to content does the same to keyboard users on every page. Back must show the page its address names.
- **In the old store:** \<a href="#pieces"\> and \<a href="#content"\>: plain links, whose step in the browser's history the Next.js router doesn't know
- **Change:** Use next/link for both, as every other link here does: \<Link href=\{\{ hash: CRAFT\_PIECES \}\}\> in craft-opening.tsx and \<Link href=\{\{ hash: "content" \}\}\> in skip-link.tsx, with the same classes. Check that Skip to content still moves the focus.
- **In the new store:** Back returns to the craft's page, at the piece that was opened.
- **How it was seen:** Checked twice. Checked again on the live store: the address went back to the craft, and the piece stayed on the screen.On the live store at 390 and 1440 px: craft page, "43 pieces for sale", third piece, Back. The address was /crafts/dokra#pieces while the h1 was still "Black & White Thread-Wrapped Bangle Set". The same happened on /shop after Skip to content. Without the link, Back worked. After the press history.state was empty; when I gave that step the router's own state in the page, Back showed the craft at its pieces. The Link itself was not tested.
- **Pages:** A craft's page, Every page, after Skip to content. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/editorial/craft-opening.tsx:87`, `apps/storefront/src/components/layout/skip-link.tsx:7`

## 35. Search says "Nothing in the stall matches earrings" while the store sells sets with earrings

- **Priority:** Fix first. **Kind:** interface.
- **Rules:** [LST-17](../04-listings-and-search.md)
- **Why it matters:** The page states something untrue and turns away a shopper the store could have sold to. An empty result has to mean the store has none.
- **In the old store:** A piece is searched by its title, subtitle, craft, item type, kinds, materials, state, district, cluster and SKU. Its description and what's included are left out.
- **Change:** Add the piece's description ("About this piece") to searchTextOf. Leave what's included out: it also says "Blouse shown not included". Do it with the whole-word fix in the next search finding, or more text brings more false matches. Then SEARCH\_COVERS can read "Search looks at each piece's name and description, its craft, item type and place."
- **Drawings:** `SearchNoMatchLaptop`, `SearchNoMatchPhone`, `SearchStartLaptop`, `SearchStartPhone`
- **How it was seen:** Checked twice. Checked again on the live store: "Nothing in the stall matches earrings".Live searches on 31 December 2026: "earrings", "earring", "cotton saree", "kantha stitch saree", "notebook" and "gift" found nothing. The Red & White Round Cowrie set's own page says "One necklace and two earrings". "blue saree" found one piece, a yellow saree, though the Indigo Geometric Saree is described as "indigo-blue". "kantha saree", "sarees", "diaries" and "dhokra" work.
- **Pages:** Search. **Widths:** 390, 1440 px.
- **Old files:** `apps/backend/src/modules/catalog/shape.ts:354`, `apps/storefront/src/lib/search.ts:85`

## 36. With large text on a phone, the search box's hint is cut to "Search p"

- **Priority:** Fix first. **Kind:** layout.
- **Rules:** [FRM-72](../01-store-frame.md)
- **Why it matters:** The hint is the only visible label the box has, and a word being typed gets the same narrow window, about eight letters. The cost is modest, since the magnifying glass still says what the box is for, but the store's rule is that nothing is cut off at 200% text.
- **In the old store:** The field's inside space is `pl-13 pr-5` and grows with the text: 104 px and 40 px at 200%. An invisible clear button keeps more room at the right even while the field is empty.
- **Change:** In search-field.tsx add to the input `max-md:pl-[clamp(52px,calc(100vw*52/360),--spacing(13))] max-md:pr-[clamp(20px,calc(100vw*20/360),--spacing(5))]`, the pattern of `phoneInset5` in lib/layout.ts, and to the icon `max-md:left-[clamp(20px,calc(100vw*20/360),--spacing(5))] max-md:size-[20px]`. In theme.css add `:placeholder-shown::-webkit-search-cancel-button { display: none }`.
- **In the new store:** The hint keeps its words, because the room round it stops growing.
- **Drawings:** `SearchLargeText`
- **How it was seen:** Checked twice. Seen again in the live picture at 200% text. It counts as serious because words are cut off, but it costs a shopper little.Live /search at 390 by 844 px with the text at 200%: the hint needs 191 px, and the picture shows it cut after "Search p", with no "..." while the field has the focus. At 150% it fits. With the After applied in the page the whole hint shows. The same component cuts the not-found page's longer hint at 320 px with ordinary text ("Search pieces, crafts or d...").
- **Pages:** Search, before a word. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/components/layout/search-field.tsx:59`, `apps/storefront/src/components/layout/search-field.tsx:53`, `apps/storefront/src/app/theme.css:381`

## 113. Some links look like plain words until the pointer is on them

- **Priority:** Fix next. **Kind:** colors, interface, layout.
- **Rules:** [FRM-41](../01-store-frame.md)
- **Why it matters:** A shopper can't tell which words lead somewhere, and on a laptop the craft page's own way to its pieces reads as a statistic. A link's colour or underline shouldn't be missing where there is a link.
- **In the old store:** From 1,024 px "29 pieces for sale" drops its green and underline (`lg:no-underline lg:text-dust`), beside "Birbhum, West Bengal", which is no link. A piece's name in the bag and on an order is `text-kajal no-underline`, the same as a name that has no link.
- **Change:** Delete `PLAIN_FROM_LG`, `lg:text-dust` and `lg:text-kajal` in craft-opening.tsx, so the figure keeps its phone look. On the names, replace `no-underline hover:underline` with `underline decoration-1 underline-offset-4 hover:decoration-2`, still in kajal.
- **Drawings:** `BagChangedPhone`, `BagLaptop`, `BagPhone`, `KanthaLaptop`, `OrderCancelledCashPhone`, `OrderDeliveredPhone`, `OrderFailedDeliveryPhone`, `OrderOnItsWayLaptop`, `OrderOnItsWayPhone`, `OrderPlacedCashPhone`, `OrderPlacedLaptop`, `OrderPlacedPhone`, `OrderReturnAskedPhone`, `ThreadAndBeadLaptop`
- **How it was seen:** Live Kantha page at 1440 px: the linked 29 and the unlinked Birbhum are both rgb(34,28,22), their labels both rgb(107,97,87), none underlined. On the same live page at 390 px the link is neem and underlined. The comment above it says this is meant, so the finding is against that choice. The bag and order names are read from the code and from story pictures.
- **Pages:** A craft's page, Your bag, Order placed, An order's page, An order (account), An order by its link, Order confirmation. **Widths:** 390, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/editorial/craft-opening.tsx:66`, `apps/storefront/src/app/bag/page.tsx:111`, `apps/storefront/src/components/order/order-record.tsx:53`, `apps/storefront/src/components/order/order-detail.tsx:90`, `apps/storefront/src/components/editorial/craft-opening.tsx:80`, `apps/storefront/src/components/editorial/craft-opening.tsx:90`

## 114. Dokra comes from Bankura on one page and from Birbhum on every piece

- **Priority:** Fix next. **Kind:** interface, writing.
- **Rules:** [PRD-35](../05-product-page.md)
- **Why it matters:** The sentence says where a craft belongs but fills in where the piece was bought, so the store gives one craft two homes. On a store that sells by place, that costs trust.
- **In the old store:** Crafts of India and Dokra's page: "Bankura, West Bengal". Every Dokra piece: "Dokra, a craft of Birbhum, West Bengal."
- **Change:** Write a piece's line as where the piece is from, as it already does when a village is named: "Dokra from Birbhum, West Bengal." The craft's home then stays on the craft's own page.
- **In the new store:** This jewellery is a craft of its own from Bankura, and so is each of its products. Dokra shows once the store sells a piece of cast metal (CRF-8).
- **Drawings:** `CraftsLaptop`, `CraftsPhone`, `SearchNoMatchLaptop`, `SearchNoMatchPhone`, `ThreadAndBeadLaptop`, `ThreadAndBeadPhone`
- **How it was seen:** Live: 43 of 43 Dokra pieces say "a craft of Birbhum", while the crafts index and the Dokra page say Bankura. A live search for "bankura" answers "Nothing in the stall matches bankura". ADR 0120 means this line to say where the craft is at home, but provenance() reads the piece's own district.
- **Pages:** Crafts of India, Dokra's page, A piece's page, A craft's page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/product.ts:273`, `apps/storefront/src/lib/crafts.ts:64`, `packages/shared/src/vocab/crafts.ts:89`, `apps/storefront/src/components/listing/craft-pieces.tsx:50`, `apps/storefront/src/lib/piece.ts:43`

## 115. On a laptop, a search shows no price until you scroll, because other things stand above the results

- **Priority:** Fix next. **Kind:** interface, layout.
- **Rules:** [LST-22](../04-listings-and-search.md)
- **Why it matters:** A shopper who typed "saree" wants sarees and their prices, and first gets pictures of bangles and diaries and two boxes that do the same job. It breaks the rule that the most important content comes first. DESIGN.md asks for the row "in every filtered and sorted state", so this is against the document.
- **In the old store:** Above the results stand the header's own search box (empty), the Shop by type row, which leads away from the results, and a second search box holding the word.
- **Change:** First step, small: in app/search/page.tsx draw `<TypeRail>` only when `whole.total === 0`, where a shopper needs another way on. Second step, for the owner to decide: from 1,024 px keep one box, with `lg:hidden` on the results' `SearchPageForm` and the word shown in the header's box while the results are open. ADR 0155 turned that down because the word would stay as the shopper moves on, so it has to clear on leaving.
- **Drawings:** `SearchNoMatchLaptop`, `SearchResultsLaptop`, `SearchResultsPhone`
- **How it was seen:** Live /search?q=saree at 1366 by 768 px: the first photograph starts at 556 px, the first name at 894 px and its price ends at 947 px, all but the photograph below the screen. At 1440 by 900 the price ends at 955 px. Hiding the second box in the page lifts everything 52 px and hiding the row another 144 px: the price then ends at 751 and 759 px, inside both screens. On a 390 px phone the row alone takes 136 px.
- **Pages:** Search results, Search. **Widths:** 390, 1024, 1366, 1440 px.
- **Old files:** `apps/storefront/src/app/search/page.tsx:54`, `apps/storefront/src/components/listing/search-page.tsx:192`, `apps/storefront/src/components/layout/site-header.tsx:59`

## 116. "red saree" finds a magenta and a maroon saree, and misses the red one

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [LST-20](../04-listings-and-search.md)
- **Why it matters:** Colour is how people look for a saree. Two wrong pieces under "2 pieces for red saree" look like the store's whole answer, so the shopper stops there.
- **In the old store:** piece.search\_text.includes(spelling): a word matches inside any other word, so "red" matches "many-coloured"
- **Change:** Match from the start of a word first: (" " + piece.search\_text).includes(" " + spelling). Only when no piece matches that way, fall back to today's match inside a word, so "pot" still finds a teapot. ADR 0123 needs a line for it.
- **In the new store:** Whole words count first, so "red saree" finds the red one.
- **How it was seen:** Live /search?q=red+saree gives 2 pieces. The word "red" is in neither one's name or subtitle; both subtitles say "many-coloured". The Vermilion Floral Band Saree, which is red in its photograph and has a "matching red fringe" in its description, is missing. "red" alone gives 31 pieces. The new match was not tested.
- **Pages:** Search. **Widths:** 390, 1440 px.
- **Old files:** `apps/backend/src/modules/catalog/resolver.ts:84`

## 117. A search that finds nothing shows no piece to buy

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [LST-21](../04-listings-and-search.md)
- **Why it matters:** Every other dead end in the store, the not-found page and filters that match nothing, ends with a row of pieces. This one, where the shopper has just said what they want, ends with two pills and empty space.
- **In the old store:** The aside, the heading, two lines of help, a bare WhatsApp link, then the crafts
- **Change:** After "Browse by craft", draw the not-found page's own row, \<JustInRow pieces=\{…\} className="mt-12 lg:mt-16" /\>, from the stall's answer that app/search/page.tsx already reads. And write the shopper's word into the WhatsApp message, as orderWhatsAppHref does with an order's number: ?text=Looking for: earrings
- **Drawings:** `SearchNoMatchLaptop`, `SearchNoMatchPhone`
- **How it was seen:** Live search-none and search-typo at five widths: no piece card. At 390 px about 280 px stand empty between the pills and the footer. The WhatsApp link is wa.me with no text (packages/shared/src/business.ts:235). Shop by type now stands above the field, which the earlier report asked for.
- **Pages:** Search, no match. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/listing/search-page.tsx:255`, `apps/storefront/src/app/search/page.tsx:56`

## 118. A misspelt item type gets no "Did you mean"

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [LST-19](../04-listings-and-search.md)
- **Why it matters:** "kanta" is helped to Kantha, but one slip in saree or jewellery, the things most people type, meets a dead end. The same mistake should get the same help.
- **In the old store:** The guess is weighed against the names of crafts alone, and COMMON\_SPELLINGS holds sari, saris and jewelry
- **Change:** Weigh the word against the item types for sale too, with the same edit distance, and offer the closest: "Did you mean Saree?" Add "sadi" to COMMON\_SPELLINGS, which needs the owner's approval.
- **Drawings:** `SearchNoMatchLaptop`, `SearchNoMatchPhone`
- **How it was seen:** Live: "sareee", "jwellery", "dairy" and "sadi" each gave "Nothing in the stall matches" with no suggestion. "kanta" gave "Did you mean Kantha?".
- **Pages:** Search, no match. **Widths:** 390, 1440 px.
- **Old files:** `apps/backend/src/modules/catalog/resolver.ts:97`, `packages/shared/src/vocab/crafts.ts:232`, `packages/shared/src/vocab/spellings.ts:13`

## 119. Back into page 2 of a craft's pieces opens the start of the list, not the piece

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [CRF-4](../06-crafts.md)
- **Why it matters:** The shopper scrolls down again after every piece they look at. The shop's own list returns to the exact place, so the same act behaves in two ways.
- **In the old store:** Next, Sort and the filters lead to /crafts/dokra?page=2#pieces, and the #pieces stays in the address
- **Change:** Once the page has landed on its pieces, take the part out of the address: history.replaceState(null, "", location.pathname + location.search), after the scroll in LandOnPart. Do it for the craft's page alone (a prop), since Help's addresses are worth sharing with their part.
- **In the new store:** Back opens the list at the piece the shopper left.
- **How it was seen:** Live at 390 px: Next, scrolled to the 15th piece at 4,139 px, opened it, Back: the page stood at 1,793 px, the start of the pieces. With #pieces taken out of the address in the page, the same steps came back to 4,139 px. A craft opened at an address with a sort and no # also kept its place.
- **Pages:** A craft's page. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/components/listing/craft-pieces.tsx:39`, `apps/storefront/src/components/layout/land-on-part.tsx:13`

## 120. Cancel on a phone's search sends the shopper back to the top of the list

- **Priority:** Fix next. **Kind:** interaction, interface.
- **Rules:** [LST-23](../04-listings-and-search.md)
- **Why it matters:** Cancel means "as I was". Halfway down a long list, a change of mind costs the whole scroll again, while the phone's own Back keeps the place.
- **In the old store:** \<Link href=\{cancel\}\>: a new visit to the page the shopper came from
- **Change:** Keep the link for a page without scripts, and with them go back instead: onClick calls router.back() and stops the link when the shopper came from a page of the store. It can live in the shell's islands file, so no page loads a new one.
- **In the new store:** Cancel goes back to the very place in the list.
- **How it was seen:** Live /shop at 390 px, scrolled to 2,300 px, search icon, Cancel: /shop opened at 0 px. The change was not tested.
- **Pages:** Search. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/components/listing/search-page.tsx:142`

## 239. Pressing Search with nothing typed flashes the logo, and then Cancel leads to Home instead of the page the shopper came from

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [LST-23](../04-listings-and-search.md)
- **Why it matters:** An easy slip on a phone, for example after clearing the field. The screen goes to the logo and comes back the same, which looks like a fault. After it, Cancel drops a shopper who was looking at sarees on the home page. An action with nothing to do should do nothing, and ADR 0165 already says so while a search waits ("a press with no word does nothing"). The code's own note says that Cancel leads to the page the shopper came from.
- **In the old store:** if (searching && !term) return
- **Change:** if (!term.trim() && (searching \|\| document.querySelector("\[data-search-start\]:not(\[style\*=none\])"))) returnOn the search screen itself a press with no word then does nothing: the field keeps the focus and Cancel keeps its way back. From any other page an empty search still opens the search screen, as ADR 0165 has it. The line sits in the script every page loads, and ADR 0165 left a piece's page 0.1 KB under its limit, so measure it (npm run check does).
- **In the new store:** On the search page, Search with nothing typed does nothing. The cursor stays in the field.
- **How it was seen:** Live store at 390 px, opened from /shop?type=saree. Cancel pointed at /shop?type=saree. After Search with an empty field: loader at 15 ms, the same screen again at 1,582 ms, the address /search?q=, one more step in the history (3 to 4), and Cancel pointed at / and opened Home. The cause is that the page now comes from /search itself, which cancelSearchHref answers with Home. With the After's rule added in the page, the same press changed nothing, the history stayed at 3 and Cancel opened /shop?type=saree.
- **Pages:** Search before a word. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/components/layout/shell-islands.tsx:107`, `apps/storefront/src/lib/search.ts:80`

## 194. A craft with nothing for sale still offers "0 pieces for sale" as a link

- **Priority:** Polish. **Kind:** interface.
- **Rules:** [CRF-6](../06-crafts.md)
- **Why it matters:** The link scrolls the shopper past the whole story to "No pieces here right now", which the 0 had already told them.
- **In the old store:** href: `#${CRAFT_PIECES}` whatever the count
- **Change:** Give the figure its href only when count is above 0. It is then drawn as plain text, as the district is.
- **In the new store:** A craft with nothing for sale says so in plain words, without a link.
- **Drawings:** `CraftNothingPhone`
- **How it was seen:** Live /crafts/sabai at 390 px: "0 pieces for sale" is underlined in neem, and "0 Sabai pieces" is at 1,798 px, over the empty panel. The store's lists leave this craft out, so few shoppers reach it.
- **Pages:** A craft's page, sold out. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/lib/crafts.ts:133`

## 195. The cross that clears the search field is a small target

- **Priority:** Polish. **Kind:** accessibility.
- **Rules:** [FRM-20](../01-store-frame.md)
- **Why it matters:** A thumb that misses the cross puts the cursor in the words instead. WCAG 2.5.8 asks for 24 px once a site sets the size itself.
- **In the old store:** ::-webkit-search-cancel-button \{ width: 1.25rem; height: 1.25rem \} : 20 by 20 px.
- **Change:** width: 1.5rem; height: 1.5rem, with the mask at `center / 1.25rem no-repeat`, so the drawn cross stays the same size and 24 by 24 px takes the press.
- **In the new store:** The cross takes a press on 24 by 24 px.
- **Drawings:** `SearchWordLargeText`
- **How it was seen:** On the live search at 390, clicks every 2 px: the field cleared only from 10 px over the middle to 8 px under it, and from 26 to 44 px in from its right edge.
- **Pages:** Search, Every page's header from 1,024 px. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/app/theme.css:381`

## 196. The line that explains the search box stands far from it, between the crafts and the types

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [LST-32](../04-listings-and-search.md)
- **Why it matters:** The advice reads as a caption for the tiles under it, not as help for the box. Things that belong together should be nearer to each other than to anything else.
- **In the old store:** Field, "Browse by craft" with its pills, then `<p className="mt-6 max-w-measure text-small text-dust">Search looks at piece names...`, then on a phone the type tiles with no visible heading.
- **Change:** Move the `<p>` to straight after the search form with `mt-3` in place of `mt-6`, and on the phone's start give the tiles a visible "Shop by type" in `text-h3`, as "Browse by craft" has. DESIGN.md's "Search page" changes with it.
- **Drawings:** `SearchStartLaptop`, `SearchStartPhone`
- **How it was seen:** Live /search: at 390 px the box ends at 60 px and the line starts at 192 px, 24 px under the pills and 24 px over the tiles. At 1440 px it starts 159 px under the box. With the After applied in the page it starts 12 px under the box at both, and the phone's whole start still ends by about 400 px.
- **Pages:** Search, before a word. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/listing/search-page.tsx:155`, `apps/storefront/src/components/listing/search-page.tsx:163`

## 197. The opening sentence of Crafts of India lines up with nothing under it

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-62](../01-store-frame.md)
- **Why it matters:** The sentence and the second craft start on two different lines, which looks like a slip. It breaks the rule that a page keeps to a few shared edges.
- **In the old store:** The page's head is twelve columns 24 px apart with the sentence from the eighth (`lg:col-span-7`, `lg:col-span-5`), over a list of two halves 48 px apart.
- **Change:** In page-head.tsx use the list's own columns: `lg:grid-cols-2 lg:gap-x-12` on the grid, and no `lg:col-span-*` on the h1 and the sentence. A kind of piece's page uses the same head, so look at its sentence too.
- **Drawings:** `CraftsLaptop`
- **How it was seen:** Live /crafts: the sentence starts at 843 px and the second craft at 744 px at 1440 px wide; 754 and 664 px at 1280; 605 and 536 px at 1024. With the After applied in the page both start at 744, 664 and 536 px, and at 1280 and 1440 px the sentence fits on one line where it now leaves "of it." on a second.
- **Pages:** Crafts of India. **Widths:** 1024, 1280, 1440 px.
- **Old files:** `apps/storefront/src/components/layout/page-head.tsx:7`, `apps/storefront/src/components/layout/page-head.tsx:9`, `apps/storefront/src/components/editorial/craft-list.tsx:24`

## 198. With large text, Cancel on the phone's search is pushed in from the left edge

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-72](../01-store-frame.md)
- **Why it matters:** Everything else on the screen starts on one line and Cancel doesn't. DESIGN.md's Left Edge Rule calls that wrong.
- **In the old store:** `gap-2` on the form and `-mr-2 ... px-2` on Cancel: once Cancel goes under the box, its own padding pushes the word in.
- **Change:** `gap-x-4 gap-y-2` on the form and `-mx-2` in place of `-mr-2` on Cancel. On one line nothing moves.
- **In the new store:** Cancel stands on its own line, at the left edge.
- **Drawings:** `SearchLargeText`, `SearchWordLargeText`
- **How it was seen:** Live /search at 390 px with the text at 200%: Cancel starts at 56 px, and the box, the heading and the pills at 40 px. In the story at 150% it is 42 and 30 px. With the After applied in the page it starts at 40 px at 200%, and at ordinary size the box (286 px wide) and Cancel stay exactly where they were.
- **Pages:** Search, before a word. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/components/listing/search-page.tsx:64`, `apps/storefront/src/components/listing/search-page.tsx:144`

## 199. Search doesn't say that it also finds materials

- **Priority:** Polish. **Kind:** writing.
- **Rules:** [LST-32](../04-listings-and-search.md)
- **Why it matters:** This line helps most when a search found nothing, and it leaves out a word that would work, such as beads or paper. Help text should match what the page does.
- **In the old store:** "Search looks at piece names, crafts, item types and districts."
- **Change:** "Search looks at piece names, crafts, item types, materials and places."
- **Drawings:** `SearchNoMatchLaptop`, `SearchNoMatchPhone`, `SearchStartLaptop`, `SearchStartPhone`
- **How it was seen:** Live searches: beads finds 31 pieces, metal 35, paper 6, clay 2 and west bengal 72. The backend's searchTextOf reads the materials, the state and the village too. The new line keeps to three lines at 320 px, tried in the page.
- **Pages:** Search. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/search.ts:85`

## 200. Saree is spelt sari in the store's words about Kantha

- **Priority:** Polish. **Kind:** writing.
- **Rules:** [CRF-5](../06-crafts.md)
- **Why it matters:** The same garment is spelt two ways on one page, which reads as careless. One thing keeps one name.
- **In the old store:** "traditionally worked through layers of old saris and dhotis", "the sari borders", "kantha-stitched saris"
- **Change:** "old sarees and dhotis", "the saree borders", "kantha-stitched sarees"
- **Drawings:** `CraftsLaptop`, `CraftsPhone`, `KanthaLaptop`, `KanthaPhone`, `KanthaStoryLaptop`, `KanthaStoryPhone`
- **How it was seen:** The summary stands on all 29 live Kantha pieces, 11 of them named "… Saree". The menu tile, the counts, the glossary and the search's own spelling list (sari leads to saree) all use saree. The file has "saris" 3 times and "sari" once.
- **Pages:** Kantha's page, Crafts of India, A piece's page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/content/crafts/kantha.md:2`, `apps/storefront/content/crafts/kantha.md:16`, `apps/storefront/content/crafts/kantha.md:24`
