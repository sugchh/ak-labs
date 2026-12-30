# Spec: ArtisanKatha on Payload

This store does everything the current ArtisanKatha store does, for shoppers and for the person who runs it, on Payload in place of Medusa. It also fixes, as it is built, every open finding of the test report of 28 December 2026.

## How to read this

- There is one file for each step of the work, in order. Whoever builds a step reads this page and that step's file.
- **The baseline is the old store's code at commit `a6b73be7`.** Where this spec is silent, this store does what that code does. Where the two differ, this spec wins.
- Each rule has an ID, such as CHK-6. "Fixes: G130" names a finding in the report: G for a gap or bug, U for a change to the design or its use.
- [fixes.md](fixes.md) lists every finding with the rules that fix it. The report itself isn't in this repo.
- The store's words are in the [glossary](../../GLOSSARY.md). Shoppers read "piece" and "bag"; these files say "product" and "cart" only where they mean the data.

## The steps

| Step | What it builds | After |
| --- | --- | --- |
| [1](01-store-frame.md) | The store's frame: design, header, menu, footer, and what every page shares | – |
| [2](02-products-and-admin.md) | Products, crafts, the admin panel, rupees, photographs and the seed | 1 |
| [3](03-home.md) | The home page | 2 |
| [4](04-listings-and-search.md) | Shop, categories, filters and search | 2 |
| [5](05-product-page.md) | The product page | 2 |
| [6](06-crafts.md) | Craft pages | 4 |
| [7](07-written-pages.md) | About, Help, the policies, and the words table | 2 |
| [8](08-accounts.md) | Accounts, codes, Google and addresses | 1 |
| [9](09-delivery.md) | The PIN code check, charges, dates and pausing | 5 |
| [10](10-bag-and-checkout.md) | Bag, checkout, the payment hold, GST and cash on delivery | 5, 8, 9 |
| [11](11-razorpay.md) | Paying online, and the end of Stripe | 10 |
| [12](12-orders-and-emails.md) | Orders, order links and emails | 10 |
| [13](13-shipping-and-invoices.md) | Shipments, tracking and invoices | 12 |
| [14](14-refunds-and-returns.md) | Cancelling, refunds, returns and credit notes | 11, 13 |
| [15](15-disputes.md) | Disputes, and refunds made at Razorpay | 14 |
| [16](16-finish.md) | Error reports, the last of the template, and the full comparison | all |

Before step 10, a small throwaway test holds a product, pays for it and makes the order on Payload. The shop plugin has no stock holds, so the test decides whether to extend its payment steps or replace them. The answer becomes a decision record.

## Rules for every step

1. The storefront's code is copied, and only its data layer is rewritten. See [ADR 1](../adr/0001-port-the-storefront-code.md).
2. Every read and write for a shopper goes through Payload's Local API with access rules on. One shopper can never read or change another's cart, address or order.
3. Shadcn components are built on `@base-ui/react`. Nothing uses Radix.
4. Outside production, no real parcel, payment, email to a stranger or live photograph can be touched, whatever the settings say.
5. No key, customer detail, supplier note or personal email address goes into Git.
6. Work that must happen later, or must be tried again, is a Payload job. Locks and limits on tries are kept in Postgres. There is no Redis.
7. Payload's admin panel keeps its own look. Screens the store adds use Payload's own parts.
8. A package is added only when its step needs it: `@aws-sdk/client-sesv2`, `react-email`, `@react-pdf/renderer`, `@payloadcms/storage-s3` and `@sentry/nextjs`.

## How each fix is proven

- Each fix has a test that would fail on the old behaviour. It checks what a shopper or the store owner sees, not how the code does it.
- The main seam is the storefront's data layer, tested against Payload on a real Postgres test database. The services are tested against the old store's fakes, which come over with them.
- Behaviour on a slow or lost line is tested with the answer held back, and with it dropped after the store has acted.
- Layout is checked at 360, 390, 768, 1,024, 1,280 and 1,440 px, and with the text at 200%.
- The old store's own tests come over with the code they test. For the rewritten services, their cases are the list of behaviours to match.

## What must stay as good as it is

The report also lists what held up. These are part of the spec:

- No money goes wrong, and no press makes a second order, whatever is lost, late or repeated.
- Nobody reads or changes another shopper's cart, address or order, sets a price, or reaches the admin panel.
- Main content shows in about a second on a slow phone, and nothing jumps as a page loads.
- The automatic accessibility check finds nothing. The menu, filters, sort, viewer and bag work by keyboard and give the focus back.
- Every sum agrees on every page and email. Delivery is free from exactly ₹1,500, and cash is allowed at exactly ₹5,000.
- Names in Hindi, Bengali and emoji save and show correctly.
- Courier messages that repeat or come late never move an order backwards.

These were fixed in the old store during the test and must stay fixed:

- The bag is kept with the account, on every device. Fixed before: G7.
- A refused order shows its reason on the screen. It also takes the focus, which the old store still loses (CHK-19). Fixed before: G2.
- There is a privacy page. Fixed before: G13.
- A parcel on its way back says so, and asks for no payment. Fixed before: G19.
- A second open checkout opens the order that was made. Fixed before: G31.
- No button copies a payment link that leads nowhere. Fixed before: G55.
- There is no separate About editor, so its misplaced message can't return. Fixed before: U33.

## Choices this spec makes

Some findings left a choice open, or go against an earlier decision. These are the ones to look at:

| Choice | Rule |
| --- | --- |
| A new shopper signs up with an email and a code. No password is asked for before the first order. | ACC-1 |
| Shoppers can cancel an order until it is packed, and ask for a return, by themselves. | ORD-13, ORD-14 |
| Delivery is promised as one day, not a range. | DEL-9 |
| The shopper types the city. The courier's district is only a hint. | DEL-5 |
| Orders can't be edited after they are placed, which settles three findings by itself. | ORD-22 |
| "New in" in the menu becomes "All pieces". | FRM-4 |
| Limits for one internet address rise to 100 sign-ups an hour and 100 wrong passwords in 15 minutes. | ACC-12 |
| Four changes to the design itself: the home's three statements side by side, more tiles in the All types sheet, the order's list as wide as its cards, and the smaller account tick. | HOM-6, LST-7, ORD-11, FRM-26 |

## Open questions for the store owner

1. **The photographs.** The report found a label inside 130 of the 147 source photographs saying that an AI tool made or changed them. What may About truthfully say? Until this is answered, About leaves out "Nothing is computer-generated" and makes no claim about how the photographs were made (WRT-3).
2. **Email addresses.** Support and grievance need addresses at the store's own domain, forwarded to the right inboxes, before the store opens (WRT-2).

## Not in this build

- **Services left out by decision:** order editing, discount codes, Redis, and going live with its customers' and orders' move, server, tunnel and backups.
- **New features the report suggests.** Two small ones are in: facts people buy sarees by (PRD-11), and WhatsApp and Share on a product's page (PRD-22). The rest wait for a decision of their own: reviews from buyers, naming the makers with their consent, "tell me when it's back", gift wrap with a note, and a saved list.
