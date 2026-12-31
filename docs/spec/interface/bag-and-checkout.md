# Interface gaps: Bag and checkout

The 47 gaps on these pages, from the review of the old store's interface on 31 December 2026, the first to fix first. [The index](../interface.md) says how to read them.

## 1. With large text, the mobile number field hides the last four digits

- **Priority:** Fix first. **Kind:** accessibility, layout, typography.
- **Rules:** [FRM-72](../01-store-frame.md)
- **Why it matters:** A shopper who enlarges the text can't check the number that the courier rings and that a cash order is confirmed on. Rule: plan for growth; no text is cut off at 200%.
- **In the old store:** input: pl-20 (80 px, 160 px at 200%) and px-4; the +91 cell: px-4. All of it doubles with the text.
- **Change:** On the span round the field (`relative mt-2 block`) set `[--phone-pad:min(1rem,calc((100%-7.4rem)/4))]`; the cell takes `px-(--phone-pad)` in place of `px-4`; the input takes `pr-(--phone-pad) pl-[calc(1.45rem+3*var(--phone-pad))]` in place of `pl-20`. At the normal text size only the gap after +91 changes, from 26 to 17 px.
- **Drawings:** `CheckoutCashPhone`, `CheckoutErrorsPhone`, `CheckoutLaptop`, `CheckoutNoDeliveryPhone`, `CheckoutPhone`, `CheckoutRefusedPhone`
- **How it was seen:** Checkout story at 390 px and 200% text: the field has 116 px for digits that need 187, and shows "987654" of 9876543210. At 360 px it has 86. At 320 px it already cuts at 150% text (114 of 140). With the After tried in the page, 390 and 360 px at 200% both show all ten digits (188 of 188), and 320 and 390 px at normal size keep theirs. Only the checkout was opened; the two account forms use the same field.
- **Pages:** Checkout, Add or edit an address, Your details, An address's form, Check out, Add an address, Edit the address. **Widths:** 320, 360, 390, 430 px.
- **Old files:** `apps/storefront/src/components/ui/form-fields.tsx:62`, `apps/storefront/src/components/ui/form-fields.tsx:101`, `apps/storefront/src/components/commerce/checkout-form.tsx:83`, `apps/storefront/src/components/account/address-form.tsx:50`, `apps/storefront/src/components/account/account-details-page.tsx:88`, `apps/storefront/src/components/commerce/address-fields.tsx:228`, `packages/shared/src/india.ts:27`

## 2. A saved address we can't deliver to is never refused in words, and Pay still works

- **Priority:** Fix first. **Kind:** accessibility, interface, writing.
- **Rules:** [DEL-3](../09-delivery.md), [CHK-8](../10-bag-and-checkout.md)
- **Why it matters:** The shopper isn't told that the chosen address is the problem or what to do, and only learns it after pressing Pay. On the address form the refusal looks like a hint, then talks of filling in the city 'from it'. An error says what is wrong, where it is wrong, and what to do.
- **In the old store:** Checkout, saved address chosen: "Delivery dates show once we can deliver to your PIN code." Address form: "We can't deliver to 794001 yet. Try another PIN code. City and state filled in from it." in grey help text.
- **Change:** Checkout: "We can't deliver to 700029 yet. Choose another address, or add a new one." as the section's notice. Address form: pass the refusal as pinError, as the checkout does, with "We can't deliver to 794001 yet. You can save this address, but we can't send a parcel there." and no filled-in line after it.
- **Drawings:** `AddAddressNoDeliveryPhone`, `CheckoutNoDeliveryPhone`
- **How it was seen:** Drew the checkout's saved-address story with an unserved answer for its PIN code: no element on the page says "can't deliver", since that sentence is written to the PIN field, which is hidden while a saved address is chosen, and 'Pay ₹849' is not turned off. Drew the address form the same way: the three sentences above are its PIN help, and the field isn't marked invalid. The new checkout words fit at 390 px.
- **Pages:** Checkout, Add or edit an address. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/checkout-sections.tsx:88`, `apps/storefront/src/components/commerce/checkout-form.tsx:695`, `apps/storefront/src/components/account/address-form.tsx:185`, `apps/storefront/src/components/commerce/address-fields.tsx:27`, `apps/storefront/src/components/commerce/checkout-form.tsx:368`, `apps/storefront/src/components/commerce/address-fields.tsx:210`

## 3. After Place order is pressed, the button only turns grey and says nothing

- **Priority:** Fix first. **Kind:** accessibility, interaction, interface, writing.
- **Rules:** [FRM-16](../01-store-frame.md)
- **Why it matters:** On a slow phone line the shopper can't tell a press that is working from one that did nothing, at the moment they are ordering. DESIGN.md (Buttons, Loading) names "Placing order" with the spinner for this very button, and Pay already does it later for "Confirming payment".
- **In the old store:** waiting=\{checking ? CHECKING : CONFIRMING\} busy=\{confirming \|\| checking\} (so while the press is on its way, busy is false and the words stay "Place order")
- **Change:** waiting=\{checking ? CHECKING : confirming ? CONFIRMING : way === "cod" ? "Placing order" : "Opening payment"\} busy=\{paying \|\| confirming \|\| checking\}
- **Drawings:** `CheckoutLostPhone`, `CheckoutPlacingPhone`
- **How it was seen:** Story checkout-form--saved-addresses with cash chosen: I recorded the button through a press of Enter. It went disabled, its words stayed "Place order", and aria-busy never appeared. For cash the status region under it has no words either (the step is "ready", whose words are null). The picture shows the button turned off as React turns it off. The After is read from the source and not run.
- **Pages:** Checkout. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/checkout-form.tsx:816`, `apps/storefront/src/components/commerce/checkout-form.tsx:818`, `apps/storefront/src/components/commerce/checkout-form.tsx:819`, `apps/storefront/src/components/commerce/submit-button.tsx:33`, `apps/storefront/src/components/commerce/submit-button.tsx:31`, `apps/storefront/src/components/commerce/checkout-form.tsx:618`

## 4. With large text, the price prints over the piece's name and craft in "Added to your bag"

- **Priority:** Fix first. **Kind:** interface, layout.
- **Rules:** [FRM-17](../01-store-frame.md)
- **Why it matters:** The first thing a shopper sees after adding a piece can't be read. The drawer from 768 px and the bag's own lines already move their words out of the way. Rule: let rows wrap as text grows.
- **In the old store:** \<div className="flex items-center gap-4"\> photograph, \<div className="flex min-w-0 flex-1 flex-col gap-1"\> words, \<p className="shrink-0 …"\> price
- **Change:** Row: `flex flex-wrap items-center gap-4`. Words: `min-w-0 grow basis-32` in place of `min-w-0 flex-1`. Price: add `ml-auto`.
- **In the new store:** With large text the price drops under the name, at the right edge. Nothing prints over anything.
- **Drawings:** `BagAddedLargeText`
- **How it was seen:** Drawer story at 390 px and 200% text: the words get a column 44 px wide while a word needs up to 182. With the name "Vermilion Embroidered Handkerchief" the words run to 383 px, past the sheet's margin at 349, and ₹750 (277 to 349 px) sits on the craft's line. With the After tried in the page, the words get 308 px and nothing touches.
- **Pages:** Bag drawer on a phone, Bag drawer (the phone's sheet). **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/components/commerce/bag-drawer.tsx:192`, `apps/storefront/src/components/commerce/bag-drawer.tsx:194`, `apps/storefront/src/components/commerce/bag-drawer.tsx:200`, `apps/storefront/src/components/commerce/bag-drawer.tsx:195`

## 5. The checkout doesn't say that a cash order waits for a phone call

- **Priority:** Fix first. **Kind:** interface, writing.
- **Rules:** [CHK-12](../10-bag-and-checkout.md)
- **Why it matters:** The order goes nowhere until the shopper answers, and many people don't pick up unknown numbers. The help line tells them that only the courier will use the number, which isn't so. They learn of the call only after ordering.
- **In the old store:** Card: "Pay ₹849 in cash when the parcel comes." Mobile number's help: "10 digits. For the courier, if they need to reach you."
- **Change:** Card: "Pay ₹849 in cash when the parcel comes. We'll call or WhatsApp you first, and send it once you say yes." Help: "10 digits. For the courier, and for us to confirm a cash order."
- **Drawings:** `CheckoutCashPhone`, `CheckoutErrorsPhone`, `CheckoutLaptop`, `CheckoutLostPhone`, `CheckoutPhone`, `CheckoutPlacingPhone`
- **How it was seen:** Cash chosen in the story at 390 px: neither the card, the help nor the words over Place order mention a call. The order's own page then says "We'll call or WhatsApp … to confirm this order. Your parcel leaves once you've said yes." (lib/order.ts:247).
- **Pages:** Checkout. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/checkout/page.tsx:152`, `apps/storefront/src/components/commerce/checkout-form.tsx:85`, `apps/storefront/src/lib/order.ts:247`

## 6. The checkout never shows what is being bought: no name, no option, no photograph

- **Priority:** Fix first. **Kind:** interface, layout.
- **Rules:** [CHK-2](../10-bag-and-checkout.md)
- **Why it matters:** A shopper pays without seeing which saree it is or whether the blouse piece is included, and has to leave the checkout to look. This is the last chance to catch a wrong option. DESIGN.md, Panels, describes the photographs, the fold and the column, and none of them is built.
- **In the old store:** A hand-built "Your order" card with "1 piece ₹750", "Standard delivery ₹99" and "Total ₹849", in one 440 px column at every width.
- **Change:** Draw the card with the project's own \<OrderSummary title="Your order" lines=\{…\}\>, as the payment-confirming page does, with each piece's photograph at 64 by 80, its name, option, quantity and amount above the sums. Then, as DESIGN.md says, put it beside the form from 1,024 px (summaryColumns in lib/layout.ts) and fold it into one bar below that.
- **Drawings:** `CheckoutCashPhone`, `CheckoutErrorsPhone`, `CheckoutLaptop`, `CheckoutNoDeliveryPhone`, `CheckoutPhone`, `CheckoutRefusedPhone`, `CheckoutTimeUpPhone`
- **How it was seen:** Story app/checkout/page--as-opened at 390, 768, 1024 and 1440 px: the card names no piece at any width. At 1440 px it ends at 350 px and Pay stands at 1,676 px of a 1,776 px page, with 500 px empty on each side. "Show order" from DESIGN.md is nowhere in the source.
- **Pages:** Checkout. **Widths:** 320, 390, 768, 1024, 1366, 1440 px.
- **Old files:** `apps/storefront/src/app/checkout/page.tsx:108`, `apps/storefront/src/app/checkout/page.tsx:119`, `apps/storefront/src/app/checkout/page.tsx:103`, `apps/storefront/src/components/commerce/order-summary.tsx:29`, `DESIGN.md:727`, `apps/storefront/src/app/checkout/page.tsx:104`

## 7. When the checkout stops after a press of Pay, a screen reader is told nothing

- **Priority:** Fix first. **Kind:** accessibility.
- **Rules:** [FRM-68](../01-store-frame.md)
- **Why it matters:** The form is replaced by a page that says the order may or may not be placed, and how not to pay twice. A shopper who can't see the screen hears silence and has lost their place, just after paying. WCAG 4.1.3 Status messages and 2.4.3 Focus order.
- **In the old store:** \<h1 className="text-h1"\>The checkout stopped\</h1\>, with nothing that takes the focus and no live region
- **Change:** const heading = useRef\<HTMLHeadingElement\>(null); useEffect(() =\> heading.current?.focus(), \[\]); then \<h1 ref=\{heading\} tabIndex=\{-1\} className="text-h1"\>The checkout stopped\</h1\>. The same on the error page's h1.
- **In the new store:** The heading "The checkout stopped" takes the focus, so it is read out at once.
- **How it was seen:** Checked twice. Checked again on the stand-in page: the heading takes no focus, and nothing on the page is announced.Rendered story: the h1 has no tabindex, the page has 0 status or alert regions, and the focus is on the page's body. The pressed button goes with the form, so nothing else can hold the focus. Focusing the heading would also bring it into view, which is g94's fault. I did not make a real server failure, and the fix is not tried.
- **Pages:** Checkout, The error page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/checkout/error.tsx:10`, `apps/storefront/src/components/feedback/error-state.tsx:37`

## 8. A PIN code nobody delivers to is refused as if another way to pay would help

- **Priority:** Fix first. **Kind:** writing.
- **Rules:** [DEL-3](../09-delivery.md), [CHK-8](../10-bag-and-checkout.md)
- **Why it matters:** The shopper is told that the way of paying is the problem, so they switch from Pay online to cash, press again and are refused again. The address is what has to change. An error must name the fix that works.
- **In the old store:** We can't deliver to this PIN code if you pay this way.
- **Change:** We can't deliver to this PIN code yet. Choose another address, or add a new one.
- **Drawings:** `CheckoutNoDeliveryPhone`
- **How it was seen:** Checked twice. Read again in the code: the note over the sentence says no order is placed there "whichever way the shopper pays".The comment over the sentence says that no order is placed there 'whichever way the shopper pays', and the backend refuses before it looks at the way to pay (refuseUnservedBag in apps/backend/src/lib/serviceability.ts asks the courier with no way to pay in the question). The checkout shows this text under Pay as it stands (backendRefusal in lib/actions/checkout.ts). Known finding g145 quotes a neighbouring fault, that the sentence stays after the address is put right; it doesn't name these words.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Checkout. **Widths:** 390 px.
- **Old files:** `packages/shared/src/errors.ts:121`

## 9. The checkout can end in one sentence that gives no reason and no way on

- **Priority:** Fix first. **Kind:** writing.
- **Rules:** [CHK-32](../10-bag-and-checkout.md)
- **Why it matters:** A shopper who is ready to pay reads neither a reason nor a next step, and the button is gone. The header's Help and Back to bag are all that is left, and the sentence names neither. An error always names the next step.
- **In the old store:** We can't take an order for this bag just now.
- **Change:** We can't take an order for this bag just now, and nothing has been charged. Try again in a little while, or message us on WhatsApp. (with WhatsApp as a link)
- **Drawings:** `CheckoutRefusedPhone`
- **How it was seen:** Checked twice. Read again in the code: the sentence stands alone, with no reason and no link.It shows when Medusa offers no way to deliver, or no way to pay, and nothing else is known. Drew the form in that state at 390 px: the sentence stands alone under Payment, where the ways to pay and the button were. The sister message for the same fault at a press does say it: "We can't deliver this bag just now. Try again in a little while." (lib/actions/checkout.ts:91). The new words fit with no overflow.
- **Pages:** Checkout. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/components/commerce/checkout-form.tsx:861`

## 40. On a phone, Pay and the total aren't kept in view at checkout, though the bag keeps its Checkout there

- **Priority:** Fix next. **Kind:** interface, layout.
- **Rules:** [CHK-2](../10-bag-and-checkout.md)
- **Why it matters:** The shopper presses a pinned Checkout in the bag, and on the next page the total and the button are gone for two screens of form. Rule: keep the main action in stable chrome, and the same on both steps; DESIGN.md, Buy bar.
- **In the old store:** The button stands at the end of the form only; the page has no buy bar
- **Change:** Below 768 px, pin the form's own Pay block as DESIGN.md's Buy bar says: the total row over the same button, in `BuyBar`'s frame, with the hold and terms sentence left in the page. The waiting test "slice 60: names the button by the amount in the phone's buy bar" already asks for it.
- **Drawings:** `CheckoutCashPhone`, `CheckoutErrorsPhone`, `CheckoutLostPhone`, `CheckoutNoDeliveryPhone`, `CheckoutPayFailedPhone`, `CheckoutPhone`, `CheckoutPlacingPhone`, `CheckoutTimeUpPhone`
- **How it was seen:** Checkout story at 390 by 844, with a saved address: the total is at 278 px, Pay at 1,771 px of 1,871, and no pinned bar is on the page. In the bag at the same size, the bar holds the total and Checkout at 736 to 844 px throughout.
- **Pages:** Checkout. **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/components/commerce/checkout-form.tsx:816`, `apps/storefront/src/app/checkout/page.tsx:104`, `apps/storefront/src/components/commerce/buy-bar.tsx:33`, `apps/storefront/src/components/commerce/buy-bar.tsx:29`, `DESIGN.md:761`

## 41. A greyed Checkout stays on screen while the reason for it scrolls away

- **Priority:** Fix next. **Kind:** interface, layout.
- **Rules:** [BAG-7](../10-bag-and-checkout.md)
- **Why it matters:** In a long bag the shopper sees a dead button and no way on. On a laptop the only words near it are about cash on delivery, which read as the reason. Rules: put what belongs together side by side; DESIGN.md, Disabled: "with the reason written beside it".
- **In the old store:** The reason stands once, over the first line; both Checkouts only point to it for a screen reader (`reasons={reasons}`)
- **Change:** Repeat the notice's lead beside each Checkout while it waits: over the button in the phone's bar, and over the summary's, where the pause notice already stands: `<p className="mb-2 text-small font-bold">{change?.lead ?? many?.lead}</p>`. The bar then needs a kind of its own in theme.css, at 136 px in place of 108.
- **Drawings:** `BagChangedPhone`
- **How it was seen:** Bag of too many pieces, lengthened to eight lines. At 1366 by 650, scrolled 800 px: Checkout at 329 to 381 px, its reason 613 px above the top edge, and "Cash on delivery isn't offered for this bag" right under the button. At 390 by 844, scrolled 500 px: Checkout at 780 px, its reason 279 px above the edge. A changed bag uses the same place. The line tried in the bar fits in one row and makes it 136 px tall.
- **Pages:** Bag. **Widths:** 320, 390, 768, 1024, 1366, 1440 px.
- **Old files:** `apps/storefront/src/app/bag/page.tsx:321`, `apps/storefront/src/app/bag/page.tsx:342`, `apps/storefront/src/app/bag/page.tsx:489`, `apps/storefront/src/app/bag/page.tsx:509`, `apps/storefront/src/app/bag/page.tsx:492`, `apps/storefront/src/components/commerce/checkout-link.tsx:27`

## 42. A checkout that can't take the order says so last, under the whole form

- **Priority:** Fix next. **Kind:** interface, layout.
- **Rules:** [CHK-33](../10-bag-and-checkout.md)
- **Why it matters:** The shopper gives a number and an address, reads the delivery dates, and only then learns that nothing can be ordered. The page knew before they began. Rule: the most important thing comes first. ADR 0126 takes the pause bar off the checkout, so there is no other sign.
- **In the old store:** The pause notice, "An order paid online can have up to 10 pieces…" and "Nothing is left to pay…" stand at the end, in the button's place
- **Change:** When the page opens with `pauseNotice` or `noOrder`, show the same words also as a `<Notice kind="warning">` under the "Check out" heading, over "Your order" and its Edit bag link. Keep the words by the button, as ADRs 0126 and 0204 decided. A reason that depends on the PIN code stays where it is.
- **Drawings:** `CheckoutRefusedPhone`
- **How it was seen:** Checkout with too many pieces, at 390 by 844: the first screen looks ready to use, and the words are at 1,369 to 1,444 px, the last thing on a page of 1,492; on a laptop they are at 1,347 px. Nothing to pay: 1,369 px. Ordering paused: the notice is at 1,413 px of the form alone. The bag stops these first, but the drawer's Checkout waits only for a pause, and Sign in also leads straight here.
- **Pages:** Checkout. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/checkout-form.tsx:770`, `apps/storefront/src/components/commerce/checkout-form.tsx:796`, `apps/storefront/src/components/commerce/checkout-form.tsx:861`, `apps/storefront/src/app/checkout/page.tsx:145`, `apps/storefront/src/app/checkout/page.tsx:158`, `apps/storefront/src/components/commerce/checkout-form.tsx:775`, `apps/storefront/src/components/commerce/checkout-form.tsx:779`, `docs/adr/0126-the-operator-pauses-ordering-in-admin-and-every-page-says-until-when.md:26`

## 43. Choosing cash with the arrow keys loses the keyboard's place

- **Priority:** Fix next. **Kind:** accessibility, interface.
- **Rules:** [CHK-14](../10-bag-and-checkout.md)
- **Why it matters:** Down arrow chooses cash, then the focus vanishes. The next arrow key no longer changes the choice, and a screen reader loses its place at the last step before ordering. One Tab finds the radio again. WCAG 2.4.3 Focus order.
- **In the old store:** if (!below) return \<label className=\{`${CARD_ROW} ${CARD_EDGE}`\}\>\{row\}\</label\>, else a div round the label: two shapes, so React makes a new radio as the security check appears
- **Change:** One shape always: \<div className=\{CARD\_EDGE\}\>\<label className=\{CARD\_ROW\}\>\{row\}\</label\>\{below ? \<div className="-mt-1 flex …"\>…\</div\> : null\}\</div\>
- **In the new store:** The cards keep their place while a choice is made, so the arrow keys go on from the same card.
- **How it was seen:** With the security check on: ArrowDown chose cash and the focus went to the page's body within 9 ms; ArrowUp then left cash chosen; Tab came back to the radio. With no security check the focus stays. I tried the fix in the built page: ArrowDown and ArrowUp both kept the focus and changed the choice.
- **Pages:** Checkout. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/ui/choice.tsx:97`, `apps/storefront/src/components/commerce/checkout-sections.tsx:207`

## 44. A bag that can't be returned still promises a free return pickup

- **Priority:** Fix next. **Kind:** interface, writing.
- **Rules:** [BAG-11](../10-bag-and-checkout.md)
- **Why it matters:** One page says both no and yes about returning a ₹6,800 piece. The shopper believes the one they like, and is refused later. The same rule must read the same everywhere on a page.
- **In the old store:** On the line: "You can't return this piece (made to order)." Under the sums, with a green tick: "Free pickup if you return within 7 days"
- **Change:** Leave the promise out when no piece in the bag can be returned, as cash on delivery's promise is left out already: pass bagPromises the lines, and add PICKUP\_PROMISE only if some line's facts.returnable is true.
- **In the new store:** The bag promises a free return pickup only when at least one piece in it can be returned.
- **Drawings:** `BagNotReturnable`
- **How it was seen:** Opened the bag story with one made-to-order bedspread at 390 px: both sentences show, 664 px apart. bagPromises takes the delivery and whether cash is offered, and never looks at the pieces' own return rule.
- **Pages:** Bag. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/bag.ts:661`, `apps/storefront/src/app/bag/page.tsx:497`, `apps/storefront/src/lib/bag.ts:647`, `DESIGN.md:727`

## 45. When the checkout breaks, a cash shopper isn't told what to do, and the way on is one small link

- **Priority:** Fix next. **Kind:** interface, writing.
- **Rules:** [CHK-17](../10-bag-and-checkout.md)
- **Why it matters:** Someone who pressed Place order fears ordering twice and gets no advice. The store's other error page has a large button, a note for people who were paying and a way to Help; this one, where it matters most, has a line of text.
- **In the old store:** "We got no answer, so we can't say whether your order is placed. If you paid online, …" and \<a href="/checkout"\>Open the checkout again\</a\>
- **Change:** Add "If you chose cash, open it again too: an order that went through shows on your bag's page." and draw the link as the page's one button: \<a href="/checkout" className=\{buttonVariants(\{ size: "lg" \})\}\>Open the checkout again\</a\>
- **Drawings:** `CheckoutStoppedPhone`
- **How it was seen:** Story app/checkout/error--checkout-stopped at 390 and 1440 px: the page's only control is a link 168 by 19 px, against the store's own 44 px. An empty bag does show "Your last order, …, is placed." (bag story empty-after-an-order), so the advice would be true.
- **Pages:** Checkout's error page, Checkout error page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/checkout/error.tsx:12`, `apps/storefront/src/app/checkout/error.tsx:18`

## 46. After Add to bag, "Cash on delivery isn't offered for this bag" gives no reason

- **Priority:** Fix next. **Kind:** interface, writing.
- **Rules:** [BAG-8](../10-bag-and-checkout.md)
- **Why it matters:** Someone who only pays cash can't tell whether taking a piece out would help, so they may leave with a bag that one change would fix. An unavailable option says why and what unlocks it.
- **In the old store:** Cash on delivery isn't offered for this bag.
- **Change:** Join the title with the words the bag page's card already has: "Cash on delivery isn't offered for this bag: it's for orders up to ₹5,000." or "… Bird & Vine Medallion Bedspread is made to order."
- **In the new store:** The panel says why: "Cash on delivery isn't offered for this bag: it's for orders up to ₹5,000."
- **Drawings:** `BagAddedNoCash`
- **How it was seen:** Opened the drawer's 'Cash not offered' story: the sentence stands alone over Checkout. The bag page works out the reason from the same rule (cashRefusal in lib/bag.ts) and shows it.
- **Pages:** Bag drawer. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/cash.ts:27`, `apps/storefront/src/lib/bag.ts:283`

## 47. Old messages stay under the button after the shopper has moved on

- **Priority:** Fix next. **Kind:** interface, writing.
- **Rules:** [FRM-70](../01-store-frame.md)
- **Why it matters:** The page tells the shopper to press a button that is no longer there, or that an address is refused after they have put it right.
- **In the old store:** const failure = refused && !refused.errors && !noWayToPay ? refused : null (a field's own error goes once the field is edited; these words don't)
- **Change:** Let a refusal about the address go when another address or PIN code is chosen, by the list the form already has (SECTIONS.address.refusals), and set the step back to "ready" in onChoose when it is "closed", "blocked" or "unopened".
- **In the new store:** A message goes away as soon as the shopper changes the thing it was about.
- **How it was seen:** Story checkout-form--window-closed at 390 px: after choosing cash the button says "Place order" and the words under it still say "press Pay to open it again". In another-payment-open the red refusal stayed after a new address and a new way to pay; that one is still true, but by the same line a refused PIN code's stays too.
- **Pages:** Checkout. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/checkout-form.tsx:368`, `apps/storefront/src/components/commerce/checkout-form.tsx:462`, `apps/storefront/src/components/commerce/checkout-form.tsx:137`, `apps/storefront/src/components/commerce/checkout-form.tsx:463`

## 48. Pressing Pay or Place order throws the keyboard's focus away

- **Priority:** Fix next. **Kind:** accessibility.
- **Rules:** [FRM-36](../01-store-frame.md)
- **Why it matters:** ADR 0204 decided that the focus stays on the button, since the next press is most often the same one. It doesn't: when an order is refused, someone on the keyboard has to find Pay again, and the next Tab leaves the page. WCAG 2.4.3 Focus order.
- **In the old store:** disabled=\{pending \|\| disabled\}: the pressed button is switched off while it holds the focus
- **Change:** disabled=\{disabled\}, and after \{...button\}: aria-disabled=\{pending \|\| button\["aria-disabled"\] \|\| undefined\} and onClick=\{(event) =\> \{ if (pending) event.preventDefault() \}\}. The button's aria-disabled look exists already. The checkout's submit() returns while paying too.
- **In the new store:** The button keeps the focus while it works. It is held, not switched off.
- **How it was seen:** With an answer that takes 1.2 s: Enter on Pay moved the focus to the body in 55 ms, and it was still there after the refusal. The same for Place order at 390 px. The stand-ins answer at once, which hides it. I tried the fix in the built page: the focus stayed on Place order through the refusal, and a second Enter while waiting sent nothing. The checkout was tested; the four other forms use the same button.
- **Pages:** Checkout, Forgot password, Reset password, Your details, An address's form, Add an address, Check out. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/submit-button.tsx:36`, `apps/storefront/src/components/commerce/checkout-form.tsx:612`, `apps/storefront/src/components/account/address-form.tsx:218`, `apps/storefront/src/components/account/account-details-page.tsx:193`, `apps/storefront/src/components/account/account-details-page.tsx:367`, `apps/storefront/src/components/auth/forgot-password-page.tsx:116`, `apps/storefront/src/components/auth/reset-password-page.tsx:215`, `DESIGN.md:670`

## 49. A press of Place order during the security check is held without a word

- **Priority:** Fix next. **Kind:** accessibility.
- **Rules:** [ACC-42](../08-accounts.md)
- **Why it matters:** The shopper presses and nothing changes, on screen or by ear. If Cloudflare wants its box ticked, someone who can't see it keeps waiting for a check that is waiting for them.
- **In the old store:** event.preventDefault() holds the press, and the row still reads "Running a quick security check", also when Cloudflare's box is waiting for the shopper
- **Change:** While a press is held, the row reads "Running a quick security check. We'll carry on as soon as it's done." Pass "before-interactive-callback" to render, and let the row then read "Tick the box above to carry on."
- **In the new store:** The held press says so: "Running a security check. We'll carry on as soon as it's done."
- **Drawings:** `CheckoutHeldPhone`
- **How it was seen:** With the check running I pressed Enter on Place order: in 2.5 s no words, no busy state and no announcement came; the order went when the token arrived. The part about Cloudflare's box is from the code alone: render gets no callback for it.
- **Pages:** Checkout, Register, Forgot password. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/turnstile-widget.tsx:174`, `apps/storefront/src/components/commerce/turnstile-widget.tsx:100`, `apps/storefront/src/components/commerce/turnstile-widget.tsx:148`

## 50. Cash on delivery changes to Pay online by itself when the address changes

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [CHK-13](../10-bag-and-checkout.md)
- **Why it matters:** The shopper chose cash. While a PIN code is checked, the button in the same place reads "Pay ₹849", and a press then starts an online payment. If the new address takes no cash, the choice stays changed and nothing says so.
- **In the old store:** !online \|\| (provider === "cod" && view.cod.offered) ? "cod" : "razorpay"
- **Change:** !online \|\| (provider === "cod" && (view.cod.offered \|\| view.answer === null)) ? "cod" : "razorpay", with the button turned off until the answer comes, as it already is while cash is the only way (noWayYet). When the answer takes cash away, say so in the Payment section's status region: "Cash on delivery isn't available at this PIN code, so Pay online is chosen."
- **In the new store:** Cash stays chosen while the new address is looked up, and Place order waits for the answer.
- **How it was seen:** Story checkout-form--saved-addresses: with cash chosen, picking the other address gave cod/"Place order", then razorpay/"Pay ₹849", then cod/"Place order", recorded at each change of the form. With an unserved address it stayed on Pay online, and no status region mentioned the way to pay.
- **Pages:** Checkout. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/use-pin-lookup.ts:56`

## 51. A shopper with one name can't fill in the checkout truthfully

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [ACC-24](../08-accounts.md), [CHK-5](../10-bag-and-checkout.md)
- **Why it matters:** Many people in India use one name. They are stopped at the last step and have to make one up, which then goes on the parcel and the invoice. A form should ask only for what it needs.
- **In the old store:** last\_name: text(ADDRESS\_FIELD\_ERRORS.last\_name, …), which refuses an empty one with "Enter your last name."
- **Change:** Make it optional as Your details already does: \{ name: "last\_name", label: "Last name", autoComplete: "family-name", optional: true \}, and a rule that takes an empty last name.
- **Drawings:** `CheckoutErrorsPhone`
- **How it was seen:** Read in the source, not pressed: the rule refuses an empty last name, while ADR 0136 made it optional on Your details, "since Google gives some accounts none". Check first that the courier's booking takes one name.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Checkout, Account addresses. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `packages/shared/src/address.ts:72`, `packages/shared/src/address.ts:20`, `apps/storefront/src/components/commerce/address-fields.tsx:33`

## 52. When Pay or Place order fails, the message doesn't say whether money moved or an order exists

- **Priority:** Fix next. **Kind:** writing.
- **Rules:** [CHK-32](../10-bag-and-checkout.md)
- **Why it matters:** At this moment the first question is 'Have I paid?'. Without an answer some shoppers leave, some fear paying twice, and some write to you. The store knows the answer in these cases, or knows that pressing again is safe, and a failure must say what didn't happen before what to do.
- **In the old store:** "We couldn't start the payment just now. Try again in a moment." / "Online payment isn't working right now. Please try again in a while." / "We can't check your last payment just now. Try again in a minute." / "We didn't hear back from the stall. Check your connection, then try again."
- **Change:** "We couldn't start the payment, so nothing was charged. Try again in a moment." / "Online payment isn't working right now, so nothing was charged. Try again in a while." / "We haven't placed this cash order yet, since we can't check your last payment just now. Try again in a minute." / at the checkout alone, one more line under the connection notice: "If your order went through, pressing again opens it. You won't order twice." / "This payment made no order. If any money left your account, it comes back within 5 to 7 working days."
- **Drawings:** `CheckoutPayFailedPhone`
- **How it was seen:** Read every refusal a press can meet. One of them already does it well: "We couldn't place your order, and you owe nothing." (lib/actions/checkout.ts:95). The connection notice has the same words on every form, though a second press at the checkout is safe: ADR 0203 opens the order that the first one made. ActionFailure already takes a line under its own words (its unused children), and its comment calls it "Place order's pointer to Your orders".This one was read in the code. Nobody has seen it on a page.
- **Pages:** Checkout, Payment being confirmed. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/lib/actions/checkout.ts:99`, `packages/shared/src/errors.ts:173`, `packages/shared/src/errors.ts:179`, `apps/storefront/src/lib/action-state.ts:60`, `apps/storefront/src/lib/confirming.ts:237`

## 53. Refusals don't name the piece, and don't link to the place they send you

- **Priority:** Fix next. **Kind:** writing.
- **Rules:** [CHK-32](../10-bag-and-checkout.md)
- **Why it matters:** The checkout has no menu or footer, only Help and Back to bag in its header, so the shopper has to work out how to reach "your addresses" or "message us" while they are paying. With three pieces in the bag, "one piece" could be any of them. Link straight to the place a message names.
- **In the old store:** "Your bag has changed. Go back to your bag and check it." / "Edit it in your addresses, or add a new address." / "Message us, and we'll help." / "One piece in your bag can't be paid for on delivery" / "Someone is paying for the last one right now." / "sign in with that one to see it."
- **Change:** Give ActionFailure's unused children the link for each code: Go to your bag (/bag), Your addresses (/account/addresses), WhatsApp us, Sign in with another account. Name the piece as the bag page does: "Bird & Vine Medallion Bedspread is made to order and can't be paid for on delivery, so this order needs paying online." and "Someone is paying for a piece in your bag right now. Your bag shows which one. If their payment doesn't go through, it's back within 10 minutes."
- **In the new store:** A refusal names the piece and ends in a link to the place it sends the shopper: the bag, the addresses, or WhatsApp.
- **Drawings:** `CheckoutRefusedPiecePhone`
- **How it was seen:** Rendered 'Nothing to pay': the sentence ends in "Message us, and we'll help." as plain text, and Edit bag is the page's one visible link. Rendered both not-in-this-account pages: they ask for another sign-in, and the only button is "Keep browsing the stall" or none. The checkout names "One piece" even when two can't be paid in cash, while cashRefusal in lib/bag.ts already lists them by name.
- **Pages:** Checkout, Order confirmation, Payment being confirmed. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/lib/actions/checkout.ts:74`, `apps/storefront/src/lib/actions/checkout.ts:87`, `packages/shared/src/errors.ts:87`, `packages/shared/src/errors.ts:148`, `packages/shared/src/errors.ts:154`, `packages/shared/src/errors.ts:240`, `apps/storefront/src/components/order/confirmation-page.tsx:40`, `apps/storefront/src/lib/confirming.ts:167`

## 54. When the security check fails, "Please try again" can't work

- **Priority:** Fix next. **Kind:** writing.
- **Rules:** [ACC-42](../08-accounts.md)
- **Why it matters:** The shopper presses the same button again and again and gets the same answer. The words also sound like an accusation. The next step an error names has to be one that works.
- **In the old store:** We couldn't check that you're a person. Please try again.
- **Change:** The security check didn't finish. Reload the page and try again.
- **In the new store:** It says what works: "The security check didn't finish. Reload the page and try again."
- **Drawings:** `CheckoutCheckFailedPhone`
- **How it was seen:** Once the check can't load, a press goes on without a token and the backend refuses it with this sentence; nothing loads the check again until the page is reloaded, or the shopper leaves cash on delivery and chooses it again. A second press with the same token gets Cloudflare's first answer played back (idempotencyKeyOf in apps/backend/src/lib/turnstile.ts). The row beside it already gives the right advice, "The security check couldn't load. Reload the page to try again.", so the two disagree.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Checkout, Your details, Change password, Register, Forgot password. **Widths:** 390 px.
- **Old files:** `packages/shared/src/errors.ts:69`, `apps/storefront/src/components/commerce/turnstile-widget.tsx:170`

## 55. On a tablet, or a phone held sideways, Checkout sits under the whole bag

- **Priority:** Fix next. **Kind:** layout.
- **Rules:** [FRM-18](../01-store-frame.md), [BAG-15](../10-bag-and-checkout.md)
- **Why it matters:** Each piece pushes the one main action about 225 px further down. ADR 0081 turned that down for phones: "a long bag pushes Checkout off the first screen". Rule: hold a structure until it stops fitting, and leave no width without one.
- **In the old store:** The pinned bar ends at 768 px (`md:hidden`) and the summary comes beside the lines at 1,024 px, so between them Checkout is neither pinned nor beside
- **Change:** Keep the bag's bar until the summary stands beside the lines: `lg:hidden` for `kind="total"`, the summary's Checkout `max-lg:hidden`, and the body's position and `--buy-bar-height` for that bar in theme.css under 64rem. DESIGN.md's "below 768px" changes for the bag alone.
- **In the new store:** On a tablet or a sideways phone the bar with the total and Checkout stays at the foot of the bag.
- **Drawings:** `BagTablet`
- **How it was seen:** Bag story with two lines, then four. At 768 by 1024, Checkout is at 844 px, then 1,292 px: off the screen from the third or fourth line. On a phone held sideways, 844 by 390, it is at 845 px, then 1,293: the third and fourth screen. With the bar shown in the page at both sizes, Checkout stands in view at the foot (108 px tall).
- **Pages:** Bag. **Widths:** 768, 844, 1023 px.
- **Old files:** `apps/storefront/src/components/commerce/buy-bar.tsx:13`, `apps/storefront/src/app/bag/page.tsx:491`, `apps/storefront/src/app/bag/page.tsx:502`, `apps/storefront/src/app/theme.css:352`

## 56. On a phone held sideways, "Added to your bag" opens with no Checkout in sight

- **Priority:** Fix next. **Kind:** layout.
- **Rules:** [BAG-16](../10-bag-and-checkout.md)
- **Why it matters:** The drawer exists to offer the next step, and the step isn't there. At 390 px tall the view ends cleanly after a full line, so nothing says that there is more. Rule: never park the main action where a short screen cuts it off; give hidden content a cue.
- **In the old store:** The whole drawer scrolls (`gap-6 overflow-y-auto … p-8`), with Checkout, View bag and Keep browsing under everything else
- **Change:** Use the store's own pattern for the filter sheet: a scrolling body, and a foot pinned under a 1 px jute rule. In the foot, Checkout with View bag beside it (`flex flex-wrap gap-3`, `grow-3` and `grow-2`); Keep browsing goes at the end of the body. DESIGN.md makes an exception for this drawer, so its line changes too.
- **In the new store:** The panel scrolls, and its foot with Checkout stays in sight.
- **Drawings:** `BagAddedSideways`
- **How it was seen:** Drawer story: it needs 660 px. Checkout starts at 405 px, so none of it shows on screens 390, 375, 360 or 340 px tall, and 25 px show at 430. On a real phone the browser's own bar takes more height still, and may cut a line in half, which gives a hint. Tried in the page at 844 by 390: both buttons stand in view at 325 to 377 px, over a body of 311 px that scrolls.
- **Pages:** Bag drawer. **Widths:** 800, 812, 844 px.
- **Old files:** `apps/storefront/src/components/commerce/bag-drawer.tsx:90`, `apps/storefront/src/components/commerce/bag-drawer.tsx:160`

## 223. On a slow phone the first Add to bag goes quiet, then the panel appears all at once

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [BAG-17](../10-bag-and-checkout.md)
- **Why it matters:** The panel is the only thing that says the piece went in, so a quiet second invites a second press. lib/on-demand.ts already knows the trap and avoids it for the menu and the dialogs; this one place loads its panel another way.
- **In the old store:** The panel's code is fetched as the button is pressed. If the store answers first, the button goes back to "Add to bag" with nothing on screen, and when the code comes the panel is drawn already open, so it doesn't slide.
- **Change:** In BagDrawer: const \[drawn, setDrawn\] = useState(false), useEffect(() =\> setDrawn(true), \[\]), and open=\{open && drawn\}, so it is drawn closed first, as the menu's is. In AddToBag keep "Adding" while an add has its answer and the panel's code is still on its way, unless that fetch failed.
- **In the new store:** The button says "Adding" from the first press. The panel is drawn closed, then slides in.
- **Drawings:** `Buttons`
- **How it was seen:** Story with the store's answer at 0.4 s and the panel's code held 1.2 s. First add: the panel was fully open in one frame at 1.3 s, at both widths, and at 0.7 s the phone's button said "Add to bag" again with nothing shown. Second add: 14 or 15 frames of slide, as designed. When the code came first, the first add slid too. On the live store, pointing at the button (not pressing) fetched 43 KB: 0.1 s here, 0.45 s on a slow 4G line and 0.84 s on a 3G-like one, so the answer can win. With the After's first half in the built page, the late panel slid in over 14 frames. The "Adding" half was not run.
- **Pages:** A piece's page, after Add to bag, A piece's page. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/add-to-bag.tsx:100`, `apps/storefront/src/components/commerce/bag-drawer.tsx:81`, `apps/storefront/src/lib/on-demand.ts:10`, `apps/storefront/src/components/commerce/add-to-bag.tsx:256`, `apps/storefront/src/components/commerce/add-to-bag.tsx:253`

## 224. Choosing Cash on delivery makes the card jump up from under the finger

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [CHK-35](../10-bag-and-checkout.md)
- **Why it matters:** The shopper taps one thing and it leaves the place they tapped, so for a moment they look for what they chose. DESIGN.md says a chosen card is drawn "so nothing moves", and the skill's rule is that a press answers where it was made.
- **In the old store:** The four tags in Pay online's card are `hidden` until it is chosen: `mt-3 hidden flex-wrap gap-2 group-has-[[data-online]:checked]/checkout:flex`. Choosing cash takes them away, so everything under them moves up.
- **Change:** Show them always: `mt-3 flex flex-wrap gap-2`. Then only what stands under the finger grows, which is cash's own security check. ADR 0212 turned this down because the design has the tags on the chosen card, so it needs a line there and in DESIGN.md.
- **In the new store:** UPI, Cards, Netbanking and Wallets always stand under Pay online, so choosing cash moves nothing above the finger.
- **How it was seen:** Checkout form story with two saved addresses, the security check held running. One press on Cash on delivery: the card moved up 76 px at 320 px and at 390 px (at 390 px the page also ran out of room below, so 42 px of it showed), and 40 px at 1,440 px. At every width the pointer then stood on the security check, not on the words pressed. With the tags always shown, tried in the page, the card's title stayed at the same pixel at 390 and 1,440 px.
- **Pages:** Checkout. **Widths:** 320, 390, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/checkout-sections.tsx:184`, `apps/storefront/src/components/commerce/checkout-sections.tsx:207`, `DESIGN.md:745`

## 225. Close the payment window and Pay drops down the screen, then jumps back up

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [CHK-35](../10-bag-and-checkout.md)
- **Why it matters:** The shopper has just come back from paying or from giving up, and the one button they need moves twice in a second, once away from them. The words also say what the wait is about, which a grey button alone doesn't. DESIGN.md says the page "moves no further than it has to" here.
- **In the old store:** `checking: null`: while the store looks for a payment, the box under the button goes away; when the answer comes, a box appears there again.
- **Change:** Keep words there, as long as the ones before and after them: checking: "We're checking whether you paid in that window. It takes a few seconds."
- **In the new store:** While the store checks whether you paid, words keep their place beside Pay, so the button never moves.
- **How it was seen:** The checkout page's story with the hold bar, the store's answer given 0.8 s. The checkout has no footer, so when the box goes the page gets shorter and everything slides. Pay's place on the screen at 390 px: 662, then 744, then 662. At 1,440 px: 718, 800, 718. At 320 px: 458, 540, 433. It is the same with scroll anchoring turned off, as in Safari. With the words above, tried in the built page, it stayed at 662 px and at 718 px throughout.
- **Pages:** Checkout. **Widths:** 320, 390, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/checkout-form.tsx:135`, `apps/storefront/src/components/commerce/checkout-form.tsx:470`, `apps/storefront/src/components/commerce/checkout-form.tsx:828`

## 226. Press Checkout in the "Added to your bag" panel, and the panel slides away as if it had been cancelled

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [BAG-17](../10-bag-and-checkout.md)
- **Why it matters:** It is the store's most important press, and for a moment the screen says the opposite of what is happening. A link to any other page shows the page loader (ADR 0159); this one shows nothing. On a slow line a shopper may press again, or add the piece a second time.
- **In the old store:** onClick=\{closeOnLink(onOpenChange)\} closes the panel on any link. Checkout is a full page load (ADR 0151), so the panel leaves in 0.2 s and the piece's page stands there, with Add to bag, until the checkout arrives. On the bag page the same press changes nothing at all.
- **Change:** Leave the panel open for Checkout and let only View bag close it. In CheckoutLink, a small client part: on a plain press, aria-busy and the Spinner in place of the 20 px arrow, so the button keeps its width; take both away on `pageshow`, for a shopper who comes Back.
- **In the new store:** The panel stays, Checkout shows its spinner, and the checkout page takes over from it.
- **Drawings:** `Overlays`
- **How it was seen:** Story of Add to bag, the checkout's address given 2 s. At both widths the panel was gone 0.2 s after the press, and for the other 1.8 s the page showed Add to bag. The bag page's yellow Checkout did not change in 2 s. How long it lasts in the shop: the live address answered this Mac in 0.1 s, and ADR 0151 measured 0.35 s on a slowed phone, so most shoppers see a flash and those on a weak line see more. The After was tried by hand in the page: the panel stayed and the button's width stayed 188.2 px. Coming Back was not tried.
- **Pages:** A piece's page, after Add to bag, Bag. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/bag-drawer.tsx:87`, `apps/storefront/src/components/commerce/checkout-link.tsx:36`, `apps/storefront/src/lib/close-on-link.ts:10`

## 139. The State box at checkout keeps the browser's own small arrow, jammed against its edge

- **Priority:** Polish. **Kind:** interface, ui.
- **Rules:** [CHK-11](../10-bag-and-checkout.md)
- **Why it matters:** The one drop-down in the checkout looks unfinished, and unlike the Policies box, which is drawn as the same field. DESIGN.md: "a select in the field's look with a 20px chevron 16px from its right".
- **In the old store:** `<select className={`$\{fittedSelectStyles\} mt-2 pl-3`}>` with the browser's default arrow.
- **Change:** Wrap it in `<span className="relative mt-2 block">`, give the select `appearance-none pr-12` with its usual `px-4` in place of `pl-3`, and after it draw `<ChevronDownIcon size={20} className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2" aria-hidden="true" focusable="false" />`. Cap the 48 px with `min()` for enlarged text, as DESIGN.md asks.
- **Drawings:** `CheckoutErrorsPhone`
- **How it was seen:** Address fields at 390 px: `appearance: auto`, and the arrow ends about 2 px from the field's edge, where the Policies box keeps 16 px. The state's words also sit about 1 px higher than the city's beside them. Tested the After in the page: the chevron stands 16 px in and both lines of words are level (lower picture).
- **Pages:** Checkout, An address's form, Account addresses. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/address-fields.tsx:238`, `apps/storefront/src/components/ui/input-styles.ts:27`, `apps/storefront/src/components/commerce/address-fields.tsx:253`, `DESIGN.md:743`

## 140. The delivery fee is green on one page and black on the next

- **Priority:** Polish. **Kind:** colors.
- **Rules:** [FRM-61](../01-store-frame.md)
- **Why it matters:** Green says something is fine, and a ₹99 charge isn't good news. The same amount should look the same on every page.
- **In the old store:** At checkout "₹99" and "No extra fee" are `text-neem`. On the policy page "₹99" and "No extra fee" are kajal and only "Free" is neem. In the bag and on an order "Free" is kajal.
- **Change:** Delete `text-neem` from the three places, so every fee is kajal as the bag's and an order's already are. DESIGN.md names the green in Panels, Payment option card and Policy prose, so change those lines too.
- **Drawings:** `CheckoutCashPhone`, `CheckoutErrorsPhone`, `CheckoutLaptop`, `CheckoutLostPhone`, `CheckoutPayFailedPhone`, `CheckoutPhone`, `CheckoutPlacingPhone`, `DeliveryLaptop`, `DeliveryPhone`
- **How it was seen:** Seen in the checkout, bag and order stories at 1440 px and on the live Delivery and returns page. The checkout's ₹99 is neem on neem-soft at 6.31:1, so it reads well; the fault is the meaning.
- **Pages:** Checkout, Delivery and returns, Your bag, An order's page. **Widths:** 390, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/checkout-sections.tsx:81`, `apps/storefront/src/components/commerce/checkout-sections.tsx:217`, `apps/storefront/src/components/information/policy-blocks.tsx:41`

## 141. The list of things to fix disappears at the first key pressed

- **Priority:** Polish. **Kind:** accessibility.
- **Rules:** [FRM-70](../01-store-frame.md)
- **Why it matters:** Someone using the list to go from fault to fault loses it after the first, with two still to fix, and the page jumps under them as they type. ADR 0095 chose this from the old store, so it is the owner's call. It breaks no WCAG rule, since each field keeps its own error.
- **In the old store:** edited.size === 0 in listed: one digit in one field removes the whole list
- **Change:** Keep the list whole until the next press: drop edited.size === 0 and give ErrorSummary every problem of the refusal. The field's own sentence still goes as it is changed.
- **In the new store:** The list stays whole until the next press. Each field's own message goes as soon as the field is changed.
- **How it was seen:** 390 px, three errors: after typing one digit the field moved from 456 to 219 px down the screen and the list was gone, with 2 fields still marked. With the whole list kept, tried in the built page, the field stayed at 456 px.
- **Pages:** Checkout, An address's form. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/components/commerce/checkout-form.tsx:366`, `apps/storefront/src/components/account/address-form.tsx:141`

## 142. At 18 seconds left, a screen reader can still read "2 minutes left to pay"

- **Priority:** Polish. **Kind:** accessibility.
- **Rules:** [CHK-34](../10-bag-and-checkout.md)
- **Why it matters:** The clock on screen is hidden from screen readers, so these words are their clock, and they go out of date a second after they are said. The sentence with the time of day beside them stays right, which is why this is low.
- **In the old store:** "2 minutes left to pay." and "20 seconds left to pay.", each kept beside Pay until the hold ends
- **Change:** "Less than 2 minutes left to pay." and "Less than 20 seconds left to pay.", which stay true until the end
- **In the new store:** It says "Less than 2 minutes left to pay" and "Less than 20 seconds left", which stay true.
- **How it was seen:** Hold at 0:18: the page held 'We're holding your pieces until 2:32 pm.', '2 minutes left to pay.' and '20 seconds left to pay.' together. A hold that opened with 26 seconds left also started with '2 minutes left to pay.' The new words were not tried.
- **Pages:** Checkout. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/payment-hold.ts:30`, `apps/storefront/src/lib/payment-hold.ts:31`, `apps/storefront/src/components/commerce/hold-countdown.tsx:117`

## 143. Update my bag makes a screen reader read the whole warning again

- **Priority:** Polish. **Kind:** accessibility.
- **Rules:** [CHK-27](../10-bag-and-checkout.md)
- **Why it matters:** Each change of the button's words changes the region, so the warning can be read out twice more, over the answer the shopper is waiting for.
- **In the old store:** \<Notice kind="warning"\> is a live region with the Update my bag button inside it
- **Change:** \<Notice kind="warning" role=\{undefined\}\>, as the checkout's warnings do. The page's own status region already says the answer.
- **In the new store:** Only the answer is read out, once.
- **How it was seen:** One press, answered after 1 s: the notice's region changed at 38 ms ('… Updating') and at 1,042 ms ('… Update my bag'), the same moment the answer came in the page's status region. The fix was not tried.
- **Pages:** Bag. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/bag/page.tsx:318`

## 144. The same thing is said two ways across the bag, orders and account

- **Priority:** Polish. **Kind:** writing.
- **Rules:** [FRM-42](../01-store-frame.md), [WRT-15](../07-written-pages.md)
- **Why it matters:** Each pair makes a careful reader stop and ask whether two things are meant, and "cancelled" can worry someone who cancelled nothing. One thing has one name.
- **In the old store:** "Refresh it to carry on" beside "Reload this page"; "Ordering is paused for now" beside "Checkout is paused for now"; "You have nothing to pay." beside "Nothing to pay."; "Please try again in a moment" on Your details beside "Try again in a moment" on Addresses; "Update your bag" over a button "Update my bag"; "Total, cancelled" on an order that reads "Coming back to us"; "for the GST period" beside the privacy page's "eight years".
- **Change:** Keep one of each: Reload; Checkout is paused for now; You have nothing to pay; Try again (no Please); Update your bag; "Order total" while a parcel comes back; "for eight years, for our tax records".
- **Drawings:** `BagChangedPhone`, `DetailsLaptop`, `DetailsPhone`, `DetailsWrongNumberPhone`, `ErrorLaptop`, `ErrorPhone`, `RegisterCodeUnsentPhone`, `RegisterFailedPhone`
- **How it was seen:** Searched the storefront and the shared package: 12 messages say "Please try again" and 24 say "try again" without it. Rendered the 'Coming back' order: the heading says "Coming back to us" and the sums say "Total, cancelled". ADR 0206 chose that label and DESIGN.md writes "Update my bag", so those two are raised against the documents.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Bag, Checkout, An order's page, Your details, Addresses. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/lib/action-state.ts:54`, `apps/storefront/src/lib/confirming.ts:191`, `packages/shared/src/errors.ts:134`, `packages/shared/src/pause.ts:21`, `apps/storefront/src/lib/order.ts:312`, `apps/storefront/src/lib/order.ts:313`, `apps/storefront/src/lib/order.ts:359`, `apps/storefront/src/lib/details-form.ts:32`, `apps/storefront/src/lib/bag.ts:547`, `apps/storefront/src/components/account/account-details-page.tsx:110`

## 145. Where the two buttons stack, View bag comes above Checkout

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [BAG-16](../10-bag-and-checkout.md)
- **Why it matters:** The main action comes second and lower, and at 150% text the foot of the screen cuts through it. Rule: order by importance, in the page's own order.
- **In the old store:** The sheet's row holds View bag, then Checkout; on a narrow phone or with larger text each takes a row, in that order
- **Change:** Put `CheckoutLink` first and View bag after it in the same row, as the drawer from 768 px and the "time is up" dialog do. On an ordinary phone Checkout is then at the left.
- **Drawings:** `BagAddedPhone`
- **How it was seen:** Drawer story: the two stack at 340 and 320 px, and at 390 px from 130% text. At 390 by 844 and 150% text, View bag is at 696 px and Checkout at 792 to 870, past the screen's foot. With the order changed at 320 by 568, Checkout is at 397 px and View bag at 461.
- **Pages:** Bag drawer on a phone. **Widths:** 320, 340, 390 px.
- **Old files:** `apps/storefront/src/components/commerce/bag-drawer.tsx:211`, `apps/storefront/src/components/commerce/bag-drawer.tsx:218`

## 146. With large text, the checkout's order panel breaks its heading and drops the delivery fee to the left

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-38](../01-store-frame.md), [FRM-72](../01-store-frame.md)
- **Why it matters:** Two amounts line up at the right and the third doesn't, so the sum is harder to read down. Rule: keep things on shared edges; DESIGN.md: an amount goes under its label, still at the right.
- **In the old store:** SUM = "flex flex-wrap items-baseline justify-between gap-x-4 py-3" with no `ml-auto` on its amounts; the heading's row is `flex items-baseline justify-between gap-4`
- **Change:** Draw the sums with the shared `OrderSummary`, whose amounts have `ml-auto`, or add `ml-auto` to each `dd`. Give the heading's row `flex-wrap`, and Edit bag `ml-auto`.
- **In the new store:** With large text the order panel’s heading stays whole, and every amount stays at the right edge.
- **Drawings:** `CheckoutLargeText`
- **How it was seen:** Checkout story at 390 px and 200% text: ₹750 and ₹849 end at 310 px, and ₹99 starts at 80 px, on the left. "Your order" and "Edit bag" break into two lines each. With the After tried in the page, all three amounts end at 310 px and the heading and the link take one line each.
- **Pages:** Checkout. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/app/checkout/page.tsx:42`, `apps/storefront/src/app/checkout/page.tsx:109`, `apps/storefront/src/app/checkout/page.tsx:131`

## 147. With large text, "Your 10 minutes are up" gives half the phone to its margins, and its buttons are far below

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-72](../01-store-frame.md)
- **Why it matters:** A shopper whose payment ran out has to scroll through a narrow strip of words to find "Try paying again", while the focus is on that button out of sight. Rule: padding gives way before the words do.
- **In the old store:** className="… overflow-y-auto overscroll-contain p-8"
- **Change:** `py-8 md:px-8 ${phoneInset8}` in place of `p-8`, the helper in lib/layout.ts that the bag's button uses.
- **In the new store:** With large text the dialog keeps narrow margins, and its buttons stay near its words.
- **Drawings:** `TimeUpLargeText`
- **How it was seen:** Dialog story with a long email, at 390 by 844 and 200% text: the words have 196 px of the 390, the content is 2,305 px tall in a 778 px box, and Try paying again starts at 1,574 px. With the After tried in the page: 255 px for the words, 1,945 px tall, the button at 1,374. At normal text it fits whole at 390 by 664, and at 320 by 568 and 844 by 390 it scrolls with that button in view.
- **Pages:** Checkout, when the time to pay runs out. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/components/commerce/hold-ended-dialog.tsx:55`

## 148. In the bag, the price drops to the last line of a long name

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-61](../01-store-frame.md)
- **Why it matters:** Prices stand level with the first line of a short name and the second or fourth of a long one, so they are harder to find down the list. Rule: align to shared edges; DESIGN.md: the amount at the right on the name's baseline.
- **In the old store:** NAME = "-my-1 inline-block py-1 text-kajal no-underline hover:underline"
- **Change:** NAME = "py-1 text-kajal no-underline hover:underline": an ordinary inline link keeps the taller target and lines the price up with the name's first line.
- **Drawings:** `BagChangedPhone`, `BagLaptop`, `BagPhone`
- **How it was seen:** Bag story at 390 px: "Green & White Spectacle Case" takes lines at 290 and 315 px, and ₹4,000 stands at 312, beside the second. A four-line name puts its price beside the fourth. With the After tried in the page the price moves to 287, beside the first line, and nothing else changes.
- **Pages:** Bag. **Widths:** 320, 390, 1366 px.
- **Old files:** `apps/storefront/src/app/bag/page.tsx:111`

## 149. "The invoice goes to this address too" reads as help for the Landmark field

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [WRT-9](../07-written-pages.md)
- **Why it matters:** A shopper may take the line to be about landmarks, and miss what it says about the invoice. Rule: a note stands with the group it describes.
- **In the old store:** \<p className="text-small text-dust"\>The invoice goes to this address too.\</p\> after the last field
- **Change:** Move the paragraph to stand under the "Delivery address" heading, 4 px below it, so it speaks for the whole section.
- **Drawings:** `CheckoutCashPhone`, `CheckoutErrorsPhone`, `CheckoutLaptop`, `CheckoutNoDeliveryPhone`, `CheckoutPhone`, `CheckoutRefusedPhone`
- **How it was seen:** New-address form at 390 px: the line is 16 px under Landmark's box, nearer than the next field would be (20 px), and in the same size and colour as the help under PIN code (8 px under its field). Tried in the page under the heading: 4 px below it, and Save to my addresses stays 16 px under Landmark.
- **Pages:** Checkout. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/checkout-form.tsx:716`

## 150. On a zoomed-in screen, the bag's bar covers two fifths of the page

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-18](../01-store-frame.md)
- **Why it matters:** Someone who zooms to 400% on a laptop sees a strip of each piece at a time. Rule: pinned chrome gives way when it would crowd out the content.
- **In the old store:** FRAME = "pointer-events-auto sticky bottom-0 …": pinned on every screen, however short
- **Change:** Pin it only on a screen with room: `[@media(min-height:20em)]:sticky [@media(min-height:20em)]:bottom-0` in place of `sticky bottom-0`. The header's row and the hold bar already stop being pinned on short screens. `--buy-bar-height` in theme.css needs the same condition.
- **In the new store:** On a screen zoomed until it is short, the bar stops standing over the page and scrolls with it.
- **How it was seen:** Bag story at 320 by 256, which is what 400% zoom gives on a 1280 by 1024 screen: the bar takes 108 of 256 px (42%), so a piece never shows whole. Unpinned in the page, the bar takes its own place at the end (1,344 to 1,452 px) and covers nothing.
- **Pages:** Bag. **Widths:** 320 px.
- **Old files:** `apps/storefront/src/components/commerce/buy-bar.tsx:19`

## 151. Some ticks and icons stay small when a shopper makes the text larger

- **Priority:** Polish. **Kind:** ui.
- **Rules:** [FRM-72](../01-store-frame.md)
- **Why it matters:** At double the text size the green discs double and their ticks don't, so "done" becomes a dot with a speck in it, for the very shoppers who asked for larger. An icon should be sized with the words beside it, as the rest of the store's are.
- **In the old store:** `<CheckIcon size={16} aria-hidden="true" …/>` with no size class, inside a disc or a line that is sized in rem.
- **Change:** Add the class the other icons carry: `className="size-4"` on the 16 px ones, and in StageIcon `className={size === 24 ? "size-6" : "size-5"}`.
- **In the new store:** Ticks and icons grow with the words beside them.
- **Drawings:** `BagLargeText`
- **How it was seen:** Every icon measured at 100 % and 200 % text in 11 pages and states: 8 of them have an icon that keeps its 16, 20 or 24 px while its words double; on the piece's page, the header and the crafts page every icon grows. In the order's steps a 16 px tick sits in a 56 px disc. Tested the After (right picture). The chevron on Your orders' cards is fixed on purpose, by DESIGN.md.
- **Pages:** The bag, The bag drawer, Checkout on a phone, The confirmation, One order, Your orders. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/app/bag/page.tsx:220`, `apps/storefront/src/components/commerce/bag-drawer.tsx:243`, `apps/storefront/src/components/commerce/folding-section.tsx:75`, `apps/storefront/src/components/order/order-timeline.tsx:32`, `apps/storefront/src/components/order/order-timeline.tsx:63`, `apps/storefront/src/components/order/order-detail.tsx:196`, `apps/storefront/src/components/order/stage-icon.tsx:24`

## 152. "+91" stands a hair off the edge of the mobile number's box

- **Priority:** Polish. **Kind:** ui.
- **Rules:** [FRM-71](../01-store-frame.md)
- **Why it matters:** A cream line shows along the top and left of the cell and not along its foot, so the box looks a little broken on an ordinary monitor. A cell inside a field should meet its edge on every side.
- **In the old store:** `absolute inset-y-[1.5px] left-[1.5px] … rounded-l-sm border-r border-sutli bg-khadi`: the cell is placed at 1.5 px, but a browser rounds the field's 1.5 px edge down to 1.
- **Change:** `absolute inset-y-0 left-0 flex items-center rounded-l-sm border border-transparent border-r-sutli bg-khadi bg-clip-padding px-4 …` (and `peer-aria-invalid:border-r-rani`), so the browser rounds the cell's edge and the field's the same way.
- **Drawings:** `AddAddressLaptop`, `AddAddressNoDeliveryPhone`, `AddAddressPhone`, `CheckoutCashPhone`, `CheckoutErrorsPhone`, `CheckoutLaptop`, `CheckoutNoDeliveryPhone`, `CheckoutPhone`, `CheckoutRefusedPhone`, `DetailsLaptop`, `DetailsPhone`, `DetailsWrongNumberPhone`
- **How it was seen:** Mobile number at standard density: the field's edge is 1 px and the cell starts 2 px in at the top and left, but meets the edge at the foot (enlarged picture, before and after). Tested the After: the cell meets the edge on three sides. On a screen of exactly twice the density the two already meet.
- **Pages:** Checkout, Your details, An address's form. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/ui/form-fields.tsx:100`

## 242. Press Undo and the message box changes shape, then blinks out

- **Priority:** Polish. **Kind:** interaction.
- **Rules:** [CHK-26](../10-bag-and-checkout.md), [CHK-27](../10-bag-and-checkout.md)
- **Why it matters:** The shopper is looking straight at the button when it moves. DESIGN.md says a waiting button keeps its width and a toast fades out; Pay already does the first, and Close, the six seconds and any other press do the second.
- **In the old store:** "Undo" becomes a spinner and "Undoing", twice as wide, so the piece's name wraps onto one line more and the box grows. When the piece is back the box goes in a single frame.
- **Change:** Put the spinner where the bin stands, \{undo.pending ? \<Spinner /\> : \<TrashIcon … /\>\}, and leave "Undo" as it is, turned off, with "Undoing" as its name for a screen reader. End it as Close does, with the 0.2 s fade.
- **In the new store:** Undo keeps its shape and shows a spinner where the bin was. Then the message fades out.
- **Drawings:** `Messages`
- **How it was seen:** Undo went from 53 to 102 px wide. The box went from 66 to 91 px tall at 390 px, from 60 to 66 px at 768 and 1,440 px, where Close also moved 11 px to the right. Frame by frame, a successful Undo took it from full to gone in one frame; Close takes 12. With the spinner in the bin's place, tried in the page, the box, Undo and Close kept every pixel at 320, 390 and 1,440 px. Remove grows by 11 px in the same way as it turns into Removing, and moves nothing round it at 320 to 1,440 px.
- **Pages:** Bag. **Widths:** 320, 390, 768, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/bag-toast.tsx:133`, `apps/storefront/src/components/commerce/bag-toast.tsx:157`, `apps/storefront/src/components/commerce/bag-line-forms.tsx:89`, `DESIGN.md:671`

## 243. On a small phone, Place order moves up just as the shopper reaches for it

- **Priority:** Polish. **Kind:** interaction.
- **Rules:** [CHK-35](../10-bag-and-checkout.md)
- **Why it matters:** 360 px is a common Android width. The button is 52 px tall, so a tap on its lower half as it moves 26 px lands under it. The delivery check above it already keeps its room "so nothing under it moves when the answer lands".
- **In the old store:** "Running a quick security check" doesn't fit beside its spinner on a phone up to 360 px wide, so the row is one line taller than "Security check complete". When the check ends, the row shrinks and the button under it moves.
- **Change:** Take out one word: "Running a security check". Both states then fill the same lines. Change it in DESIGN.md too.
- **In the new store:** The security line takes the same number of lines before and after, so Place order stays put.
- **How it was seen:** Checkout form with a stand-in for Cloudflare that finishes after 1.5 s, set to the column a 320 and a 360 px phone gives. The row went from 92 to 72 px and Place order up 20 px at 320; from 72 to 46 px and up 26 px at 360; no change at 375 or 390 px. With the shorter words, tried in the built page: 72 and 72 px, 46 and 46 px, and the button still. Forgot, Register and Change password use the same row; they were not measured.
- **Pages:** Checkout. **Widths:** 320, 360 px.
- **Old files:** `apps/storefront/src/components/commerce/turnstile-widget.tsx:148`, `DESIGN.md:742`

## 244. Move the mouse across a message and it stops waiting for the keyboard

- **Priority:** Polish. **Kind:** interaction.
- **Rules:** [CHK-27](../10-bag-and-checkout.md)
- **Why it matters:** When a line has gone, for instance taken out in another tab, this toast is the only place its reason is said. ADR 0086 says it is held while the pointer is on it or the focus is in it, and counts on that.
- **In the old store:** onPointerLeave=\{() =\> setHeldKey(null)\}: the pointer leaving lets go of the toast, also when the focus is still inside it.
- **Change:** onPointerLeave=\{(event) =\> \{ if (!event.currentTarget.contains(document.activeElement)) setHeldKey(null) \}\}
- **In the new store:** The message goes on waiting while the keyboard is in it, wherever the mouse goes.
- **Drawings:** `Messages`
- **How it was seen:** Bag story with a failure for a line that is no longer there: the focus was on Close, and the message was still there after 7 s. The pointer then crossed it once. 6.5 s later the message was gone and the focus had gone to the heading. Messages with Undo never time out, and a failure whose line is still there is also written under the line, so few shoppers meet this. The After was not run.
- **Pages:** Bag. **Widths:** 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/bag-toast.tsx:118`, `apps/storefront/src/components/commerce/bag-toast.tsx:117`
