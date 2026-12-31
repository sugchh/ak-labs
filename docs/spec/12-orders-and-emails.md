# 12. Orders and emails

## What comes over unchanged

- The confirmation, Your orders, an order's page with its steps, its summary and its invoice, and the page a waiting payment shows.
- The order link in every order email, which opens the order without signing in for 7 days.
- Emails through Amazon SES: order confirmed, shipped, cancelled, refunded, paid twice, a payment that went back, the sign-up code, the password link, joined with Google, and the store owner's new-order alert.
- Each email goes once. A failed one is tried again for about 2 hours, and a job looks back over 3 days.
- In development, emails reach only addresses verified with Amazon. Tests use the fake.

## The order's page

- **ORD-1** The courier's last scan leads the page: "Out for delivery today", with no second line, or "The courier couldn't deliver. They'll try again, so keep your phone handy." Fixes: G8.
- **ORD-2** After the promised day, the page says "Running late. We're asking the courier", with WhatsApp and the rule for a late parcel. The words about the delivery fee stand there only when a fee was paid. It never promises a day that has passed. Fixes: G50.
- **ORD-3** Your orders and the order's page open with the same first line. An order that waits for its call says so in both. Fixes: G58.
- **ORD-4** The sentence about the call is the same on the page, in the email and in Your orders: "We'll call or WhatsApp you from +91 … within a day to confirm. Your parcel leaves after that." The day counts on Sundays and holidays too, by the store owner's word of 1 January 2027. Fixes: U28.
- **ORD-5** After a cash order, the page offers "Wrong number? WhatsApp us", with the order's number filled in. Fixes: U38.
- **ORD-6** What's inside reads "2 pieces. Each: one hat." For one, it reads "One hat." Fixes: G57.
- **ORD-7** While the page says Packed, the current step is Packed. The step after it is read out as "next", never as "now". A refund has the same words and the same reference on the page as in its email. Fixes: G84. Interface gap 76.
- **ORD-8** `/account/orders` leads to `/account`. Fixes: G74.
- **ORD-9** Your orders gives short dates without the weekday, and the day a cancelled order was cancelled. Fixes: U42.
- **ORD-10** On the page of an order from another account, the button is as wide as its words from 768 px. Fixes: G92.
- **ORD-11** The list of products runs as wide as the cards around it, so the prices line up. `DESIGN.md` says so. Fixes: U49.
- **ORD-12** Two order links open in two tabs keep to their own orders, invoices included. The order is in each page's address. Fixes: G51.
- **ORD-45** A parcel on its way back says "Coming back to us" and "The courier couldn't deliver your parcel." Once it is here, it says "Came back to us". Under both stands "You have nothing to pay." for a cash order, and for one paid online "We'll refund ₹7,000 to the account you paid from.", or the refund itself once it has gone (ORD-7). Fixed before: G19.

## What a shopper can do

- **ORD-13** "Cancel this order" works until the parcel is packed. It asks once, and names the sum that goes back. Fixes: U16.
- **ORD-14** "Return a piece" works for 7 days after delivery. It asks which piece and why, and tells the store owner (ORD-44). Fixes: U16.
- **ORD-15** On a delivered cash order, it also asks for the UPI ID that the refund goes to. So does the page of any cash order whose money is to go back, until it has one. Fixes: U8. Interface gap 19.

## Emails

- **ORD-16** The shopper gets an email when a delivery is missed, when the parcel is delivered, with the last day to return a piece and a link to write a review (RVW-3), when a return is asked for, and when its products arrive. The admin panel never says an email was sent when none was. Fixes: G8, G53, G9.
- **ORD-17** Once an account is closed, its order emails end "After that, reply to this email and we'll help", in place of asking to sign in. Fixes: G109.
- **ORD-18** The shipped email of a cash order says "Please keep ₹799 ready (₹700 and ₹99 delivery)." Fixes: U63.
- **ORD-19** The password email has the same large button as the order email. Fixes: U29.
- **ORD-20** Emails carry the small copy of each photograph. Fixes: U44.
- **ORD-21** The store owner's alert ends with a link to the order in the admin panel, and no words for shoppers. Fixes: U45.

## Editing the emails

The store owner edits the words of the emails in the admin panel, by their choice of 31 December 2026. The code keeps the facts, so an edit can't change what an email says of an order.

- **ORD-35** The emails that a shopper gets are a list in the admin panel, one for each kind, those of step 8 included. A later step adds the kinds that it sends. Each has a subject, a heading, opening words and a closing note, which is empty at first, all in plain words. None can be added or deleted there, since the store decides when each one goes. The store owner's own alert (ORD-21) isn't on the list.
- **ORD-36** Each field starts with the store's own words. What the store owner types is marked "Yours", and "Back to the store's words" or an emptied field undoes it. Shoppers get it once it is published. An email that is still to go, or is tried again, takes the words of that moment.
- **ORD-37** The rest of an email is drawn by the code, and the form shows it in its place, marked as fixed: the products and the sums, the address, the days, the courier, the payment, what becomes of the money, the sentences of ORD-4, ORD-17 and ORD-18, the code or the link with how long it works, the button, and the preview in an inbox (ORD-28).
- **ORD-38** A field can hold parts picked from a list: the first name, the order number and the Business details (CAT-65), with square brackets as in SEO-4: "Thank you[, {first name}]". A sign-up code or a password link is never a part. An email isn't published with a part that the store doesn't know.
- **ORD-39** The form shows the email as it is typed, with a made-up order, at a phone's and a laptop's width. "Send me a test" sends it to the address of the person who is signed in, and to no other, with "Test" before its subject.
- **ORD-40** When an order has changed before its email goes, as when it is refunded before its confirmation is sent, that email takes the store's own words alone, since the edited ones may no longer be true.

## Who gets the store owner's alerts

The store owner chooses in the admin panel who gets the alert of a new order, by their request of 1 January 2027. The old store kept one address in a file on the server.

- **ORD-41** A setting named "Order alerts" holds the email addresses that get the alert of a new order (ORD-21) and those of ORD-44, up to 10, each with a name beside it, such as "Packing". Adding, changing or removing one needs no code and no release, and holds from the next order. Each address gets an email of its own, so nobody sees the others, and one that fails doesn't stop the rest.
- **ORD-42** A new or changed address first gets an email with a link that confirms it, which works once, for 7 days. Until it is pressed, the address is marked "Waiting" and gets no alert, since an alert holds a shopper's name, address and email, and a mistyped address would send them to a stranger. The setting can send the link again.
- **ORD-43** One confirmed address always stays: the last one can't be removed or changed until another is confirmed. When an alert still fails after its tries, the setting marks that address, and the admin panel's first page says which order wasn't told. The addresses are read in the admin panel alone. Being on the list opens nothing there: the alert's link still asks for a sign-in.
- **ORD-44** The same addresses are told at once when a shopper cancels an order (ORD-13), with "Don't pack this order" and the sum that goes back, and when a shopper asks for a return (ORD-14), with the piece and the reason. Each alert ends as ORD-21 says. An order that is cancelled in the admin panel sends them nothing.

## Orders in the admin panel

- **ORD-22** An order can't be edited after it is placed. A shopper who wants a change cancels and orders again. This leaves no order without products, no total that changes in silence, and no delivery charge left over from a smaller order. Fixes: G54, G110, G119.
- **ORD-23** Orders export to a file whose columns add up to the total, with the state, the mobile number, the products and the invoice number. Fixes: G120.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **ORD-24** An order keeps its own copy of what was true when it was placed: each product's title, photograph, option, what's included, price, and whether it can be returned. Editing or deleting the product changes no order. Old issues 245, 310.
- **ORD-25** A cash order that has waited more than a day for its call is marked "Call to confirm" at the top of the order list. It is never cancelled by itself. Old issue 177.
- **ORD-26** The store's record of a sent email or a finished job holds its kind, its order and its time, never an address, a phone number or an email's text. Old issue 297.
- **ORD-27** Emails hold at 320 px and in Outlook for Windows, where they are 600 px wide. Each photograph is a JPEG at 4:5. The plain-text part writes each product and each sum on one line, with links in brackets. Old issues 279, 297, 308.
- **ORD-28** The preview in an inbox starts with the day, then the product. The shipped email names the courier company and never gives a day that has passed. The cancelled email says who cancelled, and a refund email says what it is for. Old issues 297, 306, 308.
- **ORD-29** Past the limit on invoice downloads, the page says "We couldn't get your invoice. Try again in a minute." Old issue 310.
- **ORD-30** An order's browser tab names its number, and a cancelled order's doesn't say "Order placed". Page 2 of Your orders says so, and links to newer orders. Old issues 229, 291.
- **ORD-31** Search engines may open an order's address and are told there not to list it. Old issue 233.

## From the interface review

These come from the review of the old store's interface on 31 December 2026, and from the design drawn from it. Interface gap 105 names one of its 255 gaps.

- **ORD-32** The page of an order or a payment from another account says who is signed in, and offers Your orders and Sign out. Interface gap 74.
- **ORD-33** Once an order has moved on or is cancelled, its confirmation leads to the order's own page. Interface gap 77.
- **ORD-34** The confirmation shows the photographs of what was bought, on a phone too.
