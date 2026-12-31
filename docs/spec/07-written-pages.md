# 7. About, Help and the policies

## What comes over

About, Help, Delivery and returns, Cash on delivery, Terms of sale, Privacy and Grievance redressal, with the old store's words except where this step changes them. They are Pages in the admin panel.

## Requirements

- **WRT-1** The facts these pages repeat are kept once, in a Business details setting: the seller's names, the address, the GSTIN, the grievance officer, the support addresses and hours, delivery charges, the cash limit, the return days, the days to report a parcel that never came (WRT-16) and the dispatch days. The pages, the footer, the emails and the invoices read them from there.
- **WRT-2** The support and grievance addresses are kept in Business details, so one edit there changes them on every page, email and invoice. For now they stay the old store's addresses, by the store owner's choice. They move to the store's own domain before the store opens. Fixes: G44.
- **WRT-3** The home and About each have a card "Photographed as it is", with the same one sentence from the words table, by the store owner's word of 1 January 2027. The old store's other sentences about the photographs are left out, and no other page says how they were made. Fixes: G96. Interface gap 83.
- **WRT-4** Delivery and returns says "We deliver almost everywhere in India. Check your PIN code on any piece's page." Fixes: G78.
- **WRT-5** Help answers "How do I change my email?" and "How do I close my account?", each with a WhatsApp message ready to send. Your details links to both. Fixes: G77.
- **WRT-6** Help says what happens when a delivery is missed, and how a cash order's refund arrives by UPI. Fixes: G8, U8.
- **WRT-7** `/privacy` leads to `/policies/privacy`.
- **WRT-8** While the store uses the services of steps 9 to 14, each policy describes what the store really does. A change to a rule in Business details changes the policy with it. Interface gap 95.

## The words table

These replace the old store's words wherever they appear.

| Where                                       | New words                                                                                                                                                  |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Announcement, Delivery and returns          | Cash on delivery on orders up to ₹5,000                                                                                                                    |
| Product page                                | Achhi pasand!                                                                                                                                              |
| Home                                        | Ekdum fresh!                                                                                                                                               |
| Product in stock, when no date can be shown | We send it within 2 working days                                                                                                                           |
| Product page                                | Your screen may show the colour a little differently.                                                                                                      |
| Small-batch product                         | Yours will look almost the same, with small differences.                                                                                                   |
| Home and About, Photographed as it is       | We take every photograph ourselves. Each one shows the piece, or the batch it comes from.                                                                  |
| About, Who runs the stall                   | ArtisanKatha is a project of Nanritam. It helps artisans from different regions of India earn a decent livelihood by selling their crafts.                 |
| About, Who runs the stall                   | Nanritam is an NGO founded in 2002. It began with weekend eye camps in a remote part of West Bengal, and today it runs an eye hospital and a school there. |
| Delivery and returns, opening               | Delivery is ₹99, or free from ₹1,500. Return a piece within 7 days and we collect it free.                                                                 |
| Delivery and returns                        | We deliver almost everywhere in India. Check your PIN code on any piece's page.                                                                            |
| Delivery and returns, cancelling            | Once an order is packed it can't be cancelled, unless a flood, a strike or a shutdown delays it.                                                           |
| Cash on delivery                            | You can have up to 3 cash orders on their way at one time.                                                                                                 |
| Terms of sale                               | We own every piece before we list it, except pieces made to order.                                                                                         |
| Bag                                         | Someone else can still buy a piece in your bag. When you pay, we keep it for you for 10 minutes.                                                           |
| Checkout, under "Delivery address"          | The invoice goes to this address too.                                                                                                                      |
| Checkout, mobile number                     | 10 digits. The courier uses it, and we call it to confirm a cash order.                                                                                    |
| Saved addresses                             | You'll see these at checkout. Your default is chosen already.                                                                                              |
| Saved addresses, empty                      | Add the address where you want your parcels.                                                                                                               |
| Your details                                | GST law asks us to keep your invoices, even after your account closes.                                                                                     |
| Filtered lists                              | 62 more pieces don't match your filters.                                                                                                                   |
| Page not found                              | We can't find this page                                                                                                                                    |
| Too many sign-ins                           | Too many tries.                                                                                                                                            |
| Sign-up email's subject                     | Your ArtisanKatha sign-up code                                                                                                                             |
| Craft pages and shop                        | saree                                                                                                                                                      |
| Order email and page                        | We'll call or WhatsApp you                                                                                                                                 |

- **WRT-9** A test reads the words in the code and in the seed, and fails if an old phrase from this table comes back. Interface gaps 95, 149.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **WRT-10** Help's "Where's my order?" says that a signed-in shopper always finds it in Your orders. Help uses one phrase, "Message us". Old issue 310.
- **WRT-11** Privacy says what this store really keeps and for how long, wherever steps 8, 10, 12, 14 and 20 change it. It says so in short sentences, with one time in each. Old issues 30, 46, 227, 297. Interface gap 97.

## From the interface review

These come from the review of the old store's interface on 31 December 2026, and from the design drawn from it. Interface gap 105 names one of its 255 gaps.

- **WRT-12** A policy with more than eight sections opens with a closed list of links to them, "On this page". On a phone, the list of policies closes as one of its links is pressed. Interface gaps 88, 176, 249.
- **WRT-13** Help also answers "Do I need an account to order?", "How can I pay online?", "Money left my account, but I have no order. What now?", "Can I change the address after I order?" (ORD-22) and "My parcel is late. What can I do?" (ORD-2). Interface gap 96.
- **WRT-14** On a phone, Help's questions stand before the ways to reach the store. A link to one question opens Help at it, with its answer open. Interface gaps 170, 175, 176.
- **WRT-15** One thing has one name on every page, in the footer, in the browser's tab and in the emails: "About the stall", "Set a new password", "Grievance redressal", "Update your bag", "Reload this page", and "ready to ship" for a product in stock. Interface gaps 144, 181.
- **WRT-16** Help answers "My parcel is marked delivered, but it never came. What now?", after "What if I miss the delivery?": "Message us within 3 days of the day it was marked delivered, with your order number. We'll ask the courier for proof. If they can't show that it reached you, we refund everything you paid." The store owner set the 3 days and the refund on 1 January 2027. The 3 days are kept in Business details (CAT-65).
