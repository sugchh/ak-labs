# Interface gaps: Orders and account

The 28 gaps on these pages, from the review of the old store's interface on 31 December 2026, the first to fix first. [The index](../interface.md) says how to read them.

## 18. "On its way" goes on promising days that have passed, and hides a failed delivery

- **Priority:** Fix first. **Kind:** interface, writing.
- **Rules:** [ORD-1](../12-orders-and-emails.md), [ORD-2](../12-orders-and-emails.md)
- **Why it matters:** The shopper waits at home on a day that is over, or doesn't learn that the courier came and left. They also aren't told that the returns policy takes back a late parcel. A status must say what is true now and what to do next.
- **In the old store:** On its way. Reaching you 7 to 11 October. Pay ₹7,000 in cash at the door. (read on 31 December, after the courier's scan UNDELIVERED)
- **Change:** Past the last day: "This parcel is later than the 7 to 11 October we promised. Track it, or message us with order number AK-1042." After an undelivered scan: "The courier couldn't deliver this parcel on Monday 12 October. Track it for the next try, or message us with order number AK-1042."
- **Drawings:** `OrderFailedDeliveryPhone`
- **How it was seen:** Drew the 'On its way' story as a cash order whose last scan is UNDELIVERED on 12 October, in a browser whose day was 31 December 2026: the card still said the words above. nextStep and standingWords write the promise frozen on the order and look at neither today nor the last scan. Tried the late sentence in the card at 390 px: 3 lines, no overflow. The same words cause known finding g50 (days that have passed).
- **Pages:** An order's page, Order by its link, Your orders, Order confirmation, An order (account), An order by its link. **Widths:** 390, 768, 1440 px.
- **Old files:** `apps/storefront/src/lib/order.ts:747`, `apps/storefront/src/lib/order.ts:451`, `apps/storefront/src/lib/order.ts:210`, `apps/storefront/src/lib/order.ts:123`, `apps/storefront/src/components/order/order-view-page.tsx:92`, `apps/storefront/src/components/order/order-timeline.tsx:71`, `apps/storefront/src/lib/order.ts:738`, `apps/storefront/src/lib/order.ts:443`, `apps/storefront/src/lib/order.ts:209`

## 19. A cash order's refund is promised by UPI, and the page never asks for the UPI ID it needs

- **Priority:** Fix first. **Kind:** interface, writing.
- **Rules:** [ORD-15](../12-orders-and-emails.md)
- **Why it matters:** The shopper reads that there is nothing to do and waits for money that can't be sent, since the store has no UPI ID for them. Only two policy pages say to write with it. When the reader has to act, the message must say so.
- **In the old store:** You paid ₹7,000, and all of it goes back to you by UPI. The refund hasn't started yet: we'll email you as soon as it has.
- **Change:** You paid ₹7,000, and all of it goes back to you by UPI. Message us the UPI ID to send it to, with your order number. We'll email you once it's sent.
- **Drawings:** `ReturnAskPhone`
- **How it was seen:** Drew the cancelled order's story again as a cash order with its money still owed: the words above show, and 'UPI ID' is nowhere on the page. The delivery policy says 'Cash-on-delivery orders are refunded by UPI, to the UPI ID you give us when you write', and the privacy page says that the order keeps no UPI ID. Tried the new words in the card at 390 px: they fit in 5 lines with no overflow.
- **Pages:** An order's page, Order confirmation, Order by its link, An order (account), An order by its link. **Widths:** 390, 1440 px.
- **Old files:** `packages/shared/src/order.ts:204`, `packages/shared/src/order.ts:226`, `packages/shared/src/order.ts:228`, `packages/shared/src/order.ts:421`, `apps/storefront/src/lib/order.ts:652`, `apps/storefront/src/lib/order.ts:609`, `apps/storefront/src/lib/order.ts:615`

## 20. An address typed without spaces pushes the cards off a phone's screen, and the bin with them

- **Priority:** Fix first. **Kind:** interface, layout.
- **Rules:** [ACC-26](../08-accounts.md)
- **Why it matters:** The end of the address and most of the bin are off the screen, and the whole page slides sideways. One such address widens every card. A grid's cell never goes narrower than its longest word unless it is told that it may (min-w-0), as the order page's Delivery card already is.
- **In the old store:** \<li className=\{`${card} flex flex-col gap-4`\}\> in \<ul className="grid gap-4 md:grid-cols-2"\>
- **Change:** \<li className=\{`${card} flex min-w-0 flex-col gap-4`\}\>
- **In the new store:** A long word breaks inside its card, and the bin stays where it is.
- **Drawings:** `AddressesLongWord`
- **How it was seen:** Story Two Addresses with one line replaced. The page starts to scroll sideways from 35 letters without a space at 320 px, 40 at 360 px and 45 at 390 px. With "FlatNo4B,SunriseApartments,SouthernAvenue" at 320 px the page is 370 px wide and each bin runs from 305 to 349 px, so 15 of its 44 px show. With 51 letters the page is 446 px wide. With min-width: 0 set in the page, it fits at 320 and 390 px.
- **Pages:** Addresses. **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/components/account/saved-addresses.tsx:67`, `apps/storefront/src/components/account/saved-addresses.tsx:90`, `apps/storefront/src/components/account/saved-addresses.tsx:97`

## 21. After a shopper asks for a return, the order page never mentions it

- **Priority:** Fix first. **Kind:** interface.
- **Rules:** [REF-5](../14-refunds-and-returns.md)
- **Why it matters:** Someone who has sent a piece back opens this page to learn where their money is, and is invited to start a return instead. They have to write to the store to find out, or they send a second request.
- **In the old store:** The order's data has no field for a return that was asked for, picked up or received. A delivered order's card always says "You can ask to return a piece until Thursday 7 January and we'll pick it up free."
- **Change:** Add the return's state to the order view (asked, picked up, with us) and let nextStep() say it in place of the return rule: "Return asked for on 2 January. We'll pick up the saree.", then "Your saree is back with us. We'll start the refund." Give Your orders' card the same state.
- **Drawings:** `OrderReturnAskedPhone`, `OrdersLaptop`, `OrdersPhone`
- **How it was seen:** Checked twice. Read again in the code: the order's data holds nothing about a return that was asked for.Read the whole order view contract (order-view.ts 115 to 178) and deliveredRule(): the words depend only on the delivery day and on whether a piece may come back. The delivered stories show the same sentence whatever happened since. Only a refund, once started, adds a row in the Payment card. Not tried with a real return, since the storefront has no data to draw one from.This one was read in the code. Nobody has seen it on a page.
- **Pages:** An order (account), An order by its link, Your orders. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `packages/shared/src/contracts/order-view.ts:115`, `apps/storefront/src/lib/order.ts:609`, `apps/storefront/src/lib/order.ts:736`, `apps/storefront/src/lib/order.ts:443`

## 22. Pressing an address's bin twice can delete the address, because "Yes, delete" opens right under the pointer

- **Priority:** Fix first. **Kind:** interaction, layout.
- **Rules:** [ACC-28](../08-accounts.md)
- **Why it matters:** A shopper who double-clicks the bin, or presses it again to change their mind, deletes the address without ever reading the question. There is no undo. A control must not move away and leave a dangerous one in its place.
- **In the old store:** \<div className="mt-auto flex flex-wrap items-center gap-2"\> holds the buttons at the card's bottom, and \<details className="group ml-auto text-right open:basis-full"\> moves the bin to a row of its own as it opens.
- **Change:** Take mt-auto off the row: \<div className="flex flex-wrap items-center gap-2"\>. The buttons then follow the address by 16 px, and the question opens downwards, away from the pointer. The price: in two cards side by side, the Edit buttons no longer stand level when one address is longer. Going further, the bin can stay where it is pressed: make the details `contents`, put ml-auto on its summary, and give \[&::details-content\] basis-full and text-right.
- **Drawings:** `AddressDeletePhone`, `Cards`
- **How it was seen:** Checked twice. Checked again with a longer address beside it: the second press sent "Yes, delete".Story Two Addresses at 768 px, with the default address one line longer ("Flat 4B, Tower 2, Rosewood Garden Apartments, Phase II"). The bin stood at y 448 to 492. After the first press "Yes, delete" stood at y 458 to 502, across the same x. A double-click sent the delete form (caught in the probe, nothing was deleted). It takes a card about 82 px or more shorter than its neighbour. The Default tag alone gives 44 px, and each extra line 25 px. With the story's shorter address the second press closed the question, at 768, 1024 and 1440 px. On a phone the second press hits nothing. Both After versions tried in the page: without mt-auto the second press hits nothing at 768, 1024 and 1440 px, and with the bin held still (tried at 390 and 768 px) it closes the question.
- **Pages:** Addresses. **Widths:** 768 px.
- **Old files:** `apps/storefront/src/components/account/saved-addresses.tsx:105`, `apps/storefront/src/components/account/saved-addresses.tsx:120`, `apps/storefront/src/components/account/saved-addresses.tsx:127`

## 73. Saving, deleting or choosing a default address says nothing when it worked

- **Priority:** Fix next. **Kind:** accessibility, interface, writing.
- **Rules:** [ACC-27](../08-accounts.md)
- **Why it matters:** After a delete the card is just gone, and a person using a screen reader or a keyboard hears nothing and starts again from the top of the page. The store already answers a save in one place, so silence elsewhere reads as failure.
- **In the old store:** `redirect(ADDRESSES)` after each: the list comes back with no words. Connect Google returns to plain Your details the same way. Save changes, one page away, answers "Your details are saved."
- **Change:** Do what Save changes does: `redirect(`$\{ADDRESSES\}?address=saved`)` (and `deleted`, `default`), and draw the same `<FocusedNotice kind="success">` over the cards: "Address saved.", "Address deleted.", "This is your default address now." Connect Google: "Google is connected."
- **Drawings:** `AddressesLaptop`, `AddressesPhone`
- **How it was seen:** Read all three address actions and googleAnswerPath(): each success goes to the bare address. The Addresses page has 0 live regions, counted in the page. Your details' Saved story shows the notice and its focus working.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Addresses, Add an address, Edit the address, Your details (Connect Google), Add or edit an address, Your addresses. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/actions/addresses.ts:115`, `apps/storefront/src/lib/actions/addresses.ts:141`, `apps/storefront/src/lib/actions/addresses.ts:165`, `apps/storefront/src/lib/details-form.ts:63`, `apps/storefront/src/components/account/saved-addresses.tsx:53`, `apps/storefront/src/components/account/saved-addresses.tsx:46`

## 74. "This order isn't in this account" tells people to use another account, but gives no way to do it

- **Priority:** Fix next. **Kind:** interface, layout.
- **Rules:** [ORD-32](../12-orders-and-emails.md)
- **Why it matters:** The advice needs Sign out, which below 1,440 px stands only at the foot of Your details. The loudest button on the screen leads away from the order the person came for.
- **In the old store:** "If you placed it from another account, sign in with that one to see it." over one haldi button, "Keep browsing the stall", `mt-8 w-fit ${rowButton("primary")}`, which stretches to 1,312 px because w-full wins over w-fit. The payment page says the same with only a Help link. The order page's tab says "Order placed".
- **Change:** On both pages: `<Link href="/account" className={formButton("primary", "lg")}>Your orders</Link>` and beside it the account's own `<SignOut className={buttonVariants({ variant: "ringed" })} />`, under a line that names who is signed in. formButton is the store's rule for this width, so w-fit and rowButton go. Title the tab "Your order" when there is none.
- **Drawings:** `OrderNotFoundPhone`
- **How it was seen:** Rendered at 1440 px: the button measured 1,312 px wide; without w-full it measured 229 px. The payment page's only link in this state is Help and contact. The order link's page, in its own not-found state, does offer Your orders, so three pages answer the same moment in three ways.
- **Pages:** Order confirmation, not in this account, Confirming a payment, not in this account, Order placed. **Widths:** 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/order/confirmation-page.tsx:42`, `apps/storefront/src/components/order/pending-page.tsx:257`, `apps/storefront/src/app/order/confirmed/[id]/page.tsx:9`

## 75. The PIN code's answer and the city and state that it fills in are shown but never spoken

- **Priority:** Fix next. **Kind:** accessibility.
- **Rules:** [FRM-69](../01-store-frame.md)
- **Why it matters:** A blind shopper types the PIN code and isn't told that two more fields were filled, or that the store can't deliver there. They learn the first only on reaching City, and the second perhaps never. WCAG 4.1.3 Status Messages (AA).
- **In the old store:** \<p id=\{`${id}-help`\} className="mt-2 text-small text-dust"\>: after the sixth digit it changes from "6 digits. The state and city fill in from it." to "We deliver to 700029. City and state filled in from it.", with no status role.
- **Change:** Give the PIN code's help role="status": a liveHelp flag on the field's spec, set by address-fields.tsx alone. The paragraph is on the page before its words change, so the change is read.
- **In the new store:** The PIN code's answer, with the city and state it fills in, is read out.
- **How it was seen:** Storybook, Pin Code Fills The Place: 700029 typed key by key filled Kolkata and West Bengal and changed the help. No status or alert region changed. After tested in the story: with role="status" on the paragraph, the region's text changed to "We deliver to 700029. City and state filled in from it."
- **Pages:** Add an address, Edit the address, Check out. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/ui/form-fields.tsx:110`, `apps/storefront/src/components/commerce/address-fields.tsx:207`

## 76. A screen reader hears "At your door, now" while the parcel is still days away

- **Priority:** Fix next. **Kind:** accessibility.
- **Rules:** [ORD-7](../12-orders-and-emails.md)
- **Why it matters:** The backend marks the step that comes next, and the hidden word says that it is happening. A blind shopper hears that the parcel is at the door, then "Expected 7 to 11 October". The two disagree, and only the screen reader gets the wrong word. WCAG 1.3.1 Info and Relationships (A).
- **In the old store:** current: "now", with aria-current="step", on the first step that isn't done yet. So a new order says "Packed, now", and one on its way "On its way, done" and then "At your door, now".
- **Change:** current: "next" on an order's timeline, without aria-current there. The payment-confirming page draws the same list and its step really is happening, so that one keeps "now": let the caller pass the word.
- **In the new store:** It says "next", not "now", until the parcel is at the door.
- **Drawings:** `OrderFailedDeliveryPhone`, `OrderOnItsWayLaptop`, `OrderOnItsWayPhone`, `OrderPlacedCashPhone`, `OrderPlacedLaptop`, `OrderPlacedPhone`
- **How it was seen:** Storybook, Every Step Open: the items read "On its way, done" and "At your door, now Expected 7 to 11 October", with aria-current="step" on the last, under a card headed "On its way". orderSteps in the backend's lib/order-view.ts sets current to the step after the last one done.
- **Pages:** Order placed, An order's page, An order by its link. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/order/order-timeline.tsx:24`, `apps/storefront/src/components/order/order-timeline.tsx:95`

## 77. The confirmation page goes out of date: it asks for cash that has been paid, and offers no help once an order is cancelled

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [ORD-33](../12-orders-and-emails.md)
- **Why it matters:** A tab left open on a phone reloads days later, and Back or the browser's history opens it too. The shopper then reads two opposite facts about ₹7,000 on one screen, or learns that their order is cancelled with no way to ask on the page.
- **In the old store:** `return <OrderDetail order={order} email={email} />` at every stage. A delivered cash order reads "Keep ₹7,000 ready for the courier." and "reaching you 7 to 11 October" over "At your door. Paid ₹7,000 in cash." A cancelled one has no WhatsApp, no Email and no way to its order page, only "Keep browsing the stall", and its tab still says "Order placed".
- **Change:** Before that return: `if (order.stage !== "placed" || isOver(order)) redirect(`/account/orders/$\{encodeURIComponent(id)\}`)`. The order's own page already says every later stage correctly, with help at its end. The confirmation's branches for a cancelled or refunded order can then be deleted, and "Order placed" is true whenever its tab says it. ADR 0101 needs a line about it.
- **In the new store:** Once the order moves on, the confirmation page leads to the order's own page, which is always up to date.
- **How it was seen:** Storybook, order-detail Cash Confirmed with its stage set to delivered: both sentences stand on one 390 px screen. order-detail Cancelled: its only links are the two pieces and Keep browsing the stall. codCallout() returns nothing only for a cancelled or returning order. The redirect itself was not run. Rated MEDIUM because the empty bag links here for one day only, so later visits come from an open tab or the history.
- **Pages:** Order confirmation. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/order/confirmation-page.tsx:48`, `apps/storefront/src/lib/order.ts:235`, `apps/storefront/src/lib/order.ts:205`, `apps/storefront/src/lib/order.ts:626`, `apps/storefront/src/app/order/confirmed/[id]/page.tsx:9`

## 78. One wrong digit on Your details throws away everything that was typed

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [ACC-18](../08-accounts.md)
- **Why it matters:** The shopper can't see what was wrong with the number, and has to type the name again. Two forms a tab apart behave in opposite ways.
- **In the old store:** `if (typed && !phone) redirect(detailsPath("phone"))`: the answer carries only which field was wrong. The page draws the saved values again, so "Enter a 10-digit mobile number." stands under an empty field or under the old, valid number, and a new name is gone too.
- **Change:** Give this form what the address form has: `useGuardedActionState(saveDetails, …)` with `fields` in a refused answer, and TextField's value from `saved?.fields ?? account`. The address form keeps every field this way already.
- **Drawings:** `DetailsWrongNumberPhone`
- **How it was seen:** The Wrong Number story, which the store describes as "its field takes the focus, empty again", draws the error with the phone field empty (its value read as ""; that story's account has no saved number, and with one the old number stands there). The address form's Things To Fix story keeps 98765 and 7000 in their fields under their errors.
- **Pages:** Your details. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/lib/actions/account.ts:49`, `apps/storefront/src/lib/actions/account.ts:52`, `apps/storefront/src/components/account/account-details-page.tsx:180`, `apps/storefront/src/components/account/account-details-page.tsx:189`

## 79. Your orders doesn't say that a cash order is waiting for a phone call

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [ORD-3](../12-orders-and-emails.md), [ORD-4](../12-orders-and-emails.md)
- **Why it matters:** The parcel doesn't leave until the shopper has said yes on the phone. The list promises days that depend on a call it doesn't mention, so an unknown number goes unanswered.
- **In the old store:** standingWords() writes "Placed, reaching you 7 to 11 October." for a cash order nobody has confirmed. The order's own page says "We'll call to confirm".
- **Change:** In standingWords(), first: `if (order.stage === "placed" && order.payment_method === "cod" && !order.cod_confirmed_at && !isOver(order)) return "We'll call to confirm."`
- **Drawings:** `OrderPlacedCashPhone`, `OrdersLaptop`, `OrdersPhone`
- **How it was seen:** Every Stage story: AK-1046 is a cash order whose cod\_confirmed\_at is null (read from the story's data), and its card says "Placed, reaching you 7 to 11 October."
- **Pages:** Your orders. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/lib/order.ts:443`, `apps/storefront/src/lib/order.ts:739`

## 80. The page that confirms a payment gives up after a minute, and leaves the shopper to reload it

- **Priority:** Fix next. **Kind:** interaction, interface.
- **Rules:** [PAY-9](../11-razorpay.md)
- **Why it matters:** This is someone whose money has left and whose order isn't there yet. The page asks them to work the browser, which is awkward inside another app's window, and its label claims it is still checking.
- **In the old store:** After 60 seconds: "It can take a few minutes. Reload this page to check, or look in Your orders later." No control does it, and the pill over the heading goes on saying "Confirming now".
- **Change:** Put the reload in the sentence as a link to the page's own address: "It can take a few minutes. Check again, or look in Your orders later.", with "Check again" drawn as Your orders is (`tallLink font-bold`). Let the pill read "Still confirming" once data-phase is timedOut.
- **Drawings:** `PaymentConfirmingPhone`
- **How it was seen:** The Minute Over story draws those words with one link, Your orders. CONFIRMING\_POLL.windowMs is 60,000 ms, while ADR 0138's job that finishes late payments runs every 2 minutes, so a payment that needs the job will often outlast the page. In the source the pill's words never change; only its dots stop. The full page after its minute was not seen drawn.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Confirming a payment. **Widths:** 390, 768, 1440 px.
- **Old files:** `apps/storefront/src/lib/confirming.ts:46`, `apps/storefront/src/lib/confirming.ts:190`, `apps/storefront/src/components/order/pending-page.tsx:87`, `apps/storefront/src/components/order/confirming-poll.tsx:119`

## 81. Most laptops get the phone's account menu, and have to scroll to the end of Your details to sign out

- **Priority:** Fix next. **Kind:** layout.
- **Rules:** [ACC-45](../08-accounts.md)
- **Why it matters:** The sidebar fits long before it appears, so a 1,366 px laptop has a row of pills over an empty right half, and Sign out is on one page only, below the fold. On a shared computer that matters. A layout should keep its wide form until it stops fitting.
- **In the old store:** The sidebar with Sign out starts at xl: (1,440 px): xl:flex-row, xl:w-64, xl:block, and xl:hidden on Your details' Sign out section.
- **Change:** Start it at lg: (1,024 px): change each xl: at these places to lg:, and update DESIGN.md's "The account's frame" and ADR 0136, which chose 1,440 px. No new breakpoint is needed.
- **In the new store:** The account's menu stands at the left from 1,024 px, with Sign out in sight.
- **Drawings:** `AccountLaptop1280`
- **How it was seen:** Your details in Storybook. Sign out's top is 1,271 px down at 1,024 px wide, 1,283 px at 1,280 px and 1,287 px at 1,366 px, before the store's header is added. The words end at 680 px, so half of a 1,366 px screen is empty. With the xl: rules applied from 1,024 px in the page, Sign out stands at 225 px, the page's column is 624 px wide at 1,024 px and 880 px at 1,280 px, and an order, Addresses and the address form show no sideways scroll. At 1,024 px an order's three cards go two and one, as they already can.
- **Pages:** Your orders, An order in the account, Addresses, Add or edit an address, Your details. **Widths:** 1024, 1366 px.
- **Old files:** `apps/storefront/src/components/account/account-shell.tsx:25`, `apps/storefront/src/components/account/account-shell.tsx:39`, `apps/storefront/src/components/account/account-shell.tsx:60`, `apps/storefront/src/components/account/account-shell.tsx:61`, `apps/storefront/src/components/account/account-shell.tsx:63`, `apps/storefront/src/components/account/account-shell.tsx:71`, `apps/storefront/src/components/account/account-shell.tsx:78`, `apps/storefront/src/components/account/account-details-page.tsx:101`, `apps/storefront/src/components/account/account-details-page.tsx:114`, `apps/storefront/src/components/account/account-orders-page.tsx:35`, `apps/storefront/src/components/account/saved-addresses.tsx:30`, `apps/storefront/src/components/account/address-form-page.tsx:36`, `apps/storefront/src/components/account/account-order-page.tsx:29`

## 82. Delivery days, order numbers and phone numbers split across two lines

- **Priority:** Fix next. **Kind:** typography.
- **Rules:** [FRM-17](../01-store-frame.md)
- **Why it matters:** The day a parcel comes, the order's number and the number we will call are what a buyer opens these pages for, and each reads wrongly at a glance when it is cut in two. The store already joins a day to its month, and has a helper that keeps a phone number whole.
- **In the old store:** "reaching you 7 / to 11 October", "order number AK- / 1042", "+91 98765 / 43210", "Diary and 1 / more", "within 48 / hours". Ranges, counts and these two phone numbers are joined with ordinary spaces.
- **Change:** Range: `${firstDay(from, to)}\u00a0to\u00a0${formatDay(to)}`. Phone: `phoneText(...)` in place of `formatIndianMobile(...)` in order.ts. Count: `${count}\u00a0${pieceNoun(count)}`, and the same space before "more" and "hours". Order number in a sentence: wrap it in `<span className="whitespace-nowrap">` with a small helper beside `breakBeforeAt`. Keep its ordinary hyphen, so that a copied number still works in Admin's search.
- **Drawings:** `OrderCancelledCashPhone`, `OrderDeliveredPhone`, `OrderFailedDeliveryPhone`, `OrderOnItsWayLaptop`, `OrderOnItsWayPhone`, `OrderPlacedCashPhone`, `OrderPlacedLaptop`, `OrderPlacedPhone`, `OrderReturnAskedPhone`, `OrdersLaptop`, `OrdersPhone`
- **How it was seen:** I checked 16 widths from 320 to 1,440 px in four stories and on the live Help page. The range splits in Your orders at every phone width tried but 360, and on the confirmation at all nine from 360 to 430. The order number splits on the confirmation at 414 and 430 px. The phone number splits at 320 and 340 px on both cash pages. With the After tried in the page, each stays on one line at 390, 414 and 320 px.
- **Pages:** Your orders, Order confirmation, An order's page, The order link's page, Help and contact. **Widths:** 320, 360, 390, 414, 430, 768 px.
- **Old files:** `packages/shared/src/dates.ts:203`, `apps/storefront/src/lib/order.ts:247`, `apps/storefront/src/lib/order.ts:742`, `apps/storefront/src/lib/order.ts:630`, `apps/storefront/src/lib/order.ts:655`, `apps/storefront/src/lib/order.ts:435`, `apps/storefront/src/components/order/order-detail.tsx:180`, `apps/storefront/src/components/order/order-view-page.tsx:154`, `packages/shared/src/copy.ts:29`, `apps/storefront/src/lib/seller.ts:11`

## 231. When the payment is confirmed, the top of the page goes on saying it is still being confirmed

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [PAY-9](../11-razorpay.md)
- **Why it matters:** This is the answer the shopper has been waiting for, and it arrives as the smallest, palest words on the page while everything large says the opposite. A state that has changed should change everywhere at once.
- **In the old store:** One line in dust, 416 px under the top of the heading on a phone, turns to "Your payment is through. Opening your order." Over it stand the three moving dots, "Confirming now", "We're confirming your payment" and the tracker's "Confirming it now".
- **Change:** Turn all of it with the switch that already stills the dots. In the pill, wrap the dots and words in a span with `group-has-[[data-phase=opening]]/pending:hidden`, and add beside it `hidden group-has-[[data-phase=opening]]/pending:inline-flex` holding a 16 px CheckIcon and "Payment confirmed". Do the same with two spans in the h1 ("We're confirming your payment", "Your payment is through") and two OrderTimelines, the second with its middle step done. Hide the lead sentence with the same class. The line then says only "Opening your order."
- **In the new store:** The pill, the heading and the words change together.
- **How it was seen:** Set the island's own phase and words in the Confirming story at 360, 390 and 1440 px. Pill, heading, tracker and all three dot animations stayed as they were; the dots stop only for timedOut. The line stood at 528 px, the heading's top at 112 px. The page holds until the next one paints: on the live store the order link's page first painted after 0.45 s on this line, and after 1.0 to 1.5 s with a slow 4G line and a slowed processor (4 loads). Drew the After in the page at 390 px: the pill keeps its 40 px height.
- **Pages:** A payment being confirmed. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/order/pending-page.tsx:83`, `apps/storefront/src/components/order/pending-page.tsx:87`, `apps/storefront/src/components/order/pending-page.tsx:126`, `apps/storefront/src/components/order/pending-page.tsx:286`, `apps/storefront/src/components/order/confirming-poll.tsx:188`

## 232. "Your details are saved." stays up while you change them again, and saving a second time shows nothing new

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [FRM-70](../01-store-frame.md)
- **Why it matters:** The page says "saved" over a name that isn't. After the second save nothing tells the shopper whether it worked. An answer belongs to one press and should end with it. The address form and Sign in already do this (useAnswerOfThisVisit), and Your details does not.
- **In the old store:** The answer lives in the page's address (`?details=saved`). The green notice stands over the form until the shopper leaves, whatever is typed under it. A second save comes back to the same address, so the same notice stays and doesn't take the focus again.
- **Change:** Make the form an island as Save address is: `useGuardedActionState(saveDetails, …)` that returns its answer instead of redirecting. Show the notice in a `role="status"` box `mt-6` over Save changes, where the finger is, with `key={useAnswerNumber(answer)}`, and drop it at the first edit. Placed there, its going moves no field. What was typed then also survives a refusal, which is number 78.
- **In the new store:** The notice stands over Save changes, goes when a field is changed, and comes again at the next save.
- **Drawings:** `Fields`
- **How it was seen:** Saved story at 390: notice at 216 to 275 px, Save changes at 655. Typed a new first name, and the notice was still there. Drew the story again with the same answer, as a second save does: the same element stayed and the focus stayed on the page's body. The second-save part is from the code and that redraw, not from a running store.
- **Pages:** Your details. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/account/account-details-page.tsx:159`, `apps/storefront/src/lib/actions/account.ts:69`, `apps/storefront/src/components/feedback/focused-notice.tsx:21`

## 157. In high-contrast mode the current step looks the same as the steps to come

- **Priority:** Polish. **Kind:** accessibility.
- **Rules:** [FRM-57](../01-store-frame.md)
- **Why it matters:** A shopper with low vision who uses Windows' high-contrast colours sees three empty rings and can't tell where the order is. WCAG 1.4.11 Non-text Contrast (AA).
- **In the old store:** \<span className="size-2.5 rounded-pill bg-kajal" /\>: the dot is a background, which high-contrast mode paints in the page's own colour.
- **Change:** Draw the dot as the store's radio does: import radioMark from components/ui/choice.tsx and use \<span className=\{radioMark.dot\} /\>, a dot made of an edge.
- **In the new store:** The current step keeps its own dot in high contrast.
- **How it was seen:** Storybook with forced colours on: the dot's colour was rgb(255, 255, 255) on a white page, and the ring was empty. After tested in the story: a dot made of a 0.3125rem edge showed.
- **Pages:** Order placed, An order's page, Confirming your payment. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/order/order-timeline.tsx:40`

## 158. In the account's side menu, the page you are on and the one you point at look alike

- **Priority:** Polish. **Kind:** colors.
- **Rules:** [FRM-50](../01-store-frame.md)
- **Why it matters:** Two beige pills one above the other blur which page is open; only the bold tells. DESIGN.md gives haldi-soft to what a person chose and khadi to the pointer, and one job should have one colour in both side menus.
- **In the old store:** `xl:aria-[current]:bg-khadi` with `hover:bg-khadi`. The policies' side menu marks its current page in `bg-haldi-soft`.
- **Change:** Use `xl:aria-[current]:bg-haldi-soft` in `NAV_LINK`, as the policy menu does, and change the same words in DESIGN.md's account nav.
- **Drawings:** `AddAddressLaptop`, `AddressesLaptop`, `DetailsLaptop`, `OrderOnItsWayLaptop`, `OrdersLaptop`
- **How it was seen:** At 1440 px with the pointer on Orders while Addresses is the current section: both backgrounds are rgb(244,233,214); the weights are 500 and 700. The proposed pair, kajal on haldi-soft, measures 13.86:1 in the policy menu.
- **Pages:** Your orders, An order's page, Addresses, Your details. **Widths:** 1440 px.
- **Old files:** `apps/storefront/src/components/account/account-shell.tsx:25`, `apps/storefront/src/components/information/policy-menu.tsx:18`, `DESIGN.md:868`, `DESIGN.md:820`

## 159. The confirmation says "It's always in Your orders" but doesn't link to it

- **Priority:** Polish. **Kind:** interface.
- **Rules:** [FRM-41](../01-store-frame.md)
- **Why it matters:** The shopper has just placed an order and is told where to find it. The payment page a moment earlier makes the same words a link, so plain text here looks like an oversight.
- **In the old store:** "It's always in Your orders. The confirmation email carries a link to this order." with no link in the note.
- **Change:** Make "Your orders" in the note a link to /account, in the global link look, as the payment page does for the same two words.
- **Drawings:** `OrderPlacedLaptop`, `OrderPlacedPhone`
- **How it was seen:** The On The Confirmation story of the order note holds 0 links. The whole confirmation links only to the pieces, WhatsApp, Email and the stall.
- **Pages:** Order confirmation. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/order.ts:542`, `apps/storefront/src/components/order/order-note.tsx:33`

## 160. From an older page of orders there is no way back to the newer ones

- **Priority:** Polish. **Kind:** interface.
- **Rules:** [ORD-30](../12-orders-and-emails.md)
- **Why it matters:** "Show older orders" sounds as if it adds to the list. After it, the newest orders are gone and nothing says so. All pieces offers Previous, page numbers and Next for the same step.
- **In the old store:** Page 2 has the same heading, "Your orders", ten other orders and only "Show older orders", which replaces the list. "Back to your newest orders" exists only on an empty page.
- **Change:** When `page > 1`, put the link the empty page already has, "Back to your newest orders", over the list, and "Page 2" in Small dust under the heading.
- **In the new store:** Page 2 says so, and offers "Back to your newest orders".
- **Drawings:** `OrdersPageTwoPhone`
- **How it was seen:** Rendered the story with page 2 in the address: heading "Your orders", and the only paging link was "Show older orders" to page 3. Matters only after a shopper's tenth order.
- **Pages:** Your orders, page 2 and on. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/account/account-orders-page.tsx:36`, `apps/storefront/src/components/account/account-orders-page.tsx:87`

## 161. "Delete this address?" offers Yes but no No, and the bin moves when it is pressed

- **Priority:** Polish. **Kind:** interface.
- **Rules:** [ACC-28](../08-accounts.md)
- **Why it matters:** A person who pressed the bin by mistake sees one button, "Yes, delete". The bin they pressed is no longer under their finger.
- **In the old store:** `open:basis-full` sends the bin to a row of its own as the question opens. The only way to say no is to press the bin again, which nothing on the page says. Escape does nothing.
- **Change:** Let the summary itself say it: beside the icon, `<span className="hidden group-open:inline">Keep it</span>`, and hide the bin while open (`group-open:hidden` on the icon), so the control that opened the question closes it in words.
- **Drawings:** `AddressDeletePhone`
- **How it was seen:** At 390 px on the second card the bin went from 749 px to 801 px down the page when pressed, a move of 52 px. Pressed Escape: the question stayed open. With a keyboard, Yes, delete is the next Tab stop and its ring shows. The delete itself is confirmed, so no escalation trigger applies.
- **Pages:** Addresses. **Widths:** 390, 768, 1440 px.
- **Old files:** `apps/storefront/src/components/account/saved-addresses.tsx:120`, `apps/storefront/src/components/account/saved-addresses.tsx:125`

## 162. An order's heading stands at a different distance from what is above it on each page

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-62](../01-store-frame.md)
- **Why it matters:** In the account the heading drifts away from its "All orders" link on a laptop, though the address form beside it keeps them together. From an email's link on a phone it sits tight under the header. Pages of one kind should start on one line.
- **In the old store:** OrderView opens with \<div className="flex flex-col gap-4 lg:pt-6"\>, space meant for the link's page, which the account's page gets too. The link's page uses pageFrame (pt-4), the frame of a page that opens with a trail, though it has none.
- **Change:** Take lg:pt-6 off OrderView's first div and off the run-out message's div, and give the link's page the confirmation's frame: `${pageContainer} py-12`.
- **Drawings:** `OrderOnItsWayLaptop`
- **How it was seen:** Gap from the back link to the heading: 16 px on both account pages at 390 and 768 px, then 40 px on the order and 16 px on the address form at 1,024 and 1,440 px. On the live link's page at 390 px the heading starts 16 px under the header, where Sign in and the order-placed page have 48 px. With the padding taken off in the page at 1,024 px, the gap is 16 px.
- **Pages:** An order in the account, An order by its link. **Widths:** 390, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/order/order-view-page.tsx:132`, `apps/storefront/src/components/order/order-link-page.tsx:25`, `apps/storefront/src/components/order/order-link-page.tsx:38`, `apps/storefront/src/components/account/account-order-page.tsx:33`

## 163. The same pieces are lined up two ways: by the middle on the order-placed page, by the top on the order's page

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-61](../01-store-frame.md)
- **Why it matters:** When a name wraps on a phone, the photographs and amounts no longer start on the names' first line, so the list is harder to run down. One part drawn twice also drifts apart. Things in a row should share an edge.
- **In the old store:** order-detail.tsx draws its own OrderLines with items-center, so the photograph and the amount float to the middle of the words.
- **Change:** Delete order-detail.tsx's LineTitle and OrderLines and use order-record.tsx's OrderLines, with the line's words as a prop (this page also says "Cloth not included.").
- **Drawings:** `OrderPlacedCashPhone`, `OrderPlacedLaptop`, `OrderPlacedPhone`
- **How it was seen:** At 320 px on the order-placed page the amounts start 25 and 45 px below the top of their names, and the second photograph 17 px below its name. On the order's page all three start at 0 px in both rows.
- **Pages:** Order placed. **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/components/order/order-detail.tsx:111`, `apps/storefront/src/components/order/order-detail.tsx:121`, `apps/storefront/src/components/order/order-record.tsx:71`

## 164. The two name fields are spaced differently from the rest of the address form

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-61](../01-store-frame.md)
- **Why it matters:** On a narrow phone, or with larger text, Last name crowds First name while every other field has more room. On a wider screen the middle edges miss each other by 2 px. Fields of one form should share one step.
- **In the old store:** gap-3 on the names' grid: 12 px both ways. The city and state below use gap-x-3 gap-y-5 md:gap-x-4.
- **Change:** gap-x-3 gap-y-5 md:gap-x-4 on the names' grid too, in address-fields.tsx and on Register.
- **Drawings:** `AddAddressLaptop`, `AddAddressNoDeliveryPhone`, `AddAddressPhone`
- **How it was seen:** At 320 px Last name's label is 12 px under the First name box, and the other fields measured are 20 px apart. At 1,024 px the name boxes meet at 354 and 366 px, and City and State at 352 and 368 px. With the After set in the page, all are 20 px apart, and the edges match. Checkout and Register share the class; I read their code and did not measure them.
- **Pages:** Add or edit an address, Checkout, Register. **Widths:** 320, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/address-fields.tsx:201`, `apps/storefront/src/components/commerce/address-fields.tsx:22`, `apps/storefront/src/app/register/page.tsx:110`

## 165. "2 pieces. One basket with lid." reads as if one is missing

- **Priority:** Polish. **Kind:** writing.
- **Rules:** [ORD-6](../12-orders-and-emails.md)
- **Why it matters:** The buyer of two reads that one is coming, and may write to ask. A count and what it counts should agree in one sentence.
- **In the old store:** 2 pieces. One basket with lid.
- **Change:** 2 pieces, each: one basket with lid.
- **Drawings:** `OrderFailedDeliveryPhone`, `OrderOnItsWayLaptop`, `OrderOnItsWayPhone`, `OrderPlacedLaptop`, `OrderPlacedPhone`
- **How it was seen:** Shows on the order's stories for the line of two baskets at ₹2,500, on the order page and on the confirmation. lineWords joins the count to the piece's own note, which is written for a single piece.
- **Pages:** An order's page, Order confirmation, Order by its link. **Widths:** 390 px.
- **Old files:** `packages/shared/src/order.ts:506`

## 166. Cards have a thinner edge on Your orders and Addresses than on the order they open

- **Priority:** Polish. **Kind:** ui.
- **Rules:** [FRM-61](../01-store-frame.md)
- **Why it matters:** The same card is drawn two ways one press apart: Your orders, then the order. Beside each other on a phone the account's cards look fainter.
- **In the old store:** `card = "rounded-md border-1 border-jute …"` is 1 px, and the order's own cards, the order note, the checkout's cards and Help's are `rounded-md border border-jute`, 1.5 px. The empty state is 1.5 px too, though its comment and DESIGN.md say 1 px.
- **Change:** `card = "rounded-md border border-jute bg-cotton p-5 md:px-6"`, and in DESIGN.md write 1.5px on the account's three cards and the empty state. DESIGN.md's Shapes section already gives 1.5 px to an edge and keeps 1 px for the rules that separate rows.
- **Drawings:** `AddressDeletePhone`, `AddressesLaptop`, `AddressesPhone`, `DetailsLaptop`, `DetailsPhone`, `DetailsWrongNumberPhone`, `OrdersLaptop`, `OrdersPhone`
- **How it was seen:** Read in the code: one string at 1 px against seven at 1.5 px with the same corner and colour. On a standard screen both round to 1 px, so it shows on phones and high-density laptops, which this test browser doesn't reproduce.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Your orders, Addresses, Your details, One order, The empty bag, No match. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/layout.ts:120`, `apps/storefront/src/components/order/order-record.tsx:116`, `apps/storefront/src/components/order/order-note.tsx:22`, `apps/storefront/src/components/feedback/empty-state.tsx:32`

## 248. After the sixth digit of a PIN code, the address form gives no sign that it is looking the place up

- **Priority:** Polish. **Kind:** interaction.
- **Rules:** [FRM-64](../01-store-frame.md)
- **Why it matters:** On a slow line the shopper starts typing the city and hunting through the states, the two things the store was about to do for them. The checkout and a piece's page both say "Checking delivery to 700029" for the same wait.
- **In the old store:** `const [lookup, lookupAction] = useGuardedActionState(…)`: the third value, whether it is still asking, is thrown away. The help goes on reading "6 digits. The state and city fill in from it."
- **Change:** Keep it: `const [lookup, lookupAction, asking] = …`, and pass `pinNote={asking && !pinLookup ?`Looking up $\{pin\}`: pinLookup?.ok ? pinLookup.delivery.note : undefined}`. The words take the help line's own place, so nothing moves.
- **In the new store:** "Looking up 731204" stands under the field until the place is known.
- **Drawings:** `Fields`
- **How it was seen:** Typed 700029 in the Empty story at 390: with no answer yet, the help, the fields and the status region were unchanged. In the answered story the city stood at 465 px and the house at 565 px, the same as before the answer, so the line has room. How long the live lookup takes, I could not measure.
- **Pages:** Add an address, Edit the address. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/account/address-form.tsx:114`, `apps/storefront/src/components/account/address-form.tsx:185`, `apps/storefront/src/components/commerce/address-fields.tsx:185`
