# 11. Razorpay

## What comes over unchanged

- The store makes a Razorpay order, opens Razorpay's window, checks the signature, reads the payment again from Razorpay, and captures it.
- A paid attempt becomes exactly one order. A late payment becomes an order if the products are free, and otherwise goes back in full at Razorpay's instant speed.
- A job looks for unfinished payments every 2 minutes, so an order doesn't depend on the browser or on a webhook.
- Payments that went back are limited to 3 a day for one shopper.
- Outside production the store starts only with a test key, and in production only with a live one.
- The webhook's address and its twelve events are built, and tested with signed samples.
- Payer details aren't kept.

## Requirements

- **PAY-1** Stripe, its adapter, its packages, its settings and its pages are removed in this step.
- **PAY-2** When the payment window is blocked, the message offers cash only if this bag can use it. Fixes: G89.
- **PAY-3** When a payment goes back because the bag changed, the checkout shows today's products and price at once and keeps the words about the refund. One press of Pay is enough. Fixes: G121.
- **PAY-4** The store owner's alert about payments that went back is sent when the third one has really gone back, not when the shopper starts another payment. Fixes: G122.
- **PAY-5** When a payment goes back because the same bag was ordered in cash, the page and the email say "Your cash order AK-1003 is placed. The online payment for the same bag came too, so we're refunding ₹1,399", with a link to the order. Fixes: U64.
- **PAY-6** The ways a payment can go are tested in every order: late, twice, lost answer, closed window, closed tab, two tabs, two shoppers for the last one, and a store that stops half way.
