# 14. Cancelling, refunds, returns and money to give back

## What comes over unchanged

- The store owner can cancel an order, refund it in full or in part, receive a return, receive a parcel that came back, and send a failed refund again.
- Razorpay's own list is read before any refund is sent, so none goes twice. Refunds of an order go at normal speed.
- A cash order is refunded by UPI, by hand, and the bank's reference is saved.
- Money to give back lists every order that holds a shopper's money, with how much, why and what to press.
- A credit note follows each refund and return. An order cancelled in the invoice's own month, before it leaves, cancels the invoice instead.
- The last refusal stays on the order until it is dismissed.

Refunds and the sums behind them reuse the old store's logic, as [step 11](11-razorpay.md) says.

## Requirements

- **REF-1** A refund larger than the products that came back plus the delivery that was charged asks once, with both sums, before anything is sent. Fixes: G111.
- **REF-2** Cancelling a paid order says "Cancel sends ₹1,449.45 back" before the press that does it. Fixes: U65.
- **REF-3** The order's actions open with one line that says what is left to do: "Pay ₹750 by UPI, then press Refund", or "Nothing more to do." Fixes: U21.
- **REF-4** Cancelling a packed order says "Cancel the parcel first", with the button that does it. Fixes: U21.
- **REF-5** A return shows on the shopper's order page and in Your orders at every stage: asked for, pickup arranged, received, and refund sent with its reference. The products it covers are marked, and the page stops inviting that return. Fixes: G9.
- **REF-6** A refusal names the product and the reason, never an internal ID. Fixes: G84.
- **REF-7** The money sums are tested in every order of cancelling, refunding, returning and failing, as the old store's money stories are.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **REF-8** A UPI ID given for a refund shows only on that order in the admin panel, never in an email, a log or an error report. It is erased once the refund's reference is saved. Old issue 227.
