# Interface gaps: Every page: header, menu, footer and loading

The 38 gaps on these pages, from the review of the old store's interface on 31 December 2026, the first to fix first. [The index](../interface.md) says how to read them.

## 37. A screen reader is told the name of the page just left, not the one that opened

- **Priority:** Fix first. **Kind:** accessibility, interface.
- **Rules:** [FRM-6](../01-store-frame.md)
- **Why it matters:** A blind shopper presses Jewellery and hears the home's heading, then presses Textiles and hears "Jewellery". On almost every press they are told they are somewhere they are not. A status message must be true (WCAG 4.1.3).
- **In the old store:** \<span className="sr-only"\>Loading\</span\> in the loader, so Next.js finds no title and reads out the first h1 in the document: the hidden page the shopper just left
- **Change:** In Loading(): \<h1 className="sr-only"\>Loading\</h1\>. It comes first in the document, so the store says "Loading" and never the old name. The new page is then named by moving the focus to it (interface-home-shell-2).
- **In the new store:** "Loading" is said first, then the new page's name.
- **How it was seen:** Live store, 1440 px, reading Next.js's announcer after each press. Home to Jewellery said "Kantha, unpacked on 21 December"; Jewellery to Textiles said "Jewellery"; Home to a saree and Home to the new batch both said the home's heading; the error page said it too. Tested the After by adding that h1 as the loader appeared: opening a saree then said only "Loading".
- **Pages:** Home, Every page reached by a link, Textiles, Art, About, Search results, A piece's page, from Similar pieces, Crafts of India, A craft's page, Create an account, Grievance redressal, Forgot password. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/feedback/page-loader.tsx:56`, `apps/storefront/src/components/layout/shell-islands.tsx:67`, `apps/storefront/src/components/feedback/page-loader.tsx:22`, `apps/storefront/src/components/feedback/page-loader.tsx:53`, `apps/storefront/src/app/layout.tsx:37`, `apps/storefront/src/app/layout.tsx:43`

## 38. Open a piece or turn a page by keyboard, and you are left at the foot of the page

- **Priority:** Fix first. **Kind:** accessibility, interface.
- **Rules:** [FRM-5](../01-store-frame.md), [FRM-6](../01-store-frame.md)
- **Why it matters:** A shopper who can't use a mouse presses Tab on a piece's page and jumps to the footer. They go through the footer and the whole header to reach the piece they opened, every time. WCAG 2.4.3 Focus Order.
- **In the old store:** The new page opens at its top, but nothing moves the keyboard's place there. After a card it falls into the footer. After Next it stays on the Next button, 3,164 px down, while the screen shows the top. pagination.tsx's own comment says that the old store moved the focus after a page turn and this one doesn't yet.
- **Change:** When the next page has taken the loader's place, and after a page number is pressed, focus its heading: `<h1 tabIndex={-1}>` and `h1.focus({ preventScroll: true })`, with no ring on it, as theme.css does for main. Leave Back alone: it already returns to the right card.
- **In the new store:** The focus goes to the new page's heading.
- **How it was seen:** Live. /shop at 1,440 px, Enter on the first card: focus on nothing, the next Tab lands on the footer's logo (the page scrolls to 2,012 px), and it takes 25 presses to reach the piece page's own first link. The same at 390 and 900 px. From page 2, Enter on Next: 49 presses to the first card of page 3. With the piece's h1 focused by hand, the next Tab went to 'Kantha', the first link after the name.
- **Pages:** All pieces, The four kinds of piece, Home, Every page reached by a link in the page, A piece's page, Search results, A piece's page, from Similar pieces, Crafts of India, A craft's page, Sign in, Create an account, Forgot password, Help, Policies. **Widths:** 390, 900, 1440 px.
- **Old files:** `apps/storefront/src/components/layout/shell-islands.tsx:67`, `apps/storefront/src/app/layout.tsx:37`, `apps/storefront/src/components/ui/pagination.tsx:10`, `apps/storefront/src/components/listing/listing-pagination.tsx:43`, `apps/storefront/src/components/feedback/page-loader.tsx:30`, `apps/storefront/src/app/layout.tsx:43`, `apps/storefront/src/components/layout/skip-link.tsx:8`

## 39. With reduced motion, the loading screen is a still logo that never says it is loading

- **Priority:** Fix first. **Kind:** interface, motion.
- **Rules:** [FRM-56](../01-store-frame.md)
- **Why it matters:** The moving ring is the only sign that something is on its way. A shopper who has asked their phone for less motion sees an empty page with a still logo, which looks finished or broken, and on a slow line it can stay for seconds. The rule: a state is never shown by motion alone, so it also needs a word, an icon or a colour.
- **In the old store:** \<span className="sr-only"\>Loading\</span\>\<Mark sewing className="size-18" /\>, whose ring has motion-reduce:animate-none
- **Change:** Show the word that is already there, to these shoppers alone: \<span className="sr-only motion-reduce:not-sr-only motion-reduce:order-last motion-reduce:text-small motion-reduce:font-medium motion-reduce:text-dust"\>Loading\</span\>, and add flex-col gap-3 to the two boxes round it. Say so in DESIGN.md, "The loader and empty states".
- **Drawings:** `LoaderPhone`, `Progress`
- **How it was seen:** Storybook's loader at 390 px: 20 running animations with full motion, 0 with reduced motion, and no visible word in either. Two pictures 0.7 s apart under reduced motion are the same. DESIGN.md and ADR 0159 ask for a still ring and no words, so this is reported against them. The After was tried in the page: "Loading" stands 12 px under the mark (motion-store/loader-reduced-after.jpg).
- **Pages:** Every page while it loads, Search while it waits, Home, Every page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/feedback/page-loader.tsx:56`, `apps/storefront/src/components/feedback/page-loader.tsx:57`, `apps/storefront/src/components/layout/mark.tsx:55`, `apps/storefront/src/components/feedback/page-loader.tsx:22`

## 222. Press Menu twice quickly and you land on Sign in; press Filters twice and it ticks a filter you never chose

- **Priority:** Fix first. **Kind:** interaction.
- **Rules:** [FRM-66](../01-store-frame.md)
- **Why it matters:** Many people press everything twice. On a phone they can never open the menu: they are taken to Sign in every time. Sort and All types flash and shut, so they look broken, and Filters quietly hides most of the shop behind a tick they didn't make. A control has to survive a quick second press.
- **In the old store:** A sheet takes presses from its first moment. The second press of a double press lands on whatever has just slid under the finger, or on the dark scrim, which closes the sheet.
- **Change:** In components/ui/sheet.tsx, once for every sheet: remember when it opened, and for the first 400 ms let a press on it or on its scrim do nothing. In Sheet, wrap onOpenChange: when details.reason is "outside-press" and it opened under 400 ms ago, call details.cancel() and return. On SheetContent's popup, onClickCapture calls preventDefault() and stopPropagation() in the same 400 ms. Dialog and the Sort menu (dropdown-menu.tsx) need only the first half, so that a second tap on a photograph still reaches the full-screen viewer.
- **In the new store:** For 0.4 s after a drawer opens, a second press does nothing.
- **Drawings:** `Overlays`
- **How it was seen:** Checked twice. Checked again on the live store with a finger, 120 and 250 ms apart: Menu tapped twice opened Sign in each time. Filters tapped twice opened and shut; the reviewer's second tap ticked a box.Live store, 390 px, touch, presses 120 to 250 ms apart. Menu twice: the page became /login (also at 768 px), because Sign in sits exactly under the menu button. Filters twice, 250 ms apart: Spectacle case ticked and the button reads Show 7 spectacle cases. All types and Sort twice: closed again (Sort also at 1,024 and 1,440 px). By keyboard, Space twice on Filters ticks the first box, and Enter twice on Menu opens and shuts it. Tried in the live page with a listener that drops presses for 400 ms after a sheet appears: Menu, Filters and Sort all stayed open with nothing ticked, at 120 and at 250 ms. The code in After itself was not run. Base UI's dialog does give the reason outside-press and a cancel().
- **Pages:** Every page: header, menu, footer, loading, All pieces, Item type pages, Craft pages, Search, Home. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/ui/sheet.tsx:25`, `apps/storefront/src/components/ui/sheet.tsx:65`, `apps/storefront/src/components/ui/dialog.tsx:25`, `apps/storefront/src/components/ui/dropdown-menu.tsx:25`, `apps/storefront/src/components/layout/menu-drawer.tsx:105`, `apps/storefront/src/components/listing/filter-sheet.tsx:130`, `apps/storefront/src/components/listing/sort-control.tsx:87`, `apps/storefront/src/components/layout/mobile-nav.tsx:67`, `apps/storefront/src/components/ui/sheet.tsx:68`, `apps/storefront/src/components/ui/sheet.tsx:37`, `apps/storefront/src/components/layout/menu-drawer.tsx:119`, `apps/storefront/src/components/ui/dialog.tsx:43`, `apps/storefront/src/components/listing/type-sheet.tsx:46`, `apps/storefront/src/components/listing/type-sheet.tsx:62`

## 128. Art is in the main menu, but its page is empty

- **Priority:** Fix next. **Kind:** interface, writing.
- **Rules:** [FRM-3](../01-store-frame.md), [LST-21](../04-listings-and-search.md)
- **Why it matters:** One of the four kinds in the shop's main menu opens on "No pieces here right now", on every page of the store. A new shopper can take that for a store with little in it. Crafts and types with nothing for sale are left out of every list, and kinds are not, so the same thing is done two ways.
- **In the old store:** KINDS holds kind("Art", "art") whatever the stall holds, so the header, the phone menu and the not-found page's pills all lead there
- **Change:** Delete kind("Art", "art") from KINDS until a piece of art is for sale, and put the line back with the first one. Later, hide a kind with no piece for sale, as the menu's crafts and Shop by type already do.
- **Drawings:** `Main`, `MenuPhone`, `NotFoundLaptop`, `NotFoundPhone`
- **How it was seen:** Live store on 31 December 2026: /shop/art shows "No pieces here right now" over "See all pieces"; the other three kinds show 15, 13 and 44 pieces, which make up all 72. ADR 0055 keeps the kinds in code so that the header needs no read, and accepts that a kind can empty; this is reported against that record.
- **Pages:** Header, Phone menu, Page not found, Art (/shop/art), Art, Not found, A craft with nothing for sale. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/layout/navigation.ts:32`, `apps/storefront/src/app/not-found.tsx:72`, `apps/storefront/src/components/listing/listing-page.tsx:111`, `apps/storefront/src/components/listing/scope-empty.tsx:15`, `apps/storefront/src/components/listing/scope-empty.tsx:17`, `apps/storefront/src/components/listing/scope-empty.tsx:18`

## 129. With large text, the footer's links run together as one block of words

- **Priority:** Fix next. **Kind:** interface, layout.
- **Rules:** [FRM-72](../01-store-frame.md)
- **Why it matters:** Someone who reads with large text sees "Delivery and returns Cash on delivery Where's my order? Help and contact" as nine lines in a row, with no underline and no space to say where one link ends. The space between groups should be clearly larger than the space inside one.
- **In the old store:** Each footer link is `min-h-11` with no padding above or below. Once a link wraps, its own lines stand as far apart as two different links do. The two sentences of the announcement bar have no gap on a phone either (`flex-col`, no `gap-y`).
- **Change:** Add `py-2` to LINK in site-footer.tsx, as the menu's help rows already have for this reason (menu-sections.tsx:114), and `gap-y-1` to the announcement bar's row. A link on one line stays 44px tall, so nothing changes at the normal text size.
- **Drawings:** `HelpLargeText`, `HomeLargeText`, `PieceLargeText`, `SearchLargeText`, `SearchWordLargeText`, `SortLargeText`
- **How it was seen:** Live home at 390px with text at 200%: 11px between two lines of one link, and the same 11px between one link and the next. With `py-2` tried in the page it is 11px inside a link and 43px between links. At 320px and normal text the first link wraps too, and there the gaps are 6px and 15px. In the 200% picture the bar's two sentences are three evenly spaced lines.
- **Pages:** Every page with a footer, Announcement bar, Every page's footer, Every page. **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/components/layout/site-footer.tsx:21`, `apps/storefront/src/components/layout/announcement-bar.tsx:21`, `apps/storefront/src/components/layout/site-footer.tsx:22`, `apps/storefront/src/components/layout/site-footer.tsx:24`

## 130. With large text on a phone, words are cut in two: "Multicolou / r", "21 Decem / ber"

- **Priority:** Fix next. **Kind:** interface, layout, typography.
- **Rules:** [FRM-17](../01-store-frame.md), [FRM-72](../01-store-frame.md)
- **Why it matters:** Shoppers who need large text meet broken words in the names of the pieces and in the first heading of the store. The cards stay two across when there is no longer room for one long word in each.
- **In the old store:** const GRID = "grid grid-cols-2 gap-x-3 …"; --text-display: clamp(2.25rem, …, 3.5rem); the day in the home's heading is joined by a no-break space
- **Change:** GRID: `grid ${phonePairs} gap-x-3 …`, the helper in lib/layout.ts that the craft tiles already use. --text-display: min(clamp(2.25rem, …, 3.5rem), 16vw), in DESIGN.md too. In the home's heading alone, write the day with a plain space.
- **In the new store:** With large text the pieces stand in one column, and a long word gets a line of its own.
- **Drawings:** `HomeLargeText`
- **How it was seen:** Text at 200%, 390 px, live. Five names on the first page of Jewellery break as 'Multicolou / r', 'Geometri / c' breaks on the missing page, and the home's heading breaks as '21 Decem / ber' (at 320 and 360 px also 'unpack / ed'). Tried in the page: with phonePairs no name breaks, and at normal text the grid is still two across at 320 px (134 px each). With 16vw and the plain space the heading breaks no word at 320, 360 or 390 px. The heading then grows from 36 to 62 px, not 72, and nothing changes at normal text: it takes the same lines at six widths.
- **Pages:** Home, All pieces, Jewellery, A craft's page, Page not found, One type, Filters on, No match, Page 2, One batch, Textiles, Home and living. **Widths:** 320, 360, 390 px.
- **Old files:** `apps/storefront/src/components/piece/piece-card.tsx:42`, `apps/storefront/src/app/theme.css:55`, `apps/storefront/src/lib/home.ts:70`, `apps/storefront/src/lib/layout.ts:101`, `packages/shared/src/dates.ts:121`

## 131. Try again on the error page shows no sign that it is trying

- **Priority:** Fix next. **Kind:** accessibility, interface.
- **Rules:** [FRM-64](../01-store-frame.md)
- **Why it matters:** On a slow line the press looks dead, so people press again or leave, and when it fails a second time the page looks exactly the same. DESIGN.md says a button that is working takes its progressive form.
- **In the old store:** \<button … onClick=\{retry\}\>Try again\</button\>
- **Change:** const \[trying, start\] = useTransition(), onClick=\{() =\> start(retry)\}, aria-busy=\{trying \|\| undefined\}, and the label \{trying ? "Trying again" : "Try again"\}, as DESIGN.md's Loading button does. If it fails again, change the sentence to "It still didn't load." The error page is in every page's script, so leave the spinner out if the weight check complains.
- **Drawings:** `ErrorTryingPhone`
- **How it was seen:** Live store, 390 px: cut the shop's answer short in my browser to bring up the real error page, then held the next answer back 4 s and pressed Try again. At 0.3, 1.3 and 3.3 s the button read "Try again" with the same fill, no aria-busy and no loader. After it failed again nothing on the page had changed. The After is not tested.
- **Pages:** Error page (any page), The error page, on every address. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/feedback/error-state.tsx:45`, `apps/storefront/src/components/feedback/error-state.tsx:37`

## 132. The way back and the title start at a different height from page to page

- **Priority:** Fix next. **Kind:** layout.
- **Rules:** [FRM-62](../01-store-frame.md)
- **Why it matters:** Going from a list to a piece, the link back jumps down by 32px on a phone and the photograph starts that much lower. Nothing says why these pages differ. Pages of one kind should start on one line, so the eye and the thumb find things where they were.
- **In the old store:** Pages with a trail share a frame, `pt-4 lg:pt-6`, but a piece's page has `py-12`. An order's page has no trail and still uses that frame, with 24px more from 1,024px only. Help and the policies leave `mt-6 lg:mt-10` under the trail where the shop, the crafts and a craft's page leave `mt-4`. `lg:items-end` pushes the title of Crafts of India down when the sentence beside it takes two lines.
- **Change:** A piece's page: `<div className={pageFrame}>`. An order's page, both files: `pt-8 lg:pt-6` in place of `lg:pt-6`. Help and the policies: `mt-4` in place of `mt-6 lg:mt-10`. PageHead: `lg:items-baseline` in place of `lg:items-end`.
- **Drawings:** `CashOnDeliveryLaptop`, `CashOnDeliveryPhone`, `CraftsLaptop`, `DeliveryLaptop`, `DeliveryPhone`, `GrievanceLaptop`, `GrievancePhone`, `HairPinLaptop`, `HelpLaptop`, `HelpPhone`, `MadeToOrderPhone`, `PrivacyLaptop`, `PrivacyPhone`, `SareeLaptop`, `SareePhone`, `ShareCopiedLaptop`, `ShareMenuLaptop`, `SharePhone`, `SoldPieceLaptop`, `SoldPiecePhone`, `SpectacleCaseLaptop`, `SpectacleCasePhone`, `TermsLaptop`, `TermsPhone`
- **How it was seen:** Measured on the live store from the header's last rule. Trail: 24px on Crafts, a craft, Help, the policies and About at 1440px (16px at 390 and 768), but 48px on a piece's page at every width. Titles with no trail: 48px on Sign in and its family, but 16px on the order page at 390 and 768. Title under the trail at 1440px: 16px on the shop, 28 on Crafts of India, 40 on a policy. With the changes tried in the page, the titles of a piece and of Help both stand at 118px, level with a craft's page; Crafts goes from 96 to 84px; the order page's title goes from 16 to 48px at 768.
- **Pages:** A piece's page, An order by its link, Help, The five policies, Crafts of India. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/products/[handle]/page.tsx:167`, `apps/storefront/src/components/order/order-link-page.tsx:38`, `apps/storefront/src/components/order/order-view-page.tsx:132`, `apps/storefront/src/components/information/help-page.tsx:172`, `apps/storefront/src/components/information/policy-page.tsx:38`, `apps/storefront/src/components/layout/page-head.tsx:7`, `apps/storefront/src/lib/layout.ts:7`

## 133. On a phone, most things a shopper taps show no sign that the tap was taken

- **Priority:** Fix next. **Kind:** interaction, motion, ui.
- **Rules:** [FRM-52](../01-store-frame.md)
- **Why it matters:** Until the next page or its loader comes, nothing tells a shopper that the tap landed, so on a slow line they tap again. DESIGN.md's buttons answer a hover and a press alike, and half the store's controls answer only a mouse.
- **In the old store:** These class strings carry a `hover:` look and no `active:` one: `hover:bg-khadi` on Sort, Filters, the menu's rows, the stepper, page numbers and the lightbox's buttons, `hover:underline` on piece cards, type tiles, the footer and the trail. Tailwind shows `hover:` only where a pointer can hover, and its base styles also turn off the grey flash a phone draws on a tap.
- **Change:** Beside each `hover:` write its `active:` twin, as `pillLink`, `headerIcon` and the buttons already do: `active:bg-khadi` (with `active:text-kajal` on the lightbox's Close and zoom), `active:underline` on cardLink, the footer, the trail and the lockup, `group-active/tile:underline` on TILE\_NAME, and `not-aria-disabled:active:bg-khadi` on stepButton and lightboxStep.
- **In the new store:** Everything a finger presses answers: it darkens, underlines or shrinks a little.
- **Drawings:** `Buttons`
- **How it was seen:** Pressed state forced on every visible control with Chrome's own tool, hover left off as a touch screen leaves it, computed colours and underlines compared: nothing changes on 42 of 47 controls of All pieces at 390 px, 19 of 26 on the home, 21 of 30 on a piece's page, 14 of 18 on Crafts of India, 18 of 19 in the menu, 3 of 4 in the Sort sheet and 14 of 15 in Shop by type. `-webkit-tap-highlight-color` reads rgba(0, 0, 0, 0) on the live sign-in page. Tested the After on Sort: it washes khadi (lower picture).
- **Pages:** Home, All pieces and every listing, A piece's page, Crafts of India, The bag, The menu, Sort and Shop by type sheets, The full-screen photographs, Policies, Every page's footer, Search, The phone's menu, Bag, Lightbox, Shop by type. **Widths:** 320, 390, 768, 1024 px.
- **Old files:** `apps/storefront/src/components/ui/button-variants.ts:74`, `apps/storefront/src/components/ui/button-variants.ts:127`, `apps/storefront/src/components/ui/button-variants.ts:138`, `apps/storefront/src/components/ui/button-variants.ts:145`, `apps/storefront/src/components/ui/button-variants.ts:152`, `apps/storefront/src/components/listing/toolbar-pill.ts:12`, `apps/storefront/src/components/listing/type-tile.tsx:31`, `apps/storefront/src/components/listing/sort-picker.tsx:22`, `apps/storefront/src/components/ui/pagination.tsx:90`, `apps/storefront/src/components/ui/breadcrumb.tsx:21`, `apps/storefront/src/components/layout/menu-drawer.tsx:24`, `apps/storefront/src/components/layout/menu-drawer.tsx:59`, `apps/storefront/src/components/layout/menu-sections.tsx:37`, `apps/storefront/src/components/layout/nav-links.tsx:29`, `apps/storefront/src/components/layout/site-footer.tsx:22`, `apps/storefront/src/components/layout/site-footer.tsx:24`, `apps/storefront/src/components/information/policy-menu.tsx:18`

## 134. Lines of reading text run to about 100 letters, where the design asks for about 70

- **Priority:** Fix next. **Kind:** typography.
- **Rules:** [FRM-21](../01-store-frame.md)
- **Why it matters:** On a long line the eye loses its place on the way back to the start of the next one, so the story and the care notes are harder to read. A line should hold 60 to 75 letters. The 40rem was meant to do that, but Bricolage is a narrow typeface.
- **In the old store:** --container-measure: 40rem; and max-w-measure on every block of text
- **Change:** Add --container-line: 50ch; to theme.css and use max-w-line on these text blocks. Keep max-w-measure for forms, notices and the buy column. Correct DESIGN.md line 605: 640 px holds about 90 letters of this narrow typeface, not 70.
- **Drawings:** `AboutLaptop`, `CashOnDeliveryLaptop`, `DeliveryLaptop`, `DetailsLaptop`, `GrievanceLaptop`, `HairPinLaptop`, `HelpLaptop`, `KanthaLaptop`, `KanthaStoryLaptop`, `KanthaStoryPhone`, `OrderPlacedLaptop`, `PrivacyLaptop`, `SareeLaptop`, `SoldPieceLaptop`, `SpectacleCaseLaptop`, `TermsLaptop`, `ThreadAndBeadLaptop`
- **How it was seen:** Letters counted on the longest line of each live block. Kantha's story at 768 px: 101. The spectacle case at 768 px: 95 in the description, 107 in the care note. The magenta saree at 1,440 px: 88 and 108. Lead sentences: 81 to 87. With 50ch put on in the page, the longest line was 74 letters on Kantha at 1,440 px and 73 on the saree at 1,024 px. Because ch follows the text's own size, one value serves 14, 16 and 18 px.
- **Pages:** A piece's page, A craft's page, Delivery and returns, Cash on delivery, Terms of sale, Privacy, Grievance redressal, Help and contact, About us, Order confirmation, An order's page, Your details. **Widths:** 768, 1440 px.
- **Old files:** `apps/storefront/src/app/theme.css:115`, `apps/storefront/src/components/piece/about-piece.tsx:27`, `apps/storefront/src/components/piece/about-piece.tsx:35`, `apps/storefront/src/components/piece/craft-passage.tsx:67`, `apps/storefront/src/components/editorial/markdown.tsx:35`, `apps/storefront/src/components/editorial/markdown.tsx:36`, `apps/storefront/src/components/editorial/craft-opening.tsx:54`, `apps/storefront/src/components/information/lead.tsx:6`, `apps/storefront/src/components/information/policy-page.tsx:40`, `apps/storefront/src/components/information/policy-blocks.tsx:34`, `apps/storefront/src/components/information/policy-blocks.tsx:74`, `apps/storefront/src/components/order/order-detail.tsx:178`, `apps/storefront/src/components/order/order-view-page.tsx:150`, `DESIGN.md:605`

## 135. With large text, the page's side margins double and squeeze the words until they break

- **Priority:** Fix next. **Kind:** layout.
- **Rules:** [FRM-72](../01-store-frame.md)
- **Why it matters:** People who enlarge their text need the width most, and lose a fifth of the screen to empty margin. Product names then break in the middle of a word ("Multicolou / r"). A layout should hold its room for words when text grows.
- **In the old store:** `pageContainer` has `px-5` on a phone. That is 20px at the normal size, but it grows with the text: 40px a side at 200%, so 80 of 390px are empty.
- **Change:** Hold the phone margin as `phoneInset5` in the same file already does for panels: replace `px-5` in pageContainer with `max-md:px-[clamp(20px,calc(100vw*20/360),--spacing(5))]`. It is still 20px at the normal size. Check what lines up with the margin after it: the header's phone row, the buy bar and the hold bar.
- **In the new store:** The side margins stay 20 px, however large the text.
- **Drawings:** `HomeLargeText`
- **How it was seen:** Live home at 390px with text at 200%: the column is 310px wide, and "Multicolour" and "December" are cut in two. With the margin held it is 346px, "Multicolour" is whole again and the page is 264px shorter. "December" in the headline still breaks: that is known fault g86, and it needs its own fix. The not-found page cuts "Geometric" the same way.
- **Pages:** Every page. **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/lib/layout.ts:2`

## 136. With no signal, opening the menu throws the shopper out of the store

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [FRM-28](../01-store-frame.md)
- **Why it matters:** A phone's line drops for a second, the shopper presses the menu, and the page they were reading is replaced by the browser's own "No internet" screen. The menu is a phone's main way around the store.
- **In the old store:** catch \{ window.location.reload(); return false \}
- **Change:** catch \{ if (navigator.onLine) window.location.reload(); return false \}, so without a signal the page stays and the next press tries again. Better still, fetch the drawer's code once the page is idle, so the menu opens anyway; that costs its weight on each phone visit.
- **In the new store:** Without a signal the page stays, and the menu opens from what is already there.
- **How it was seen:** Live home at 390 px: turned the connection off and pressed the menu. After 3 s the store was gone and the browser's error page stood in its place. Pressing a row of a menu that was already open did the same (known g115), which is the router's doing and not this line's. The After is not tested.
- **Pages:** Phone menu, Shop by type, Filters, Sort. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/lib/on-demand.ts:26`

## 137. Small words are drawn with the typeface's poster version, so "1 left" reads almost as "1left"

- **Priority:** Fix next. **Kind:** typography.
- **Rules:** [FRM-59](../01-store-frame.md)
- **Why it matters:** The poster version packs letters and words tightly, which suits a 56 px headline and not a 14 px note. "1 left" is the one stock fact on a card, and its 1 and l nearly touch. The GSTIN in the footer is hard to read off for the same reason. A typeface's display cut is for large sizes, and its text cut for small ones.
- **In the old store:** One Bricolage file, fixed at its largest optical size, 96. It sets the 14 px notes and the 16 px text as well as the headings.
- **Change:** Now: word-spacing: 0.06em; on body in theme.css. Next: cut the same single file again at a text size (fontTools' instancer with opsz=16 in place of opsz=drop), look at the headings, and keep the file if it stays inside the 52 KB cap.
- **Drawings:** `HomePhone`, `Main`
- **How it was seen:** The live file names itself "Bricolage Grotesque 96pt ExtraBold", and the browser reports that name for the page's text. Its word space is 0.214 of the text size: 2.89 px in "1 left" at 14 px. The test file says the size axis was dropped because it doubled the file, to 64 KB or more; one file fixed at a text size isn't among the builds it lists. I tried the word space on the live home: the gap grows to 3.86 px, and the card reads clearly. The new cut is not tested.
- **Pages:** Every page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/fonts.ts:12`, `apps/storefront/src/app/fonts.test.ts:100`, `apps/storefront/src/app/theme.css:341`

## 138. The same icon is drawn with a thinner line in some places than in others

- **Priority:** Fix next. **Kind:** ui.
- **Rules:** [FRM-59](../01-store-frame.md)
- **Why it matters:** The bin by Remove and the warning in a small notice look faint beside their words, and the minus and plus are lighter in the bag than on the piece's page the shopper has just left. An icon's line should match the words beside it, and DESIGN.md sets one line for each size.
- **In the old store:** theme.css thins any icon whose width attribute is 24 to a line of 1.75. About 35 icons are written with no size, so they say 24, and their parent's `[&_svg]:size-5` or `size-4` then shrinks them, thin line and all. Nothing gives a 16 px icon the 2.25 that DESIGN.md asks for but three hand-written ones.
- **Change:** Where a parent sets the icon's size, set its line too: `[&_svg]:size-5 [&_svg]:stroke-2` in BASE, stepButton and onKajalLink, `[&>svg]:size-5 [&>svg]:stroke-2` in Notice and the toast, and `[&_svg]:size-4 [&_svg]:stroke-[2.25]` in quietLink, the small Notice and Previous and Next. In theme.css, under the 24 px rule: `svg.lucide[width="16"] { stroke-width: 2.25 }`.
- **Drawings:** `AddAddressLaptop`, `AddAddressNoDeliveryPhone`, `AddAddressPhone`, `AddRefusedPhone`, `AddressDeletePhone`, `AddressesLaptop`, `AddressesPhone`, `BagAddedLaptop`, `BagAddedPhone`, `BagChangedPhone`, `BagEmptyLaptop`, `BagEmptyPhone`, `BagEmptySignedOutPhone`, `BagLaptop`, `BagPhone`, `CheckoutCashPhone`, `CheckoutErrorsPhone`, `CheckoutLaptop`, `CheckoutLostPhone`, `CheckoutNoDeliveryPhone`, `CheckoutPayFailedPhone`, `CheckoutPhone`, `CheckoutPlacingPhone`, `CheckoutRefusedPhone`, `CheckoutTimeUpPhone`, `CraftsLaptop`, `CraftsPhone`, `DetailsLaptop`, `DetailsPhone`, `DetailsWrongNumberPhone`, `ForgotPhone`, `ForgotSentPhone`, `HairPinLaptop`, `HelpLaptop`, `HelpPhone`, `KanthaLaptop`, `KanthaPhone`, `LinkExpiredPhone`, `MadeToOrderPhone`, `NewPasswordPhone`, `OrderCancelledCashPhone`, `OrderDeliveredPhone`, `OrderFailedDeliveryPhone`, `OrderOnItsWayLaptop`, `OrderOnItsWayPhone`, `OrderPlacedCashPhone`, `OrderPlacedLaptop`, `OrderPlacedPhone`, `OrderReturnAskedPhone`, `OrdersLaptop`, `OrdersPhone`, `PaymentConfirmingPhone`, `PaymentThroughPhone`, `RegisterBackPhone`, `RegisterCheckPhone`, `RegisterCodeLaptop`, `RegisterCodePhone`, `RegisterCodeTriesPhone`, `RegisterCodeUnsentPhone`, `RegisterFailedPhone`, `RegisterLaptop`, `RegisterPhone`, `RegisterRefusedPhone`, `RegisterWaitingPhone`, `SareeLaptop`, `SareePhone`, `ShareCopiedLaptop`, `ShareMenuLaptop`, `SharePhone`, `SignInCheckoutLaptop`, `SignInCheckoutPhone`, `SignInGooglePhone`, `SignInLaptop`, `SignInPhone`, `SignInTriesPhone`, `SoldPieceLaptop`, `SoldPiecePhone`, `SpectacleCaseLaptop`, `SpectacleCasePhone`, `ThreadAndBeadLaptop`, `ThreadAndBeadPhone`
- **How it was seen:** The drawn line measured on 32 pages and states (stroke width times drawn size over 24). At 20 px: 1.67 px where a size is given and 1.46 px where it isn't: the stepper is 1.67 on a piece's page and 1.46 in the bag, and Email us, WhatsApp us, Show password and every notice are 1.46. At 16 px, three weights: 1.17 px on the bag's bin and on a small notice's alert (beside 700 words), 1.33 on ticks and chevrons, 1.5 on the drawer's truck and field errors, the one DESIGN.md asks for. Picture: the bag, the piece's page, then the bag with the After.
- **Pages:** The bag, Checkout, A piece's page, Orders and one order, Sign in, Register, Forgot and Reset password, Help and contact, The account. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/theme.css:413`, `apps/storefront/src/components/ui/button-variants.ts:19`, `apps/storefront/src/components/ui/button-variants.ts:109`, `apps/storefront/src/components/ui/button-variants.ts:117`, `apps/storefront/src/components/ui/button-variants.ts:127`, `apps/storefront/src/components/ui/notice.tsx:15`, `apps/storefront/src/components/ui/notice.tsx:41`, `apps/storefront/src/components/ui/pagination.tsx:21`, `apps/storefront/src/components/commerce/bag-toast.tsx:49`, `apps/storefront/src/components/commerce/bag-line-forms.tsx:328`, `apps/storefront/src/components/commerce/bag-line-forms.tsx:377`, `apps/storefront/src/components/commerce/add-to-bag.tsx:175`, `apps/storefront/src/components/order/order-record.tsx:203`, `apps/storefront/src/components/order/order-record.tsx:225`, `apps/storefront/src/components/auth/password-field.tsx:80`

## 240. On a slow line, the first tap on Filters, Sort or All types does nothing you can see for over a second

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [FRM-29](../01-store-frame.md), [FRM-64](../01-store-frame.md)
- **Why it matters:** A tap that shows nothing gets a second tap, or a tap on something else. Every press should answer at once, even when what it opens cannot. The store's own rule for a waiting button is a spinner.
- **In the old store:** The sheet's code is fetched at the first touch, and the button waits for it in silence: onClick=\{async () =\> setOpen(await loaded.fetch())\}. On a touch screen the finger and the press come together, so the early fetch on pointer gains almost nothing.
- **Change:** Let useOnDemand also return `waiting`, true from the press until the module is there. Each button takes `aria-busy={loaded.waiting || undefined}` with `aria-busy:bg-khadi`, the look the Filters pill has while open, so the tap shows at once; and while it waits, the pill's 20 px icon gives its place to the store's own 20 px Spinner, so nothing shifts. A second way, for the owner to weigh: fetch the sheet once the page is idle. It then opens in under 0.1 second, and each visit to a list downloads the sheet's code (Base UI's dialog alone is about 24 KB) whether or not it is used.
- **In the new store:** The button answers at once with its pressed look, and keeps it until the list opens.
- **Drawings:** `FiltersOpeningPhone`
- **How it was seen:** Live store, 390 px, by touch, on a slowed line (563 ms delay, 1.44 Mbps). From tap to sheet: Filters 1,218 and 1,396 ms, Sort 1,227 ms, All types 1,351 ms. At 350 ms the pill's ground and edge were unchanged and nothing said busy. With the code fetched beforehand the same tap took 82 ms for Filters and 53 ms for All types. The busy look I did not try. g136 in the earlier report is the worst case of this: the shopper presses Sort in the meantime, and both sheets open. The menu's button uses the same code; I read that and did not time it.
- **Pages:** All pieces, The four kinds of piece, Home, A search's results, Every page: the phone menu, Every page: header, menu, footer, loading. **Widths:** 320, 390, 768, 1024 px.
- **Old files:** `apps/storefront/src/lib/on-demand.ts:20`, `apps/storefront/src/components/listing/filter-control.tsx:78`, `apps/storefront/src/components/listing/sort-control.tsx:87`, `apps/storefront/src/components/listing/all-types-control.tsx:41`, `apps/storefront/src/components/layout/mobile-nav.tsx:54`

## 241. Open a piece from down a list, and the new page's header arrives in two parts and slides together

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [FRM-73](../01-store-frame.md)
- **Why it matters:** It happens at nearly every press on a piece, since the header is out of view by then. The page looks as if it were still falling into place, right where the eye goes first. ADR 0158 gave the header a taller pin to avoid just this empty band; the slide is there to answer a scroll, and no one scrolled.
- **In the old store:** The row slides back over 200 ms whenever it returns, even when it returns because a new page opened at its top: it crosses the green bar, with an empty band under it until it meets the navigation.
- **Change:** Slide only while the pin is stuck, and stand still at a page's top. Add to the row's classes: `[@container_header_not_scroll-state(stuck:top)]:duration-0`. Safari and Firefox don't know the question, so they should keep the slide as it is.
- **In the new store:** In Chrome and Edge, at the top of a page the header arrives whole and still.
- **Drawings:** `HeaderAndNav`
- **How it was seen:** Live /shop, traced on every frame. At 1,280 px the row's top goes -29, -11, 12, 29, 40 px over 211 ms after the page changes; at 390 px from -1 to 56 px over 200 ms (277 ms from the tap). With the same rule put into the page as plain CSS the row stands in place by the second frame (39 ms), and a fast scroll up to the top still slides as before, frame for frame.
- **Pages:** Every page: header, menu, footer, loading, All pieces, Home. **Widths:** 390, 768, 1280, 1440 px.
- **Old files:** `apps/storefront/src/components/layout/shell-islands.tsx:29`, `apps/storefront/src/components/layout/shell-islands.tsx:67`

## 202. Every apostrophe and quotation mark is the straight typewriter one

- **Priority:** Polish. **Kind:** interface, typography.
- **Rules:** [FRM-60](../01-store-frame.md)
- **Why it matters:** Straight marks look like a typing machine's, and stand out most in the bold headings of a store that takes care over its lettering. Printed words use curly marks.
- **In the old store:** Where's my order? · How it's made · See all 4 pieces for "black and white"
- **Change:** Where’s my order? · How it’s made · See all 4 pieces for “black and white”. In JSX, &rsquo; in place of &apos;. Change the words and their tests together, one folder at a time.
- **Drawings:** `AboutLaptop`, `AboutPhone`, `CashOnDeliveryLaptop`, `CashOnDeliveryPhone`, `DeliveryLaptop`, `DeliveryPhone`, `GrievanceLaptop`, `GrievancePhone`, `HelpLaptop`, `HelpPhone`, `HomePhone`, `Main`, `PoliciesListPhone`, `PrivacyLaptop`, `PrivacyListLaptop`, `PrivacyListPhone`, `PrivacyPhone`, `TermsLaptop`, `TermsPhone`
- **How it was seen:** The live pages' words hold no curly mark at all. A count of the source finds about 300 straight apostrophes over 77 files, a few of them in messages no shopper sees. The font file already holds ’ “ and ”. I changed them in the live Kantha page: 'How it’s made' draws in Bricolage and nothing moves.
- **Pages:** Every page, Every page in these three groups. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/layout/navigation.ts:72`, `apps/storefront/content/home.md:13`, `apps/storefront/content/crafts/kantha.md:14`, `apps/storefront/src/lib/product.ts:219`, `apps/storefront/src/lib/listing.ts:516`, `apps/storefront/src/lib/search.ts:54`, `apps/storefront/src/components/feedback/error-state.tsx:39`, `apps/storefront/src/components/information/help-page.tsx:216`, `apps/storefront/src/lib/business-settings.ts:114`, `apps/storefront/content/help.md:11`, `apps/storefront/content/policies/grievance.md:24`, `apps/storefront/src/lib/payment-hold.ts:19`, `apps/storefront/src/components/commerce/hold-ended-dialog.tsx:61`

## 203. The room kept for the iPhone's home bar is always zero

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-23](../01-store-frame.md)
- **Why it matters:** Add to bag may sit only 12px from the bottom of an iPhone's screen, where the phone's own home bar is, so a press can turn into a swipe home. Controls should stay inside the safe area.
- **In the old store:** The code adds `env(safe-area-inset-bottom)` under the buy bar and the sheets. A browser fills that in only when the page's viewport tag says `viewport-fit=cover`, and the live tag is `width=device-width, initial-scale=1`.
- **Change:** In app/layout.tsx: `export const viewport: Viewport = { viewportFit: "cover" }`. The page then also reaches under the notch when the phone is held sideways, so pageContainer and the header's row need `max()` of their margin and `env(safe-area-inset-left)` or `-right`. Try it on a real iPhone before it goes out. If that is more than you want now, delete the env() parts, since they do nothing.
- **In the new store:** The foot of the page keeps clear of the iPhone's home bar.
- **How it was seen:** The viewport tag was read on the live store, and the env() calls in the code. What an iPhone does with it was not seen: there is no iPhone here.
- **Pages:** Piece page's buy bar, Bag drawer, Filters, Sort and Shop by type sheets, A piece's page, Bag, Checkout, Filter, sort and type sheets, Filters on, All pieces. **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/app/layout.tsx:17`, `apps/storefront/src/components/commerce/buy-bar.tsx:19`, `apps/storefront/src/app/theme.css:357`, `apps/storefront/src/components/listing/type-sheet.tsx:74`, `apps/storefront/src/app/layout.tsx:15`, `apps/storefront/src/app/theme.css:364`, `apps/storefront/src/components/commerce/bag-drawer.tsx:91`, `apps/storefront/src/components/listing/sort-picker.tsx:53`, `apps/storefront/src/components/listing/filter-sheet.tsx:166`

## 204. A text link that takes two lines is centred, away from the edge everything else starts on

- **Priority:** Polish. **Kind:** layout, typography.
- **Rules:** [FRM-72](../01-store-frame.md)
- **Why it matters:** Two links start at the edge and the third is set in from it, so the short list looks broken. DESIGN.md: if it doesn't start on the content's left edge, it is wrong, and only a label inside its button is centred.
- **In the old store:** Every button's base has `text-center`, and the link look takes it too. While the words fit on one line it can't be seen.
- **Change:** Take `text-center` out of BASE, and end buttonVariants with it for every look but the link: `variant === "link" ? "text-start" : "text-center"`. The class strings that use BASE directly keep their own `text-center`.
- **In the new store:** A link that takes two lines starts at the left edge.
- **How it was seen:** Live not-found page at 390px with text at 200%: "New in" and "Crafts of India" start at 40px, and "Help and contact" at 97 and 103px. With left-set text tried in the page all three start at 40px. It happens at the normal size too, once a link is long enough: Storybook's showcase with many words at 390px starts the lines of its link at 41 and 169px, where the column starts at 20.
- **Pages:** Not found, Any page with a long text link, Sign in, Your bag (empty). **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/components/ui/button-variants.ts:19`, `apps/storefront/src/components/ui/button-variants.ts:57`, `apps/storefront/src/app/not-found.tsx:60`, `apps/storefront/src/components/ui/button-variants.ts:68`, `apps/storefront/src/components/auth/sign-in-form.tsx:115`, `apps/storefront/src/app/bag/page.tsx:173`

## 205. Filled buttons and some panels are drawn a little smaller than everything they line up with

- **Priority:** Polish. **Kind:** interface, ui.
- **Rules:** [FRM-62](../01-store-frame.md)
- **Why it matters:** Add to bag, Pay and Sign in look slightly shorter and narrower than the outline button or the field above them, and Help's cards don't meet the headings' left edge. With the keyboard's focus a pale ring shows between the button and its line, where DESIGN.md says the line hugs the pill.
- **In the old store:** `border border-transparent … bg-clip-padding`: the fill stops inside the clear edge, so page colour shows where the edge is.
- **Change:** Delete `bg-clip-padding` from these five strings. The clear edge stays for forced colours, and the fill reaches the box's own edge, as the order summary, the craft passage and the delivery check already do.
- **Drawings:** `AboutLaptop`, `AboutPhone`, `HelpLaptop`, `HelpPhone`, `HomePhone`, `Main`
- **How it was seen:** Sign in at 390 px: the button's box and the password field's are both 350 by 52 px from 20 px, but the haldi fill starts 1 px in on all four sides (1.5 px on a high-density screen), so it is drawn 50 px tall beside a 52 px field. On the error page, Try again is visibly narrower than Go to the home page under it. The home's neem panel starts at 65 px and the photographs over it at 64. Tested the After on the live sign-in page and on the hold dialog: the sides line up, and the pale ring inside the focus line goes (right picture).
- **Pages:** Every page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/ui/button-variants.ts:19`, `apps/storefront/src/components/ui/notice.tsx:15`, `apps/storefront/src/components/information/help-page.tsx:64`, `apps/storefront/src/components/editorial/stall-statements.tsx:33`, `apps/storefront/src/components/commerce/turnstile-widget.tsx:125`

## 206. From tablet width up, the header's icons sit 13 px inside the line the page is drawn on

- **Priority:** Polish. **Kind:** layout, ui.
- **Rules:** [FRM-62](../01-store-frame.md)
- **Why it matters:** The menu icon stands to the right of "New in" under it, and the bag stops short of the photographs' edge. What the eye lines up is the drawing, not the empty circle round it; the phone's header already does this, and DESIGN.md's Left Edge Rule asks for it.
- **In the old store:** The row takes the page's margins (`md:px-8 lg:px-10 xl:px-16`), so the 44 px circles stand on the line and the icons drawn in them don't. Below 768 px the row takes 8 and 12 px instead (`pl-2 pr-3`), and there the icons do line up.
- **Change:** Pull each end out by the circle's empty rim: `md:-ml-3` on the menu button's wrapper, and `md:-mr-3` on the icons' group. The same `-mr-3` on a saved address's bin.
- **Drawings:** `AboutLaptop`, `AccountHintLaptop`, `AccountMenuLaptop`, `AddressesLaptop`, `AddressesPhone`, `CashOnDeliveryLaptop`, `CraftsLaptop`, `CraftsManyLaptop`, `CraftsTablet`, `DeliveryLaptop`, `ErrorLaptop`, `FiltersSideways`, `FullScreenPhotoLaptop`, `GrievanceLaptop`, `HairPinLaptop`, `HelpLaptop`, `HomeNoBatchLaptop`, `HomeSmallLaptop`, `JewelleryLaptop`, `KanthaLaptop`, `KanthaStoryLaptop`, `Main`, `NoMatchLaptop`, `NotFoundLaptop`, `PhotoSideways`, `PieceScrolled`, `PieceSideways`, `PieceTablet`, `PolicyScrolled`, `PrivacyLaptop`, `PrivacyListLaptop`, `RegisterLaptop`, `SareeLaptop`, `SareesPriceLaptop`, `SearchFindingLaptop`, `SearchNoMatchLaptop`, `SearchResultsLaptop`, `SearchStartLaptop`, `ShareCopiedLaptop`, `ShareMenuLaptop`, `ShopFilteringLaptop`, `ShopLaptop`, `ShopLastPageLaptop`, `ShopPageTwoLaptop`, `ShopScrolled`, `ShopTurningLaptop`, `SignInCheckoutLaptop`, `SignInLaptop`, `SignedInHeader`, `SortLaptop`, `SpectacleCaseLaptop`, `TermsLaptop`, `ThreadAndBeadLaptop`
- **How it was seen:** Measured on the live home: at 768 px the menu's lines start at 46 px and the page at 32, and the bag ends at 723 of 736; at 1,024 px at 971 of 984, and at 1,440 px at 1363 of 1376. At 390 px it is 22 of 20 and 365 of 370. Tested the After at 768 px: both ends meet the column and nothing overflows (lower picture).
- **Pages:** Every page. **Widths:** 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/layout/site-header.tsx:33`, `apps/storefront/src/components/layout/site-header.tsx:46`, `apps/storefront/src/components/layout/site-header.tsx:62`, `apps/storefront/src/components/account/saved-addresses.tsx:123`, `apps/storefront/src/components/layout/checkout-links.tsx:32`

## 207. Help and the empty bag end closer to the footer than the home, About and the not-found page

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-62](../01-store-frame.md)
- **Why it matters:** The last section looks stuck to the footer on some pages and has room on others. The same "Just in at the stall" row has 96px under it on the not-found page and 48px on the empty bag. The gap between groups should be even.
- **In the old store:** On Help and the empty bag the sections stand 48, 64 and 96px apart as the screen widens, but the page always ends 48px over the footer (`pb-12`, or `py-12`). The home, About and the not-found page end with the same step as their sections: `pb-12 lg:pb-16 xl:pb-24`.
- **Change:** Help: `${pageFrame} lg:pb-16 xl:pb-24`. The empty bag: `pt-12 pb-12 lg:pb-16 xl:pb-24`. A piece's and a craft's page, whose sections stand 64px apart from 1,440px: add `xl:pb-16`.
- **Drawings:** `BagEmptyLaptop`, `HairPinLaptop`, `HelpLaptop`, `KanthaLaptop`, `SareeLaptop`, `SoldPieceLaptop`, `SpectacleCaseLaptop`, `ThreadAndBeadLaptop`
- **How it was seen:** Live store at 1440px: 96px over the footer on the home, About and the not-found page, 48px on Help, the empty bag, a piece's page, a craft's page and the listings. Between sections: 96px on Help and the empty bag, 64px on a piece's page. Help with `pb-24` tried in the page ends at 96px. The bag's change was not tried in the page.
- **Pages:** Help, Bag, empty, A piece's page, A craft's page. **Widths:** 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/information/help-page.tsx:167`, `apps/storefront/src/app/bag/page.tsx:156`, `apps/storefront/src/lib/layout.ts:7`

## 208. On a large phone, Shop by type opens four across with wide empty gaps, though seven fit

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [LST-7](../04-listings-and-search.md)
- **Why it matters:** The sheet is taller than it needs to be and the tiles read as scattered things, not as one list. An expanded layout should hold until it stops fitting, and seven fit from 640px.
- **In the old store:** The sheet's gap is worked out for four tiles at every width below 768px, so between 640 and 767px each 56px photograph stands about 125px from the next.
- **Change:** Give the sheet the dialog's seven from 640px: add `sm:max-md:gap-x-[max(0.5rem,calc((100%-31.6rem)/6))]` to SHEET\_LIST, and change "four across" in DESIGN.md's Shop by type to say so.
- **In the new store:** On a large phone the types stand seven across.
- **Drawings:** `TypesLargePhone`
- **How it was seen:** Storybook at 640 by 900 with 14 types: four across in four rows, in a sheet 599px tall. With the change tried in the page: seven across in two rows, 343px tall, the last tile still ending on the content's right edge; the same at 767px. DESIGN.md states four across below 768px, so this is reported against the document.
- **Pages:** Home, All pieces and the kinds of piece, Search. **Widths:** 640 px.
- **Old files:** `apps/storefront/src/components/listing/type-rail.tsx:91`

## 209. Moving between pages flashes the logo for a third of a second

- **Priority:** Polish. **Kind:** motion.
- **Rules:** [FRM-64](../01-store-frame.md)
- **Why it matters:** The page goes, the logo blinks in the middle, and the next page comes, at nearly every step through the shop. The ring takes 2 s to go round, so in that time it reads as a flicker and not as a loader. The rule: what is seen many times in a visit should change quietly, and motion is kept for a wait.
- **In the old store:** \<Mark sewing className="size-18" /\>, seen from the loader's first frame
- **Change:** Let the mark wait 300 ms, so only a slow page shows it. In theme.css: --animate-loader-in: loader-in 200ms var(--ease-out) 300ms both; with @keyframes loader-in \{ from \{ opacity: 0; \} \}. Then \<Mark sewing className="size-18 animate-loader-in" /\>. If finding motion-store-1 is taken, its word waits the same way.
- **In the new store:** The mark waits 0.2 s, so only a slow page shows it.
- **Drawings:** `ShopFilteringLaptop`, `ShopTurningLaptop`, `ShopTurningPhone`, `Progress`
- **How it was seen:** Live store at 1,440 px: the loader stood 300, 299, 299, 300 and 400 ms on five moves (shop, a piece, crafts, home, shop). Help, About and Delivery and returns showed none. 300 ms is React's own minimum, which ADR 0159 names and the owner accepted, so the page can't come sooner; only the flash can go. The After was tried on the live page: on three moves of about 283 ms the mark never showed (highest opacity 0), and on a slow move of 2.2 s it showed in full.
- **Pages:** Home, All pieces, A piece, Crafts. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/feedback/page-loader.tsx:57`, `apps/storefront/src/app/theme.css:139`

## 210. The small spinner keeps turning for shoppers who asked for less motion

- **Priority:** Polish. **Kind:** motion.
- **Rules:** [FRM-56](../01-store-frame.md)
- **Why it matters:** The store turns every slide into a fade for these shoppers, and stops the page loader's ring, but this one part still spins. Turning is movement, and the rule keeps movement for people who haven't asked for less of it.
- **In the old store:** className="animate-spin"
- **Change:** className="animate-spin motion-reduce:animate-confirming-dot": the arc stands still and fades in and out, as the payment page's dots already do. Change the spinner's comment and DESIGN.md's sentence on the small loading marks with it.
- **In the new store:** For shoppers who asked for less motion, the spinner stands still and fades in and out.
- **Drawings:** `Progress`
- **How it was seen:** With reduced motion on, the waiting button's spinner runs the 1 s spin on transform. The After was tried there: the running animation becomes one on opacity alone. It isn't marked high, because DESIGN.md chose it knowingly, the spinner is 16 to 20 px, and words beside it ("Adding", "Placing order") say the same in all nine places it is drawn.
- **Pages:** A piece, Bag, Checkout, Sign in, Register, Forgot password, Account. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/ui/spinner.tsx:26`

## 211. Some rows and buttons change colour at once, where the rest of the store fades

- **Priority:** Polish. **Kind:** motion.
- **Rules:** [FRM-54](../01-store-frame.md)
- **Why it matters:** The same khadi wash fades in on a Sort row and snaps on on a menu row, so the store feels slightly uneven under a mouse. DESIGN.md says every hover and press colour takes 120 ms.
- **In the old store:** hover:bg-khadi with no transition class
- **Change:** Add transition-\[background-color\] beside each hover:bg-khadi. The theme's default gives it 120 ms and the ease.
- **In the new store:** Every change of colour fades over the same 0.15 s.
- **Drawings:** `Buttons`
- **How it was seen:** Read from the drawn pages: 17 menu rows, 5 policy rows and the checkout's back arrow change background-color with a transition of 0 s, while the header's icons, the pills and the sort sheet's rows take 0.12 s. The stepper's plus and minus have no transition either.
- **Pages:** The phone's menu, Bag, A piece, Policies, Checkout. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/layout/menu-drawer.tsx:24`, `apps/storefront/src/components/layout/menu-drawer.tsx:59`, `apps/storefront/src/components/layout/menu-sections.tsx:37`, `apps/storefront/src/components/ui/button-variants.ts:127`, `apps/storefront/src/components/information/policy-menu.tsx:18`, `apps/storefront/src/components/layout/checkout-links.tsx:19`

## 212. The phone menu hardly shows which page you are on

- **Priority:** Polish. **Kind:** interface.
- **Rules:** [FRM-34](../01-store-frame.md)
- **Why it matters:** On Textiles, the row Textiles looks like its neighbours, and Crafts of India looks as current as it does. The header's row marks the same page with a 3 px underline, so the same thing is shown two ways.
- **In the old store:** item === current ? "font-bold" : "font-semibold": 700 against 600, while "Crafts of India" is at 700 on every page
- **Change:** Give the current row the header's own mark: aria-\[current=page\]:underline aria-\[current=page\]:decoration-3 aria-\[current=page\]:underline-offset-8
- **Drawings:** `MenuPhone`, `MenuSignedInPhone`
- **How it was seen:** Opened the menu on the live Textiles page at 390 px: I had to look for the difference. Tested the underline in the menu's story: the row is plain to see and nothing moves. DESIGN.md states the weight for the menu, so this is reported against it.
- **Pages:** Phone menu. **Widths:** 320, 390, 768 px.
- **Old files:** `apps/storefront/src/components/layout/menu-drawer.tsx:127`

## 213. Pressing the menu row of the page you are on seems to do nothing

- **Priority:** Polish. **Kind:** interface.
- **Rules:** [FRM-34](../01-store-frame.md)
- **Why it matters:** The shopper asks for Textiles and is left part-way down the list, with no sign that the press was heard. Every press should have an answer they can see.
- **In the old store:** The menu closes and the list stays where it was
- **Change:** In the menu's press: if (event.target.closest("\[aria-current=page\]")) window.scrollTo(\{ top: 0, behavior: "instant" \}), as SearchForm does for a search the address already holds
- **In the new store:** The page goes to its top, so the press is answered.
- **How it was seen:** Live Textiles page at 390 px, scrolled down the list: opened the menu and pressed Textiles. The menu closed and the page still stood 878 px down. Pressing Jewellery opened its page at the top. The After is not tested.
- **Pages:** Phone menu. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/lib/close-on-link.ts:10`

## 214. The not-found page lacks the "Arre!" sticker that the design gives it

- **Priority:** Polish. **Kind:** interface.
- **Rules:** [FRM-10](../01-store-frame.md)
- **Why it matters:** DESIGN.md calls the sticker one of the stall's few signatures and gives it to this page alone, so the store has none. The shopper loses little; the design record says something that isn't so.
- **In the old store:** The page opens on its heading. No component draws a sticker, and the theme's shadow-sticker is used by nothing.
- **Change:** Choose one. Either draw it over the h1, a haldi pill of 8 by 20 px in Kalam, turned -6 degrees, with shadow-sticker, or take the sticker out of DESIGN.md and theme.css. I would draw it: it is the one warm touch on a page where something went wrong.
- **Drawings:** `NotFoundLaptop`, `NotFoundPhone`
- **How it was seen:** Live page at all five widths shows no sticker, and a search of the storefront's code finds the shadow's token and no use of it. Tried the sticker in the page's story at 320 px: it fits, and nothing scrolls sideways.
- **Pages:** Page not found. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/not-found.tsx:33`, `apps/storefront/src/app/theme.css:107`, `apps/storefront/src/components/editorial/chalk-aside.tsx:5`, `DESIGN.md:900`

## 215. On a Mac, light words on green come out heavier than drawn

- **Priority:** Polish. **Kind:** typography.
- **Rules:** [FRM-59](../01-store-frame.md)
- **Why it matters:** In the green "How the stall works" band the normal text looks bolder than its weight, so the bold titles stand out less. The rule is set once, for the whole page. Phones and Windows don't change.
- **In the old store:** html has no font smoothing rule, so a Mac uses its own, heavier drawing
- **Change:** In theme.css, inside html \{ … \}: -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;
- **In the new store:** Light words on green are as thin as they are drawn.
- **How it was seen:** The live page's computed value is auto. Pictures of the band at double resolution, before and after the rule was added in the page: the strokes get visibly thinner and no line moves. Look at the 14 px dust notes on cotton as well before keeping it, since they get thinner too.
- **Pages:** Every page. **Widths:** 1440 px.
- **Old files:** `apps/storefront/src/app/theme.css:276`

## 216. The words on buttons can't be selected or copied

- **Priority:** Polish. **Kind:** typography.
- **Rules:** [FRM-60](../01-store-frame.md)
- **Why it matters:** A shopper can't select a button's or a link's words to translate them, look them up or send them to someone who helps. Turning selection off belongs on things that are dragged, not on labels.
- **In the old store:** … select-none … in the shared classes of every button and of every link drawn as one
- **Change:** Delete select-none in the three places. Keep it on the full-screen photographs, which are dragged.
- **In the new store:** The words on a button can be selected and copied.
- **How it was seen:** Read in the source: button-variants.ts puts it in BASE, so See the new batch, All 29 Kantha pieces, Read about Kantha and View larger all carry it. Not tried in the page.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Every page. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/ui/button-variants.ts:19`, `apps/storefront/src/components/listing/toolbar-pill.ts:12`, `apps/storefront/src/components/ui/dropdown-menu.tsx:71`

## 217. Links inside sentences don't change under the pointer, though links on their own line do

- **Priority:** Polish. **Kind:** colors.
- **Rules:** [FRM-52](../01-store-frame.md)
- **Why it matters:** The same green underlined words behave in two ways, so a shopper gets no answer from half of them. DESIGN.md's Link says a hover and a press turn it kajal with a 2px underline.
- **In the old store:** The base `a` rule sets neem and a 1px underline and has no hover; only the button named `link` turns kajal with a 2px underline.
- **Change:** Add to the base layer in theme.css: `a:hover, a:active { color: var(--color-kajal); text-decoration-thickness: 2px; }`. Links drawn as buttons keep their own look, since Tailwind's classes come after the base layer. Card names and the footer's links, which gain an underline on hover, would draw it at 2px too.
- **In the new store:** A link inside a sentence darkens and its line thickens.
- **How it was seen:** Forced hover on every link in all 558 stories at 390 and 1440 px. The links that change nothing are nearly all these text links: Edit bag, terms of sale, returns policy, the error summary's links, a craft's name on a piece's page. On terms of sale the pointer left rgb(47,93,58) and 1px as they were; with a hover rule in the page's base layer it read rgb(34,28,22) and 2px.
- **Pages:** Checkout, Help and contact, The policies, A piece's page, A craft's page, Search with no match, Sign in. **Widths:** 1440 px.
- **Old files:** `apps/storefront/src/app/theme.css:395`, `apps/storefront/src/components/ui/button-variants.ts:40`, `DESIGN.md:664`

## 218. The list of allowed colour pairs isn't in this project, and the check tests only some of them

- **Priority:** Polish. **Kind:** colors.
- **Rules:** [FRM-58](../01-store-frame.md)
- **Why it matters:** Nobody can check a new pair against a table they don't have, and a small change to a colour could make words too faint without the check noticing. A colour system needs its measured pairs in the project.
- **In the old store:** The Contract Rule says a pair not in the table of "05 section 2.2" is not allowed, but that document belongs to the old store's repo. colours.test.ts checks five text pairs and two edges.
- **Change:** Write the table into DESIGN.md under the Contract Rule with the 18 text pairs measured here, and add the missing ones to the first `it.each` in colours.test.ts, starting with cotton on rani and rani on cotton (4.95).
- **In the new store:** The 18 colour pairs are written in DESIGN.md, and the check tests each one.
- **How it was seen:** No tracked file holds the 05 document, and DESIGN.md's Overview says a "05 section" names a record of the old repo. The pages draw 18 text pairs; the tightest, cotton on rani and rani on cotton at 4.95:1, has no test.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Whole store. **Widths:** 390, 1440 px.
- **Old files:** `DESIGN.md:571`, `apps/storefront/src/app/colours.test.ts:28`

## 219. The green tick that says "signed in" covers the person's head

- **Priority:** Polish. **Kind:** ui.
- **Rules:** [FRM-26](../01-store-frame.md)
- **Why it matters:** For a shopper whose account has no first name, the header's account icon reads as a stray green mark rather than a person who is signed in.
- **In the old store:** The tick takes the bag count's place: `absolute -top-2 -right-2 … h-5 min-w-5`, 20 px over a 24 px icon, on its top right.
- **Change:** Give the tick its own place: `absolute -right-1.5 -bottom-1 inline-flex size-4 items-center justify-center rounded-pill bg-neem text-cotton outline-2 outline-cotton`. It rests on the shoulder, 16 px, with a cotton rim. DESIGN.md's Header icons line changes with it.
- **In the new store:** The tick sits on the shoulder, with a cotton rim, and the head stays in sight.
- **Drawings:** `SignedInHeader`
- **How it was seen:** Storybook, Session links, Signed in with no name, at 390 px: the disc covers the upper right of the head's circle. Tested the After there: the whole head shows and the tick still reads (right picture).
- **Pages:** Every page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/layout/session-links.tsx:26`, `apps/storefront/src/components/layout/session-links.tsx:41`

## 220. "Skip to content" is a box, where everything else a shopper presses is a pill

- **Priority:** Polish. **Kind:** ui.
- **Rules:** [FRM-7](../01-store-frame.md)
- **Why it matters:** It is the first control a keyboard shopper meets, and the only one with square corners. DESIGN.md: "a kajal pill with cotton words in Small 700", and "if a person can press it, it is a pill".
- **In the old store:** `focus:rounded-sm … focus:text-body`: an 8 px corner, 16 px words at 400.
- **Change:** `focus:rounded-pill … focus:text-small focus:font-bold`, and "a kajal pill" in the comment above it.
- **In the new store:** "Skip to content" is a pill, like everything else a shopper presses.
- **Drawings:** `ShopPageTwoLaptop`
- **How it was seen:** Focused in Storybook at 390 px: border radius 8 px, 16 px at 400. Tested the After: a pill with its focus ring round it (right picture).
- **Pages:** Every page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/layout/skip-link.tsx:9`

## 253. For a fifth of a second after a drawer closes, the page under it ignores every tap

- **Priority:** Polish. **Kind:** interaction.
- **Rules:** [FRM-66](../01-store-frame.md)
- **Why it matters:** The shopper has said close, and is already reaching for the next thing. That tap is swallowed without a sign, so the store feels a beat behind. What leaves should be out of the way at once.
- **In the old store:** The dark ground and the panel go on catching presses for the 200 ms they take to fade.
- **Change:** Add `data-ending-style:pointer-events-none` to the overlay and the panel, in sheet.tsx and dialog.tsx.
- **In the new store:** A drawer that is leaving lets taps through to the page.
- **Drawings:** `Overlays`
- **How it was seen:** Live Home at 390 px: a tap on the menu button 60 ms after the menu was closed did nothing, and the same with All types. With the class's rule put into the page, All types turned round where it was, from 79 px down, and was open again 66 ms later.
- **Pages:** Every page: header, menu, footer, loading, Home, All pieces. **Widths:** 390, 768 px.
- **Old files:** `apps/storefront/src/components/ui/sheet.tsx:38`, `apps/storefront/src/components/ui/sheet.tsx:69`, `apps/storefront/src/components/ui/dialog.tsx:43`, `apps/storefront/src/components/ui/dialog.tsx:69`

## 254. While ordering is paused, every page on most phones jumps up 16 px as the pause notice takes the bar's place

- **Priority:** Polish. **Kind:** interaction.
- **Rules:** [DEL-13](../09-delivery.md)
- **Why it matters:** The header and everything under it move just as the shopper reaches for the menu or a type. The bar's own comment promises that nothing moves while ordering is open; paused, it does.
- **In the old store:** The two green sentences stand first, 56 px tall on a phone, and the one-line yellow notice that replaces them is 40 px.
- **Change:** Give the notice the bar's height on a phone: `min-h-6 max-md:min-h-10` on its inner box (56 px in all).
- **In the new store:** The pause notice takes exactly the height of the bar, so nothing jumps.
- **Drawings:** `PausedPhone`
- **How it was seen:** Storybook, measured: the announcement is 56 px at 320 to 430 px and 40 px from 768 px; "Checkout is paused until Monday 12 October." and "Checkout is paused for now." are 40 px from 360 px. On a 400 kbit/s line the parts read at request time, such as the account icon, came 34 ms after the first paint. Not seen live, since ordering is open.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Every page: header, menu, footer, loading. **Widths:** 360, 390, 430 px.
- **Old files:** `apps/storefront/src/components/layout/announcement-bar.tsx:36`, `apps/storefront/src/components/layout/announcement-bar.tsx:60`
