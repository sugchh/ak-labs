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

## The menu and the account mark

- **FRM-25** The phone menu holds Sign out under the account's name, for a signed-in shopper. Fixes: U19.
- **FRM-26** The tick on the account icon sits at the icon's shoulder and leaves the head in view. `DESIGN.md` says so. Fixes: U52.
- **FRM-27** Parts that no page uses aren't ported: the green button style, `id` and `children` on the action failure, `className` on the breadcrumb separator, and custom words on Previous and Next. `DESIGN.md` drops the green button. Fixes: U53.
