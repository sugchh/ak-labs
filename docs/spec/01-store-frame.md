# 1. The store's frame

The header, the phone menu, the footer, the design, and the behaviour that every page shares.

## What comes over unchanged

- The design tokens, the two typefaces, `DESIGN.md` and the test that holds the tokens equal to it. One light theme.
- The announcement bar, the pinned header row that leaves on the way down and returns on the way up, the navigation row from 768 px, the phone menu below 1,024 px, the footer, and the checkout's reduced header.
- The loader, the skip link, the toast, the sheets, the dialogs and every component in `components/ui`, built on Base UI.
- Payload's admin panel keeps its own look.

## Links

- **FRM-1** The header's links, the menu's links and the footer's columns are edited in the admin panel, in the Header and Footer settings. A link goes to a page, a category, a craft or an address typed by hand.
- **FRM-2** The announcement bar's sentences are edited in the Header settings. No sentence, no bar.
- **FRM-3** A link shows only when its page exists. Each step adds the links to the pages it builds.
- **FRM-4** The menu's first item is "All pieces", so its name matches the page it opens. Fixes: U22.

## Moving between pages

- **FRM-5** When a link changes the page, the focus moves to the page's main part, and the next Tab reaches that page's first control. It never lands in the footer. Fixes: G112.
- **FRM-6** After a page change, a screen reader hears the new page's heading, never the heading of the page just left. Moving the focus to the new heading may do this and FRM-5 together. Check it on category, product and craft pages. Fixes: G113.
- **FRM-7** "Skip to content" moves the focus without adding a step to the browser's history, so Back still leaves the page. Fixes: G98.
- **FRM-8** On a phone, Back closes whatever is open on top: the menu, Filters, Sort, All types, the bag drawer, a dialog or the full-screen photo. A second Back leaves the page. Ticked filters stay ticked after the first Back. Use `CloseWatcher` where the browser has it, and a history step elsewhere. Fixes: G22.
- **FRM-9** An address with capital letters goes to the same address in small letters, for every page that has a name in its address: `/shop/Textiles` opens `/shop/textiles`. Fixes: G65.
- **FRM-10** The words of the page not found are "We can't find this page", with the "Arre!" sticker, a row of new products and a way to search. Fixes: U43.

## When the line drops or the store fails

- **FRM-11** If the browser is offline when a shopper presses a link, a filter, a sort or a page number, the page stays as it is and says "You're offline. Try again." The browser's own error page never replaces the store. Fixes: G115.
- **FRM-12** The store has its own page for a page that couldn't load at all, with the logo and a way home. It never shows a blank white page. Fixes: G1.
- **FRM-13** Every form keeps what was typed when its press gets no answer, and says "Check your connection, then try again." This covers Register, the code page, Your details, Sign out and the new-password page as well as Sign in and addresses. Fixes: G108.
- **FRM-14** An error page asks about a payment only on the checkout and the pages that follow it. Fixes: G108.
- **FRM-15** With JavaScript off, each page says "This store needs JavaScript. Turn it on, or WhatsApp us", with the number, in place of a loader that never ends. Fixes: U66.
- **FRM-16** Every button that sends something shows that it is working: its label changes to the doing word, a spinner stands before it, it keeps its width, and a second press does nothing. "Create account" becomes "Creating account", "Confirm email" becomes "Confirming", and "Place order" becomes "Placing order". Fixes: U17, G35.

## Fitting every screen

- **FRM-17** A price, a count or a word never breaks in the middle, at any text size up to 200%. Counts and dates such as "1 piece" and "1 to 5 January" stay on one line. When a price has no room beside a name, it goes under the name. Check the home's heading, the buy bar and the bag drawer with the text at 200%. Fixes: G69, U43, G86.
- **FRM-18** A pinned bar takes its place in the page, unpinned, when the screen is shorter than 30 em. Check the bag at 320 × 256 px. Fixes: G85.
- **FRM-19** The announcement bar hides on a screen less than 400 px tall. Check a phone held sideways. Fixes: U48.
- **FRM-20** Everything a shopper presses is at least 44 px tall, links in a line of text included. Check the product's name on an order, "Ask us how to care for this piece" and "Edit bag" at the checkout. Fixes: G93, U43.
- **FRM-21** Running text is held to about 70 characters a line, a column of about 31rem, on Help, the policies, craft stories and product descriptions. `DESIGN.md` says so. Fixes: U26.
- **FRM-22** An email address breaks before its "@" and nowhere else. Check the code page, the new-password page and Help at 768 px. Fixes: U47, G86.
- **FRM-23** The page sets `viewport-fit=cover`, so the room kept for an iPhone's home indicator works. A plain number on an order isn't turned into a phone link. Fixes: G91.
- **FRM-24** Before launch, someone opens the store on a real iPhone for ten minutes and checks: the scrim behind a sheet reaches the screen's end, the page behind a sheet doesn't scroll, Search opens with its keyboard, and the header holds as Safari's bar shrinks. The simulator can stand in until then. Fixes: G91.
- **FRM-44** The store is in English alone. Its pages load the two typefaces and no other font, with English letters, digits and ₹. The "क" of the logo is a drawing, so it needs none.

## The menu and the account mark

- **FRM-25** The phone menu holds Sign out under the account's name, for a signed-in shopper. Fixes: U19.
- **FRM-26** The tick on the account icon sits at the icon's shoulder and leaves the head in view. `DESIGN.md` says so. Fixes: U52.
- **FRM-27** Parts that no page uses aren't ported: the green button style, `id` and `children` on the action failure, `className` on the breadcrumb separator, and custom words on Previous and Next. `DESIGN.md` drops the green button. Fixes: U53.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **FRM-28** When the code behind the menu, Filters, Sort, All types, the bag drawer or the full-screen photo can't be fetched, the page stays as it is and says so, as in FRM-11. The store reloads a page by itself only after a release, and at most once. Old issue 110.
- **FRM-29** On a slow phone, the first press on any of those shows something within 200 ms. Old issues 110, 162.
- **FRM-30** A link typed by hand, in a setting, a page or a story, is a path of this store or an http, https, mailto or tel address. The form refuses anything else, and a page drops it. Old issues 110, 271.
- **FRM-31** An address that names nothing answers with a real 404, and a signed-out shopper who opens the checkout, the account or an order is redirected by the server. Old issue 122.
- **FRM-32** The row of new products on the page not found is read only when that page shows. Old issue 173.
- **FRM-33** When the navigation row has more links than fit, its edge shows that it scrolls. Old issue 135.
- **FRM-34** The menu marks the page shown with the header row's underline as well as its weight. `DESIGN.md` says so. Old issue 114.
- **FRM-35** A finger can drag a bottom sheet or the menu shut. Old issue 110.
- **FRM-36** A waiting button is marked `aria-disabled`, never `disabled`, so it keeps the keyboard's focus. Old issue 105.
- **FRM-37** In forced colours, a button that is off looks off. Minus and plus change colour under a press. Old issues 185, 198, 202.
- **FRM-38** At 360 px with the text at 200%, nothing scrolls sideways, notices and the order summary don't double their side padding, a notice's words go under its icon when they have no room beside it, and a total of ₹10,00,000 stays inside its panel. A phone number never breaks across lines. Old issues 210, 220, 229, 269, 284, 295.
- **FRM-39** When a page fails, the browser's tab says so. Old issue 99.
- **FRM-40** A NUL character in an address, a search or a form gets an ordinary answer, never a server error. Old issue 225.
- **FRM-41** Each link is fetched ahead once a page. A link in running text is bold. Old issues 259, 284, 291.
- **FRM-42** Messages say "Try again", never "Please try again". Old issue 291.
- **FRM-43** `DESIGN.md` comes over without its parts about a blog, and without record numbers from the old repos. Old issue 103.

## Left for later steps

What this step doesn't do yet, because a page or a part of a later step brings it. Each point is a rule, what is missing, and the step.

- **FRM-1** A link of the header, the menu or the footer to a craft: step 2, which makes the crafts' collection.
- **What comes over unchanged** The rest of `components/ui`. The badge comes with the first product card, at step 3. The dialog, the sort's menu, the page numbers and the choices of a filter: step 4. The row that opens a part of a product's page: step 5. The look of a field: step 7. A field's error and the fields of a form: step 8. The fact tag, and the toast with its Undo and Close: step 10. Until then the dialogs and the toasts are the template's.
- **What comes over unchanged** A flush link, a quiet link, a card's link, the zoom buttons and a small notice's box in the store's looks: each with the step that draws it.
- **FRM-5** A link between the store's frame and the template's loads the whole page, so the focus starts at the page's top. It moves to the main part once both pages are in the store's frame.
- **FRM-6** A category counts as a page of its own though its name is in the query. When step 4 gives it an address, that exception goes.
- **FRM-8** Filters, Sort and All types (step 4), the full-screen photo (step 5) and the bag drawer (step 10) each take the part that closes the menu on Back. A change of the address closes what is open, so ticks stay out of the address until the sheet is closed.
- **FRM-10** The words of the page not found: issue 13. Until then the store's frame shows Next.js's own.
- **FRM-11** A page number and a filter of the store's own: step 4. Its search form gives its word back when the line is cut, and no page holds the form yet. What keeps the page takes every page change for a new step in the history, so a filter that replaces the address of a page with a loader would go one step too far back when it is lost: step 4 sees to it. A link in the words of a page that is still the template's is refused only while the browser knows that it is offline: step 7.
- **FRM-13, FRM-16 and FRM-36** The shop plugin ends every press on the cart alike, so a refusal reads as a lost line, and a press whose answer was lost can add a product twice: step 10. The page that a bank sends a payer back to waits for ever when the store's answer is lost: step 11.
- **FRM-13** The shop plugin forgets a guest's cart when a page's read of it is lost, unless the shopper signs in on that same page. And a tab left open shows the cart of a shopper who signed out in another tab, until it loads a page: step 10.
- **FRM-13** A visitor sees no field of a form on a written page, since only an admin may read what a form asks for. Step 7 builds Help in its place, and step 16 takes the form builder out.
- **FRM-14** The question about a payment in the store's own design, on the checkout's error page: step 10.
- **FRM-15** With JavaScript off, a page not found and a page that fails on the server are blank, because Next.js sends both without HTML and has no place for the words. No step brings them while that stays so.
- **FRM-31** The checkout sends a signed-out shopper to Sign in: step 10. The template lets a guest order until then.
- **FRM-31** The loader between the pages of the store's frame comes with its second page, at step 3. A page that is drawn at each request would answer 200 behind it for an address that names nothing.
- **FRM-35** A finger can't drag the template's menu and cart shut. Each goes with its page, the cart at step 10.
- **FRM-37 and FRM-38** Minus and plus, the order summary and a total of ₹10,00,000: step 10.
