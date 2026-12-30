# 12. Orders and emails

## What comes over unchanged

- The confirmation, Your orders, an order's page with its steps, its summary and its invoice, and the page a waiting payment shows.
- The order link in every order email, which opens the order without signing in for 7 days.
- Emails through Amazon SES: order confirmed, shipped, cancelled, refunded, paid twice, a payment that went back, the sign-up code, the password link, joined with Google, and the store owner's new-order alert.
- Each email goes once. A failed one is tried again for about 2 hours, and a job looks back over 3 days.
- In development, emails reach only addresses verified with Amazon. Tests use the fake.

## The order's page

- **ORD-1** The courier's last scan leads the page: "Out for delivery today", or "The courier couldn't deliver. They'll try again, so keep your phone handy." Fixes: G8.
- **ORD-2** After the promised day, the page says "Running late. We're asking the courier", with WhatsApp and the rule for a late parcel. It never promises a day that has passed. Fixes: G50.
- **ORD-3** Your orders and the order's page open with the same first line. An order that waits for its call says so in both. Fixes: G58.
- **ORD-4** The sentence about the call is the same on the page, in the email and in Your orders: "We'll call or WhatsApp you from +91 … within a day to confirm. Your parcel leaves after that." Fixes: U28.
- **ORD-5** After a cash order, the page offers "Wrong number? WhatsApp us", with the order's number filled in. Fixes: U38.
- **ORD-6** What's inside reads "2 pieces. Each: one hat." For one, it reads "One hat." Fixes: G57.
- **ORD-7** While the page says Packed, the current step is Packed. A refund has the same words and the same reference on the page as in its email. Fixes: G84.
- **ORD-8** `/account/orders` leads to `/account`. Fixes: G74.
- **ORD-9** Your orders gives short dates without the weekday, and the day a cancelled order was cancelled. Fixes: U42.
- **ORD-10** On the page of an order from another account, the button is as wide as its words from 768 px. Fixes: G92.
- **ORD-11** The list of products runs as wide as the cards around it, so the prices line up. `DESIGN.md` says so. Fixes: U49.
- **ORD-12** Two order links open in two tabs keep to their own orders, invoices included. The order is in each page's address. Fixes: G51.

## What a shopper can do

- **ORD-13** "Cancel this order" works until the parcel is packed. It asks once, and names the sum that goes back. Fixes: U16.
- **ORD-14** "Return a piece" works for 7 days after delivery. It asks which piece and why, and tells the store owner. Fixes: U16.
- **ORD-15** On a delivered cash order, it also asks for the UPI ID that the refund goes to. Fixes: U8.

## Emails

- **ORD-16** The shopper gets an email when a delivery is missed, when the parcel is delivered, with the last day to return a piece, when a return is asked for, and when its products arrive. The admin panel never says an email was sent when none was. Fixes: G8, G53, G9.
- **ORD-17** Once an account is closed, its order emails end "After that, reply to this email and we'll help", in place of asking to sign in. Fixes: G109.
- **ORD-18** The shipped email of a cash order says "Please keep ₹799 ready (₹700 and ₹99 delivery)." Fixes: U63.
- **ORD-19** The password email has the same large button as the order email. Fixes: U29.
- **ORD-20** Emails carry the small copy of each photograph. Fixes: U44.
- **ORD-21** The store owner's alert ends with a link to the order in the admin panel, and no words for shoppers. Fixes: U45.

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
