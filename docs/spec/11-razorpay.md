# 11. Razorpay

## What comes over unchanged

- The store makes a Razorpay order, opens Razorpay's window, checks the signature, reads the payment again from Razorpay, and captures it.
- A paid attempt becomes exactly one order. A late payment becomes an order if the products are free, and otherwise goes back in full at Razorpay's instant speed.
- A job looks for unfinished payments every 2 minutes, so an order doesn't depend on the browser or on a webhook.
- Payments that went back are limited to 3 a day for one shopper.
- Outside production the store starts only with a test key, and in production only with a live one.
- The webhook's address and its twelve events are built, and tested with signed samples.
- Payer details aren't kept.

## Reuse the old store's payment logic

That logic has been through the most careful testing of anything in the old store, and its records explain why each step stands where it does. So steps 10, 11, 14 and 15 start from it.

**Copy as it is.** These don't touch Medusa, or only borrow its copy of `zod`:

- in `packages/shared/src`: `payment-attempt.ts`, `pay-limits.ts`, `payment.ts`, `second-payment.ts`, `waiting-refund.ts`, `dispute.ts`, `cod.ts`, `gst.ts` and `money.ts`
- in `apps/backend/src/modules/razorpay`: `signature.ts`, `client.ts`, `payments.ts`, `refund-delivery.ts`, `dispute-delivery.ts` and `account.ts`
- in `apps/backend/src/modules/checkout`: `content-hash.ts`, `reconcile.ts`, `pay-limits.ts` and `unsettled.ts`
- `apps/backend/src/lib/cod-offer.ts`

**Rewrite around the same rules.** These are tied to Medusa's orders, locks and payment sessions: `attempt.ts`, `holds.ts`, `cart.ts` and `gateway.ts` in the checkout module, `razorpay/service.ts`, and `refund-work.ts`, `refunds-owed.ts`, `waiting-refunds.ts`, `money-to-give-back.ts`, `follow-ups.ts` and `order-refunds.ts` in `apps/backend/src/lib`. Only what reads and writes data changes. The order of the steps, what is checked before money moves, what is locked and what each failure leads to stay the same.

**How it is held to that:**

- Read the old records for the part first: ADRs 0010, 0103, 0137, 0138, 0190 to 0192, 0194 to 0205, 0209, 0210, 0213 and 0225.
- A step that differs from the old logic needs a reason in the pull request and a test. The rules in this spec are such reasons.
- The old test cases for the part come over with it. The money stories, which play cancelling, refunding, returning and failing in every order, run against the new code.
- What Medusa did unseen is written down and tested here: undoing a half-finished step, holding stock, and one press at a time for one cart or order.
- Every payment ticket ends with a security review of its own: forged and repeated messages, changed amounts, another shopper's cart or order, and two presses at once.

## Requirements

- **PAY-1** Stripe, its adapter, its packages, its settings and its pages are removed in this step.
- **PAY-2** When the payment window is blocked, the message offers cash only if this bag can use it. Fixes: G89.
- **PAY-3** When a payment goes back because the bag changed, the checkout shows today's products and price at once and keeps the words about the refund. One press of Pay is enough. Fixes: G121.
- **PAY-4** The store owner's alert about payments that went back is sent when the third one has really gone back, not when the shopper starts another payment. Fixes: G122.
- **PAY-5** When a payment goes back because the same bag was ordered in cash, the page and the email say "Your cash order AK-1046 is placed. The online payment for the same bag came too, so we're refunding ₹1,500.", with a link to the order. Fixes: U64.
- **PAY-6** The ways a payment can go are tested in every order: late, twice, lost answer, closed window, closed tab, two tabs, two shoppers for the last one, and a store that stops half way.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **PAY-7** No payment starts except through the store's own Pay. The shop plugin's own addresses for starting and confirming a payment are shut. Old issue 293.
- **PAY-8** After Razorpay's window closes, or fails in any way, the page scrolls and zooms as before. Old issues 62, 293.
- **PAY-9** The page that waits for a payment goes on asking, more slowly, until the job has had its turn, about 5 minutes. After that it says "Still confirming" and offers Check again and Your orders. Its heading, its steps and its words always say the same. The job asks less and less often about a start that nobody paid. Old issue 295. Interface gaps 80, 231.
- **PAY-10** A webhook refuses a body over 100 KB or without a valid signature. A repeated message is answered without asking Razorpay again. Old issue 231.
- **PAY-11** As it starts, the store checks that Razorpay accepts the key and its secret together, and says so if it doesn't. Old issue 84.
- **PAY-12** Inside Instagram's and Facebook's browsers the checkout keeps the old store's line of warning. Before launch, someone tries a test payment in both apps on a real phone. Old issue 62.
