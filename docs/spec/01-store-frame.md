# 1. The store's frame

The header, the phone menu, the footer, the design, and the behaviour that every page shares.

## What comes over unchanged

- The colours, the two typefaces, `DESIGN.md` and the test that holds the tokens equal to it. One light theme. [The finish](#the-finish-paper-on-cloth) changes what `DESIGN.md` says of depth and motion.
- The announcement bar, the pinned header row that leaves on the way down and returns on the way up, the navigation row from 768 px, the phone menu below 1,024 px, the footer, and the checkout's reduced header.
- The loader, the skip link, the toast, the sheets, the dialogs and every component in `components/ui`, built on Base UI.
- Payload's admin panel keeps its own look.

## Links

- **FRM-1** The header's links, the menu's links and the footer's columns are edited in the admin panel, in the Header and Footer settings. A link goes to a page, a category, a craft or an address typed by hand.
- **FRM-2** The announcement bar's sentences are edited in the Header settings. No sentence, no bar.
- **FRM-3** A link shows only when its page exists. Each step adds the links to the pages it builds. A link to a category, a craft or an item type shows only while it has a product for sale, in the menu, the footer and every list, so Art waits for its first one. Interface gap 128.
- **FRM-4** The menu's first item is "All pieces", so its name matches the page it opens. Fixes: U22.

## Moving between pages

- **FRM-5** When a link changes the page, the focus moves to the page's main part, and the next Tab reaches that page's first control. It never lands in the footer. Fixes: G112.
- **FRM-6** After a page change, a screen reader hears the new page's heading, never the heading of the page just left. Moving the focus to the new heading may do this and FRM-5 together. Check it on category, product and craft pages. Fixes: G113.
- **FRM-7** "Skip to content" moves the focus without adding a step to the browser's history, so Back still leaves the page. It is a pill, like everything else a shopper presses. Fixes: G98. Interface gap 220.
- **FRM-8** On a phone, Back closes whatever is open on top: the menu, Filters, Sort, All types, the bag drawer, a dialog or the full-screen photo. A second Back leaves the page. Ticked filters stay ticked after the first Back. Use `CloseWatcher` where the browser has it, and a history step elsewhere. Fixes: G22.
- **FRM-9** An address with capital letters goes to the same address in small letters, for every page that has a name in its address: `/shop/Textiles` opens `/shop/textiles`. Fixes: G65.
- **FRM-10** The words of the page not found are "We can't find this page", with the "Arre!" sticker, a row of new products and a way to search. Fixes: U43.

## When the line drops or the store fails

- **FRM-11** If the browser is offline when a shopper presses a link, a filter, a sort or a page number, the page stays as it is and says "You're offline. Try again." The browser's own error page never replaces the store. Fixes: G115.
- **FRM-12** The store has its own page for a page that couldn't load at all, with the logo and a way home. It never shows a blank white page. Fixes: G1.
- **FRM-13** Every form keeps what was typed when its press gets no answer, and says "Check your connection and try again." This covers Register, the code page, Your details, Sign out and the new-password page as well as Sign in and addresses. Fixes: G108.
- **FRM-14** An error page asks about a payment only on the checkout and the pages that follow it. Fixes: G108.
- **FRM-15** With JavaScript off, each page says "This store needs JavaScript. Turn it on, or WhatsApp us", with the number, in place of a loader that never ends. Fixes: U66.
- **FRM-16** Every button that sends something shows that it is working: its label changes to the doing word, a spinner stands before it, it keeps its width, and a second press does nothing. "Create account" becomes "Creating account", "Confirm email" becomes "Confirming", and "Place order" becomes "Placing order". Fixes: U17, G35.

## Fitting every screen

- **FRM-17** A price, a count or a word never breaks in the middle, at any text size up to 200%. Counts, dates and order numbers, such as "1 piece", "1 to 5 January" and "AK-1042", stay on one line. When a price has no room beside a name, it goes under the name. Check the home's heading, the buy bar and the bag drawer with the text at 200%. Fixes: G69, U43, G86. Interface gap 82.
- **FRM-18** A pinned bar takes its place in the page, unpinned, when the screen is shorter than 30 em. The bar that holds a page's own button, on a product's page, in the bag and at the checkout, stays pinned down to 20 em, so a phone held sideways keeps it. Check the bag at 320 × 256 px and at 844 × 390 px. Fixes: G85. Interface gaps 55, 150.
- **FRM-19** The announcement bar hides on a screen less than 400 px tall. Check a phone held sideways. Fixes: U48.
- **FRM-20** Everything a shopper presses is at least 44 px tall, links in a line of text included. Check the product's name on an order, "Ask us how to care for this piece" and "Edit bag" at the checkout. Fixes: G93, U43.
- **FRM-21** Running text is held to about 70 characters a line, a column of about 31rem, on Help, the policies, craft stories and product descriptions. `DESIGN.md` says so. Fixes: U26.
- **FRM-22** An email address breaks before its "@" and nowhere else. Check the code page, the new-password page and Help at 768 px. Fixes: U47, G86.
- **FRM-23** The page sets `viewport-fit=cover`, so the room kept for an iPhone's home indicator works. A plain number on an order isn't turned into a phone link. Fixes: G91.
- **FRM-24** Before launch, someone opens the store on a real iPhone for ten minutes and checks: the scrim behind a sheet reaches the screen's end, the page behind a sheet doesn't scroll, Search opens with its keyboard, and the header holds as Safari's bar shrinks. The simulator can stand in until then. Fixes: G91.
- **FRM-44** The store is in English alone. Its pages load the two typefaces and no other font, with English letters, digits and ₹. The "क" of the logo is a drawing, so it needs none.

## The menu and the account mark

- **FRM-25** The phone menu holds the wishlist and Sign out under the account's name, for a signed-in shopper. Fixes: U19.
- **FRM-26** The tick on the account icon, which an account without a name shows (FRM-75), sits at the icon's shoulder and leaves the head in view. It is 16 px, with a cotton rim. `DESIGN.md` says so. Fixes: U52. Interface gap 219.
- **FRM-27** Parts that no page uses aren't ported: the green button style, `id` and `children` on the action failure, `className` on the breadcrumb separator, and custom words on Previous and Next. `DESIGN.md` drops the green button. Fixes: U53.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **FRM-28** When the code behind the menu, Filters, Sort, All types, the bag drawer or the full-screen photo can't be fetched, the page stays as it is and says so, as in FRM-11. The store reloads a page by itself only after a release, and at most once. Old issue 110.
- **FRM-29** On a slow phone, the first press on any of those shows something within 200 ms. A list opened before the page has finished loading stays open. Old issues 110, 162. Interface gaps 191, 240.
- **FRM-30** A link typed by hand, in a setting, a page or a story, is a path of this store or an http, https, mailto or tel address. The form refuses anything else, and a page drops it. Old issues 110, 271.
- **FRM-31** An address that names nothing answers with a real 404, and a signed-out shopper who opens the checkout, the account or an order is redirected by the server. Old issue 122.
- **FRM-32** The row of new products on the page not found is read only when that page shows. Old issue 173.
- **FRM-33** When the navigation row has more links than fit, its edge shows that it scrolls. Old issue 135.
- **FRM-34** The menu marks the page shown with the header row's underline as well as its weight. A press on that row goes to the page's top. `DESIGN.md` says so. Old issue 114. Interface gap 213.
- **FRM-35** A finger can drag a bottom sheet or the menu shut. It follows the finger, a flick closes it, and a short pull settles back. Old issue 110.
- **FRM-36** A waiting button is marked `aria-disabled`, never `disabled`, so it keeps the keyboard's focus. Old issue 105.
- **FRM-37** In forced colours, a button that is off looks off. Minus and plus change colour under a press. Old issues 185, 198, 202.
- **FRM-38** At 360 px with the text at 200%, nothing scrolls sideways, notices and the order summary don't double their side padding, a notice's words go under its icon when they have no room beside it, and a total of ₹10,00,000 stays inside its panel. A phone number never breaks across lines. Old issues 210, 220, 229, 269, 284, 295.
- **FRM-39** When a page fails, the browser's tab says so. Old issue 99.
- **FRM-40** A NUL character in an address, a search or a form gets an ordinary answer, never a server error. Old issue 225.
- **FRM-41** Each link is fetched ahead once a page. A link in running text is bold. A link looks like one before a pointer reaches it, a product's name in the bag and on an order included. Words that send a shopper to a page of the store are a link to it. Old issues 259, 284, 291. Interface gaps 113, 159.
- **FRM-42** Messages say "Try again", never "Please try again". Old issue 291.
- **FRM-43** `DESIGN.md` comes over without its old parts about a blog, whose place the drawings of [step 19](19-blog.md) take, and without record numbers from the old repos. Old issue 103.

## From the interface review

These come from the review of the old store's interface on 31 December 2026, and from the design drawn from it. Interface gap 105 names one of its 255 gaps.

A rule without a number comes from the design alone. Where `DESIGN.md` says otherwise than a rule of this kind, in any step, it changes with the rule.

### The finish: paper on cloth

[ADR 3](../adr/0003-paper-on-cloth.md) says why. These are the exact values. `DESIGN.md` takes them as it comes over, and the test that holds the tokens equal to it holds them too.

| Name          | Value                                                                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Cloth         | `#F9F2E5`                                                                                                                                                    |
| Cotton        | `#FFFBF4`, as in the old store                                                                                                                               |
| Chosen wash   | `#FEF5E0`                                                                                                                                                    |
| Quiet rule    | 1 px of `#EDE0CA`                                                                                                                                            |
| Edge          | `0 0 0 1px rgb(34 28 22 / 0.07)`                                                                                                                             |
| Rest          | the edge, `0 1px 2px -1px rgb(34 28 22 / 0.1)` and `0 2px 6px rgb(34 28 22 / 0.05)`                                                                          |
| Lift          | the edge, `0 6px 12px -6px rgb(34 28 22 / 0.16)` and `0 18px 32px -12px rgb(34 28 22 / 0.2)`                                                                 |
| Float         | `0 0 0 1px rgb(34 28 22 / 0.06)`, `0 12px 24px -8px rgb(34 28 22 / 0.18)` and `0 32px 64px -16px rgb(34 28 22 / 0.3)`                                        |
| Yellow button | `inset 0 1px 0 rgb(255 251 244 / 0.55)`, `inset 0 -1px 0 rgb(34 28 22 / 0.12)`, `0 1px 2px rgb(34 28 22 / 0.2)` and `0 4px 10px -4px rgb(227 155 27 / 0.55)` |
| Outline       | `0 1px 2px rgb(34 28 22 / 0.08)`                                                                                                                             |
| Field         | `inset 0 1px 2px rgb(34 28 22 / 0.06)`                                                                                                                       |
| Answer        | `cubic-bezier(0.23, 1, 0.32, 1)`, 160 to 240 ms                                                                                                              |
| Travel        | `cubic-bezier(0.77, 0, 0.175, 1)`, 250 ms                                                                                                                    |
| Slide         | `cubic-bezier(0.32, 0.72, 0, 1)`, 360 ms in and 240 ms out                                                                                                   |
| Colour        | `ease`, 150 ms                                                                                                                                               |

- **FRM-45** A page where a shopper chooses or does something stands on cloth, as do Help and the policies. What lies on it is a sheet of cotton, and each sheet holds one job: a step of the checkout, an order, a form, the filters, a product's card. The home, About, and the opening of search and of a craft's page stay cotton, with bands of cloth. Interface gap 190.
- **FRM-46** No sheet lies inside another. Inside one, parts are told apart by space or a quiet rule, and a box is cloth or a wash. From 768 px a sheet has corners of 24 px, 28 to 32 px inside it and 20 px to the next one. Below that it has corners of 16 px, 20 px above and below its words, 16 px beside them and 12 px to the next one.
- **FRM-47** There are four heights and no other: a quiet box has the edge, a sheet rests, a card under a pointer lifts, and what opens over the page floats. The page itself is flat. A yellow button, an outline one and a field each have the small shadow of their own, and the sticker keeps its hard one. As drawn, so have a yellow button under a pointer, a print among About's photographs, the neem panel and the skip link: `DESIGN.md` names each.
- **FRM-48** Where one corner stands inside another, the outer one is the inner one plus the space between them. A product's card has corners of 20 px, round a photograph of 12 px with 8 px between. On a phone they are 16, 10 and 6 px. Interface gap 183.
- **FRM-49** Every photograph has a hairline inside its edge, `inset 0 0 0 1px rgb(0 0 0 / 0.1)`, so a pale one ends where it ends. The full-screen one has none. Interface gap 192.
- **FRM-50** What a shopper chose, and the page shown in a side menu, has the chosen wash. A chosen card also has a kajal edge. What is only under a pointer never looks chosen. Interface gap 158.
- **FRM-51** The focus line shows on every ground, at once and with no fade: kajal with a haldi-soft halo on cotton, cloth and khadi, and cotton on the dark ground of a full-screen photograph. Interface gap 10.
- **FRM-52** Everything pressed answers at once, under a finger too. A button shrinks to 97%, an icon to 92% and a card's photograph to 98.5%. A row washes khadi. A link in a sentence turns kajal, and its line thickens. An outline button on khadi washes cotton. A press on a button's very edge still counts, and what is off doesn't answer. Interface gaps 67, 133, 193, 217.
- **FRM-53** Under a mouse pointer, and never after a tap, a product's card rises 3 px and lifts, and its photograph grows to 103% in 600 ms. An arrow leans 4 px the way it goes.
- **FRM-54** What moves takes one of three curves. Presses, menus, cards and messages answer, what is on the screen and moves to another place travels, and drawers and sheets slide. Every change of colour fades. What opens comes from where it lives, and what leaves starts at once and is gone sooner than it came. What a key opens is there at once. Interface gaps 211, 251.
- **FRM-55** Nothing moves by itself but the loader and the spinners while the store works, the thread of the home and of the list of crafts, which is drawn once, at a first visit (CRF-12), and the photographs of an order just placed, which settle once.
- **FRM-56** For a shopper who asked for less motion, nothing slides, rises, grows or shrinks. Colours and fades stay, in 120 ms. The loader stands still, so here alone the word "Loading" shows under it, and a spinner fades in and out in its place. Interface gaps 39, 210.
- **FRM-57** In forced colours, which take fills and shadows away, every button, sheet, card, menu and choice has an edge. What says "this one" is drawn as an edge too: the photograph shown, the chosen thumbnail and the current step of an order. Interface gaps 154, 157.
- **FRM-58** `DESIGN.md` lists every pair of colours that may meet, those on cloth and the chosen wash included, and a test measures each: at least 4.5 to 1 for words, and 3 to 1 for an icon or the edge of a control. Rani words stand on cotton alone. Interface gap 218.
- **FRM-59** Words of 14 px and smaller stand 0.06em further apart. An icon's line is 1.75 at 24 px, 2 at 20 px and 2.25 at 16 px. Digits that change in place have one width. Light words on green are no heavier on a Mac than drawn. A paragraph, a list item and a card don't end in one short word alone, where the browser can prevent it. Interface gaps 137, 138, 153, 182, 215.
- **FRM-60** Every apostrophe and quotation mark that a shopper reads is a curly one. The words on a button can be selected and copied. Interface gaps 202, 216.
- **FRM-61** One thing has one look wherever it stands: a card, a group of fields, a sum, and a product's line in the bag, at the checkout and on an order. A line's price stands level with the first line of its name. Every amount is kajal, delivery included. Interface gaps 140, 148, 163, 164, 166.
- **FRM-62** Pages share one frame. The way back, the heading and the end of the page stand at the same distances from the header and the footer. What stands one under another shares its edges, the header's icons, two buttons of one size and a sheet's foot included. On a page shorter than the screen, the footer's top shows. Interface gaps 132, 156, 162, 171, 188, 197, 205, 206, 207.
- **FRM-63** What stands beside a longer column stays in view as the page scrolls, on a window tall enough to hold it. Check the filters at 1,440 × 832 px and the policies' menu at 1,024 × 768 px. Interface gaps 100, 169.

### Waiting for the server

- **FRM-64** Wherever the store waits for the server, two things show it. What was pressed answers within 100 ms, or as FRM-29 says on a slow phone: its words change to the doing word, or a small ring takes the place of its icon, its number or its count, and it keeps its size. Then, 0.2 s after the press, the loader stands over the place that is about to change, in the middle of what can be seen of it. What was there fades to 45% and can't be pressed. An answer that comes sooner shows no loader. The mark stands alone, with no word under it, and a screen reader hears "Loading" as it comes. Its ring sews itself round in 2 s. Each step holds its own rows of the table. Interface gaps 105, 131, 209, 240, 248.

| What a shopper presses                                                       | What answers at once                                                | What the wait covers                                   |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------ |
| A page number, Previous or Next                                              | A ring round the number                                             | The products                                           |
| A filter beside the products                                                 | Its tick, and a ring in its count's place                           | The products                                           |
| "Show pieces" in the filter sheet                                            | A ring in the button                                                | The sheet stays open until the products are there      |
| An order in Sort                                                             | Its name on Sort's button, with a ring for the arrow                | The products                                           |
| A tile of Shop by type, a filter chip, "Clear all filters", "See all pieces" | A ring in what was pressed                                          | The products                                           |
| A search, or "Did you mean"                                                  | A ring in the button                                                | The results                                            |
| The menu, Filters, Sort, All types or the bag, for the first time            | The button's pressed look, until it opens                           | –                                                      |
| A product, a craft, an order or any other page                               | The pressed look, and a ring on a product's photograph              | The page under the header                              |
| An option of a product                                                       | The option                                                          | The price, the photograph and the stock line, together |
| A photograph, to see it large                                                | The page's own copy, large at once                                  | The sharp one, which takes its place                   |
| The heart on a card, or Save                                                 | The heart itself, filled or emptied                                 | –                                                      |
| Add to bag                                                                   | "Adding"                                                            | –                                                      |
| Plus or minus                                                                | The number asked for                                                | The total                                              |
| Remove or Undo                                                               | A ring in the bin's place                                           | The product's line                                     |
| "Move to bag" or "Move to wishlist"                                          | A ring in the button                                                | The product's card or line                             |
| The sixth digit of a PIN code                                                | "Looking up 731204" under the field                                 | –                                                      |
| "Check again" on a product someone else is paying for                        | "Checking"                                                          | –                                                      |
| Checkout, from the bag or its drawer                                         | A ring in the button, until the checkout is there                   | –                                                      |
| Place order or Pay                                                           | "Placing order" or "Opening payment", on a button that stays yellow | –                                                      |
| The button of any other form, and Sign out                                   | Its doing word, as in FRM-16                                        | –                                                      |
| Continue with Google                                                         | A ring in the button, until Google opens                            | –                                                      |
| "Make default", or "Yes, delete"                                             | A ring in the button                                                | The address's card                                     |
| "Show older orders", or the way back to the newest                           | A ring in the link                                                  | The list of orders                                     |
| "Download invoice"                                                           | "Getting your invoice"                                              | –                                                      |
| "Try again"                                                                  | "Trying again"                                                      | –                                                      |

- **FRM-65** A wait that fails, or gets no answer in 10 seconds, ends and says so. What was there comes back as it was, nothing typed or chosen is lost, and the words name what didn't come: "The next page didn't come. Check your connection and try again." After Place order and Pay, CHK-17 and PAY-9 hold instead.

### Opening, answering and typing

- **FRM-66** For 0.4 s after a sheet, a drawer, a menu or a dialog opens, a press inside it or beside it does nothing, so the second press of a pair chooses and closes nothing. A second Enter or Space does nothing for as long where a key opened it, while Escape and Back count at once. As soon as it starts to close, a press reaches the page. Interface gaps 222, 253.
- **FRM-67** A sheet, a drawer or a dialog taller than the screen scrolls, and its last button can always be reached. Check Filters, Sort and the end of the payment hold at 844 × 390 px with the text at 200%. Interface gap 29.
- **FRM-68** What a shopper must read next takes the focus as it comes: the heading of a page that stopped, the reason a form was refused, and the words that a code or a link has gone. After a second press that fails in the same way it takes the focus again, so it is read again. A refused field and its whole message are on the screen together. Interface gaps 7, 23, 89, 90.
- **FRM-69** Any other answer is read out once and leaves the focus alone: a PIN code's with the city and state it filled in, a "Check again"'s, a count's. Its place is on the page before its words are. Interface gaps 61, 66, 75, 173.
- **FRM-70** A message goes as soon as what it is about changes: a field's at the first change to that field, one about an address when another is chosen, "Your details are saved." at the next change. The list of what to mend stays whole until the next press. Interface gaps 47, 141, 232, 233.
- **FRM-71** An empty or mistyped field gets the store's own words under it, such as "Enter your email, like name@example.com.", and never the browser's bubble. A field that the browser fills in keeps the store's colours, a refused one's pink included. The "+91" before a mobile number fills its end of the field. Interface gaps 98, 152, 250.
- **FRM-72** With the text at 200%, only words and the signs beside them grow. A phone's margins stay 20 px, and panels, buttons and fields keep narrow insides, so ten digits of a mobile number, six of a PIN code and the hint in the search field show whole. Products stand in one column, an amount keeps to the right edge, and a pill's arrow stays beside its words. A link over two lines starts at the left edge and stands clear of the next one. Check at 390 px. Interface gaps 1, 11, 36, 129, 130, 135, 146, 147, 151, 172, 189, 198, 204.
- **FRM-73** At the top of a page the header is whole and still, a page just opened included. Further down, a movement of less than 6 px neither hides its row nor brings it back. Interface gap 241.

### The header's buttons

The store owner asked for these on 31 December 2026. The wishlist's own button comes with step 10.

- **FRM-74** Each icon of the header has its word under it, always in sight, at 12 px: Account, Wishlist and Bag, with Help before them from 768 px, and Search below 1,024 px. When the words don't fit, as with larger text, all of them go together, and each icon keeps its name for a screen reader. Wishlist and Bag carry their count on haldi while they hold something. Check 360 px, and 390 px with the text at 200%.
- **FRM-75** Signed out, the account's button shows a person's outline and says "Sign in". Signed in, it shows the shopper's initial on a green disc and says "Account", with a small arrow from 1,024 px. An account without a name keeps the outline, with the tick of FRM-26.
- **FRM-76** From 1,024 px, Account opens a menu under it, by a press or a key and never by pointing. It holds the name and the email, then Your orders, Wishlist with its count, Addresses, Your details, a quiet rule and Sign out. Below 1,024 px, Account opens the account's page, whose tabs are Orders, Wishlist, Addresses and Your details.
- **FRM-77** The first time an account is signed in, a note points at the account's button: "This is your account. Your orders, addresses and details are here.", with "Got it". It shows once for each account and never at the checkout. It leaves the focus alone, and Esc closes it too.

## Left for later steps

What this step doesn't do yet, because a page or a part of a later step brings it. Each point is a rule, what is missing, and the step.

- **FRM-1** A link of the header, the menu or the footer to a craft: step 2, which makes the crafts' collection.
- **FRM-3** The template's own list of categories beside the shop, `components/layout/search/Categories.tsx`, still names one with nothing for sale: step 4, which replaces it.
- **FRM-3** A link to a craft or to an item type, which also shows only while something of it is for sale: step 2, which makes both. A category whose last product an order takes keeps its link for up to a day, since the shop plugin lowers the stock without telling the store. Step 4 brings lists and links up to date at the next page load (LST-29).
- **FRM-3** The last button of the template's example home, "All products", leads to `/products`, which has no page (`src/endpoints/seed/home.ts`): step 3, which builds the home.
- **What comes over unchanged** The rest of `components/ui`. The badge comes with the first product card, at step 3. The dialog, the sort's menu, the page numbers and the choices of a filter: step 4. The row that opens a part of a product's page: step 5. The look of a field: step 7. A field's error and the fields of a form: step 8. The fact tag, and the toast with its Undo and Close: step 10. Until then the dialogs and the toasts are the template's.
- **What comes over unchanged** A flush link, a quiet link, a card's link, the zoom buttons and a small notice's box in the store's looks: each with the step that draws it.
- **FRM-5** A link between the store's frame and the template's loads the whole page, so the focus starts at the page's top. It moves to the main part once both pages are in the store's frame.
- **FRM-6** A category counts as a page of its own though its name is in the query. When step 4 gives it an address, that exception goes.
- **FRM-8 and FRM-66** Filters, Sort and All types (step 4), the full-screen photo (step 5) and the bag drawer (step 10) each take the part that closes the menu on Back, and the one that holds back a second press. A sheet has both by itself, and a dialog or a menu under a button calls them. A change of the address closes what is open, so ticks stay out of the address until the sheet is closed.
- **FRM-10** The words of the page not found: issue 13. Until then the store's frame shows Next.js's own.
- **FRM-11** A page number and a filter of the store's own: step 4. Its search form gives its word back when the line is cut, and "Try again" searches again, and no page holds the form yet. What keeps the page takes every page change for a new step in the history, so a filter that replaces the address of a page with a loader would go one step too far back when it is lost: step 4 sees to it. A link in the words of a page that is still the template's is refused only while the browser knows that it is offline: step 7.
- **FRM-13, FRM-16 and FRM-36** The shop plugin ends every press on the cart alike, so a refusal reads as a lost line, and a press whose answer was lost can add a product twice: step 10. Two presses at one moment, or one while a guest's cart joins the account's, can lose a product: step 10 too. The page that a bank sends a payer back to waits for ever when the store's answer is lost: step 11.
- **FRM-13** The shop plugin forgets a guest's cart when a page's read of it is lost, unless the shopper signs in on that same page. And a tab left open shows the cart of a shopper who signed out in another tab, until it loads a page: step 10.
- **FRM-13** A visitor sees no field of a form on a written page, since only an admin may read what a form asks for. Step 7 builds Help in its place, and step 16 takes the form builder out.
- **FRM-14** The question about a payment in the store's own design, on the checkout's error page: step 10.
- **FRM-15** With JavaScript off, a page not found and a page that fails on the server are blank, because Next.js sends both without HTML and has no place for the words. No step brings them while that stays so.
- **FRM-25** The wishlist in the menu: step 10. Sign out under the account's name: step 8. The crafts with their photographs: step 2.
- **FRM-31** The checkout sends a signed-out shopper to Sign in: step 10. The template lets a guest order until then.
- **FRM-31** The loader between the pages of the store's frame comes with its second page, at step 3. A page that is drawn at each request would answer 200 behind it for an address that names nothing.
- **FRM-35** A finger can't drag the template's menu and cart shut. Each goes with its page, the cart at step 10.
- **FRM-46** The sheet that holds one job, with 28 to 32 px inside it and 20 px to the next one: step 4, with the filters. The sheet of one centred thing, such as an error page's, is there.
- **FRM-48** The corners of a product's card and of the photograph inside it: step 3, with the card.
- **FRM-50** The look of what is chosen, for which the wash is among the colours: a filter and an order in Sort at step 4, the page shown in the policies' menu at step 7 and in the account's at step 8, and an address and a way to pay at step 10.
- **FRM-52 and FRM-53** The press and the rise of a card: step 3. The tick that a button draws once it is done, and the heart: step 10. The words with an arrow that say "Opening": step 4.
- **FRM-54** What a key opens is there at once in the phone menu. Filters, Sort and All types (step 4) and the bag drawer (step 10) tell their sheet of the key in the same way, and a dialog (step 4) and a menu under a button (steps 4, 5 and 8) do so themselves.
- **FRM-61** One look for each thing, built once where it first stands: the card at step 3, a group of fields at step 8, a product's line and a sum at step 10, and both on an order at step 12.
- **FRM-63** What stays in view beside a longer column: the filters at step 4, a product's buying column at step 5, the policies' menu at step 7, and the sum beside the bag and the checkout at step 10.
- **FRM-66** The template's menu, cart, dialog and lists don't hold back a second press, and take the presses for the page while they close. Each goes with its page, the cart at step 10.
- **FRM-67** Filters and Sort at 844 × 390 px with the text at 200%: step 4. The end of the payment hold: step 10. A sheet that is taller than the screen scrolls whole by itself. One whose top and foot stay in place lets its middle go whole on a short screen, or its rows are left with no room.
- **FRM-68** The words that a code has gone, and "Logged out successfully." after a press on Sign out: step 8. The checkout that stopped: step 10.
- **FRM-69** A count's answer: step 4. A "Check again"'s: step 5. "Account created successfully.", whose words come with its page and so go unread: step 8. A PIN code's, with the city and state that it fills in: step 9.
- **FRM-64** The loader is built, and no page draws it: nothing leads from one page of the store's frame to another yet. Step 3 switches it on with its second page, by a `loading.tsx` in the store's folder that gives back `PageLoader`. Until then a browser case puts its markup in About's place. It stands on cotton, and a page whose coming ground is known to be cloth gives it that.
- **FRM-64** The other rows of the table: a product, a craft and the loader between pages at step 3; a page number, a filter, a sort, a tile and a search at step 4; an option, a photograph and the delivery check at step 5; a PIN code and an address at step 9; the bag, the heart and "Place order" at step 10; "Opening payment" at step 11; an invoice at step 13. "Show older orders" and "Make default" come with the account's pages, at step 8 and step 12.
- **FRM-65** A page whose own script was lost while it was fetched ahead opens on its error page, whose "Try again" brings it. So does a lost Back to a page that the browser no longer holds show that page's loader, until "Try again". Step 3 tries both in the store's frame, with its second page.
- **FRM-65** The words for products that didn't come: step 4. A press on the template's cart and the page that a bank sends a payer back to still wait for as long as the shop plugin does: steps 10 and 11.
- **FRM-70** "Your details are saved." and the list of what to mend: step 8 and step 10. The template says a save in a toast, which goes by itself.
- **FRM-71** The "+91" in its field, and the store's colours in a field that the browser fills in: step 8, with the first field of the store's own look. A new password may still be of any length, so "Use at least 8 characters." comes with step 8 too. In a form that the store owner writes, an empty field of another kind than an email still reads "Your message is required.": step 16 takes the form builder out.
- **FRM-74** The search's button, its field and the field's own "Clear the search": step 4. Help: step 7. The wishlist and the bag with their counts: step 10. Each button shows with its word as its page comes, and a browser case holds the whole row together until then.
- **FRM-75 to FRM-77** The arrow beside Account, its menu and the note at a first visit: step 8. Until then Account is a link at every width.
- **FRM-37 and FRM-38** Minus and plus, the order summary and a total of ₹10,00,000: step 10.
- **LST-10** After Back to the shop, the page sometimes stands at its top and not where a shopper left it, mostly just after the store has started. A case of `moving.e2e.spec.ts` fails by chance for it. See first whether the loader, which is shorter than the page, still stands there as the browser puts the scroll back: step 4, which builds the page.
- **CAT-64** The names of a product's options and of their kinds, such as Size, have no page drawn again after a change. Nothing shows them but the product's page, which is drawn at each visit. When step 5 keeps that page, the two lists take the hooks of `src/hooks/redrawFrame.ts`, and leave the list `NEEDS_NONE` of its test.
- **ACC-12** Each sign-up takes two connections to the database at once, so some 20 at one moment are all refused after five seconds, and every other page waits meanwhile (`src/collections/Users/hooks/ensureFirstUserIsAdmin.ts`): step 8.
