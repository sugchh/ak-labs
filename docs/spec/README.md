# Spec: ArtisanKatha on Payload

This store does everything the current ArtisanKatha store does, for shoppers and for the person who runs it, on Payload in place of Medusa. It also fixes, as it is built, every open finding of the test report of 28 December 2026, every gap of the interface review of 31 December 2026, and what the old store's 138 open GitHub issues still list. The store owner has added one thing that the old store doesn't have: a wishlist.

## How to read this

- There is one file for each step of the work, from 0 to 20. They are built in the order of the table below. Steps 19 and 20 came last to this spec, and are built before step 16. Whoever builds a step reads this page and that step's file.
- **The design is drawn, and the store follows it.** It is the canvas ["The whole store, with the fixes"](https://claude.ai/artifact/FkctXfcjqZ6NE1i1XbAz97), with the approved layout, interface, components and movements of every page. [design.md](design.md) holds the rules, and the drawings of each step. Whoever builds a step reads that file too.
- **The baseline of what the store does is the old store's code at commit `a6b73be7`.** Where this spec is silent, this store does what that code does. Where the two differ, this spec wins. How the store looks comes from the drawings, never from the old code.
- Each rule has an ID, such as CHK-6. "Fixes: G130" names a finding in the report: G for a gap or bug, U for a change to the design or its use.
- [fixes.md](fixes.md) lists every finding with the rules that fix it. The report itself isn't in this repo.
- "Interface gap 105" names one of the 255 gaps of the interface review, and [interface.md](interface.md) lists each with its rules. Each is written there in full, and all of them are fixed in this store.
- "Old issue 110" names an issue of the old store's repo. Those 138 issues hold 1,133 points. The old store had already settled 354, 397 don't apply here, 105 were covered, and the other 277 became the rules under "Also open in the old store".
- The store's words are in the [glossary](../../GLOSSARY.md). Shoppers read "piece" and "bag"; these files say "product" and "cart" only where they mean the data.

## The steps

| Step                                | What it builds                                                              | After      |
| ----------------------------------- | --------------------------------------------------------------------------- | ---------- |
| [0](00-pull-requests-and-checks.md) | Pull requests, the check on GitHub, and the quality bar                     | –          |
| [1](01-store-frame.md)              | The store's frame: design, header, menu, footer, and what every page shares | 0          |
| [2](02-products-and-admin.md)       | Products, crafts, the admin panel, rupees, photographs and the seed         | 1          |
| [3](03-home.md)                     | The home page                                                               | 2          |
| [4](04-listings-and-search.md)      | Shop, categories, filters and search                                        | 2          |
| [5](05-product-page.md)             | The product page                                                            | 2          |
| [6](06-crafts.md)                   | Craft pages                                                                 | 4          |
| [7](07-written-pages.md)            | About, Help, the policies, and the words table                              | 2          |
| [8](08-accounts.md)                 | Accounts, codes, Google and addresses                                       | 1          |
| [9](09-delivery.md)                 | The PIN code check, charges, dates and pausing                              | 5          |
| [10](10-bag-and-checkout.md)        | Bag, wishlist, checkout, the payment hold, GST and cash on delivery         | 4, 5, 8, 9 |
| [11](11-razorpay.md)                | Paying online, and the end of Stripe                                        | 10         |
| [12](12-orders-and-emails.md)       | Orders, order links and emails                                              | 10         |
| [13](13-shipping-and-invoices.md)   | Shipments, tracking and invoices                                            | 12         |
| [14](14-refunds-and-returns.md)     | Cancelling, refunds, returns and credit notes                               | 11, 13     |
| [15](15-disputes.md)                | Disputes, and refunds made at Razorpay                                      | 14         |
| [19](19-blog.md)                    | The blog                                                                    | 5, 6, 7    |
| [20](20-reviews.md)                 | Reviews from buyers, and approving them                                     | 5, 13, 14  |
| [16](16-finish.md)                  | Error reports, the last of the template, and the full comparison            | all        |
| [17](17-backups-and-rewind.md)      | Backups, and going back to any minute of the last 14 days                   | 16         |
| [18](18-going-live.md)              | Going live on the server, and removing the old store                        | 17         |

Before step 10, a small throwaway test holds a product, pays for it and makes the order on Payload. The shop plugin has no stock holds, so the test decides whether to extend its payment steps or replace them. The answer becomes a decision record.

## Rules for every step

1. The storefront's code is copied, and only its data layer is rewritten. See [ADR 1](../adr/0001-port-the-storefront-code.md).
2. Every read and write for a shopper goes through Payload's Local API with access rules on. One shopper can never read or change another's cart, address or order.
3. Shadcn components are built on `@base-ui/react`. Nothing uses Radix.
4. Outside production, no real parcel, payment, email to a stranger or live photograph can be touched, whatever the settings say.
5. No key, customer detail or supplier note goes into Git.
6. Work that must happen later, or must be tried again, is a Payload job. The server starts the jobs every minute through the store's own address, so they run from the moment the store is up, and a job can refresh a page. Locks and limits on tries are kept in Postgres, but for the count of HOM-31. There is no Redis.
7. Payload's admin panel keeps its own look. Screens the store adds use Payload's own parts.
8. A package is added only when its step needs it: `cn`, `@aws-sdk/client-sesv2`, `react-email`, `@react-pdf/renderer`, `@payloadcms/storage-s3` and `@sentry/nextjs`.

9. The old store's payment logic is reused, not thought out again. It covers holds, cash on delivery, Razorpay, refunds, disputes and GST. [Step 11](11-razorpay.md) says what is copied, what is rewritten around the same rules, and how each is proven.

## How each fix is proven

- Each fix has a test that would fail on the old behaviour. It checks what a shopper or the store owner sees, not how the code does it.
- The main seam is the storefront's data layer, tested against Payload on a real Postgres test database. The services are tested against the old store's fakes, which come over with them.
- Behaviour on a slow or lost line is tested with the answer held back, and with it dropped after the store has acted.
- Every page is put beside its drawings, and what can be seen to differ is mended or shown to the store owner (DSN-5).
- Layout is also checked at 360, 390, 768, 1,024, 1,280 and 1,440 px, on a phone held sideways, 844 × 390 px, and with the text at 200%.
- The old store's own tests come over with the code they test. For the rewritten services, their cases are the list of behaviours to match.

## What must stay as good as it is

The report also lists what held up. These are part of the spec:

- No money goes wrong, and no press makes a second order, whatever is lost, late or repeated.
- Nobody reads or changes another shopper's cart, address or order, sets a price, or reaches the admin panel.
- Main content shows in about a second on a slow phone, and nothing jumps as a page loads.
- The automatic accessibility check finds nothing. The menu, filters, sort, viewer and bag work by keyboard and give the focus back.
- Every sum agrees on every page and email. Delivery is free from exactly ₹1,500, and cash is allowed at exactly ₹5,000.
- Names save and show as they were typed. This store takes them in English letters (ACC-44).
- Courier messages that repeat or come late never move an order backwards.

These were fixed in the old store during the test and must stay fixed:

- The bag is kept with the account, on every device. What a shopper added before signing in is still there after it (BAG-18). Fixed before: G7.
- A refused order shows its reason on the screen. It also takes the focus, which the old store still loses (CHK-19). Fixed before: G2.
- There is a privacy page. Fixed before: G13.
- A parcel on its way back says so, and asks for no payment (ORD-45). Fixed before: G19.
- A second open checkout opens the order that was made. Fixed before: G31.
- No button copies a payment link that leads nowhere. Fixed before: G55.
- There is no separate About editor, so its misplaced message can't return. Fixed before: U33.

## Choices this spec makes

Some findings left a choice open, or go against an earlier decision. These are the ones to look at:

| Choice                                                                                                                                                                                              | Rule                               |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| A new shopper signs up with an email and a code. No password is asked for before the first order.                                                                                                   | ACC-1                              |
| Shoppers can cancel an order until it is packed, and ask for a return, by themselves.                                                                                                               | ORD-13, ORD-14                     |
| Delivery is promised as one day, not a range.                                                                                                                                                       | DEL-9                              |
| The shopper types the city. The courier's district is only a hint.                                                                                                                                  | DEL-5                              |
| Orders can't be edited after they are placed, which settles three findings by itself.                                                                                                               | ORD-22                             |
| "New in" in the menu becomes "All pieces".                                                                                                                                                          | FRM-4                              |
| Limits for one internet address rise to 100 sign-ups an hour and 100 wrong passwords in 15 minutes.                                                                                                 | ACC-12                             |
| A code signs in to any account with that email, one made with Google included.                                                                                                                      | ACC-30                             |
| A cash order that waits for its call is marked, and never cancelled by itself.                                                                                                                      | ORD-25                             |
| The admin panel signs out after 12 hours.                                                                                                                                                           | CAT-48                             |
| The store and its search are in English alone, with no font for another script. Names and addresses are typed in English letters.                                                                   | FRM-44, CRF-7, ACC-44              |
| The new store starts beside the old one on the same server, is tried at a private address, and the old one is removed once the new one is live.                                                     | LIV-1, LIV-13, LIV-29              |
| Everyone who can open the admin panel can do everything in it. There are no separate roles, but every change of a price, a count or a Business detail is recorded.                                  | CAT-49                             |
| The store owner edits what shoppers read in the admin panel, the words of the emails included. The code keeps the look, the working buttons, the errors, the facts of each email and the invoices.  | CAT-59 to CAT-67, ORD-35 to ORD-40 |
| Four changes to the design itself: the home's three statements side by side, more tiles in the All types sheet, the order's list as wide as its cards, and the smaller account tick.                | HOM-6, LST-7, ORD-11, FRM-26       |
| The store follows the design canvas in everything a shopper sees, though not to the pixel.                                                                                                          | DSN-1, DSN-5                       |
| The store looks like paper on cloth, with soft heights and small movements, in place of the old store's flat design.                                                                                | FRM-45 to FRM-63                   |
| Wherever the store waits for the server, what was pressed answers at once, and the loader comes after 0.2 s.                                                                                        | FRM-64, FRM-65                     |
| The header's icons have words under them, and the account's button opens a menu.                                                                                                                    | FRM-74 to FRM-77                   |
| Signing in never loses a product from the bag. When the account has a bag too, the two become one.                                                                                                  | BAG-13, BAG-18                     |
| There is a wishlist. Saving asks for no sign-in: the list stays on the device, and joins the account at sign-in.                                                                                    | WSH-1, WSH-9, WSH-13               |
| The first version has a blog, and reviews from buyers that show only once the store owner approves them. A low answer is never a reason to keep one back.                                           | BLG-1, RVW-1, RVW-10, RVW-12       |
| A craft's page opens with one paragraph of its story, and the whole list of its products follows at once.                                                                                           | CRF-1                              |
| Jewellery of thread and beads is a craft of its own, not Dokra. A category or a craft with nothing for sale is in no menu and no list.                                                              | CRF-8, FRM-3                       |
| Every product's photographs stand in one frame, with the thumbnails there for a single photograph too.                                                                                              | PRD-27                             |
| The bar with Add to bag shows on a tablet and a laptop too, whenever the page's own button is off the screen.                                                                                       | PRD-4                              |
| A card says "1 left" in bold alone. The pink dot stands on the product's own page.                                                                                                                  | LST-13                             |
| Terms of sale say that the store owns every piece before it lists it, except pieces made to order. The home and About say that the store takes every photograph itself, and no other page says how. | WRT-9, WRT-3                       |

## Before the store opens

These need the store owner or the accountant. The build doesn't wait for them.

1. Support and grievance addresses at the store's own domain (WRT-2).
2. The real materials of each product, so a search for "cotton", "silk" or "brass" finds it. The old catalogue says only "textile" or "metal" for most.
3. The accountant's word on the GST class of sarees, which the old catalogue has at 5%, and on giving consumer care's name and address in the invoice's declaration.
4. A real iPhone, a screen reader and the keyboard alone, tried by a person (FRM-24, FIN-13), and a payment inside Instagram's and Facebook's apps (PAY-12).
5. The story of Thread and bead jewellery, read and corrected by the store owner. It is written, with its sources (CRF-8).
6. The sizes of the products that have none. Until then their pages say "Ask us for the measurements" (PRD-37).

## Kept as the old store has them

Some points in the old issues were weighed and turned down:

- Postgres stays at version 16, as in the old store.
- The store's error page reports nothing by itself.
- Two development packages that would only make the lint and the tests of the workflow neater aren't added: `eslint-plugin-better-tailwindcss` and `yaml`.

## Not in this build

- **Services left out by decision:** order editing, discount codes and Redis. Nothing is moved from the old store, by the store owner's choice.
- **Heroes for festivals and events.** The store owner put them off on 31 December 2026, to build them after the store. The drafted rules wait in [docs/later](../later/festival-heroes.md).
- **New features the report suggests.** Two small ones are in: facts people buy sarees by (PRD-11), and WhatsApp and Share on a product's page (PRD-22). Reviews from buyers are in as step 20. The rest wait for a decision of their own: naming the makers with their consent, "tell me when it's back", and gift wrap with a note. So do a shared wishlist and a note when a saved product's price falls.
