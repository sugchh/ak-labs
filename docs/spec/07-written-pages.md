# 7. About, Help and the policies

## What comes over

About, Help, Delivery and returns, Cash on delivery, Terms of sale, Privacy and Grievance redressal, with the old store's words except where this step changes them. They are Pages in the admin panel.

## Requirements

- **WRT-1** The facts these pages repeat are kept once, in a Business details setting: the seller's names, the address, the GSTIN, the grievance officer, the support addresses and hours, delivery charges, the cash limit, the return days and the dispatch days. The pages, the footer, the emails and the invoices read them from there.
- **WRT-2** Support and grievance addresses are at the store's own domain, such as `help@artisankatha.com`. A personal address never appears on a page, in an email or in this repo. Fixes: G44.
- **WRT-3** What About says of the photographs is true. It doesn't say that nothing is computer-generated unless the store owner has confirmed it for every photograph. See the open questions in the [spec's first page](README.md). Fixes: G96.
- **WRT-4** Delivery and returns says "We deliver almost everywhere in India. Check your PIN code on any piece's page." Fixes: G78.
- **WRT-5** Help answers "How do I change my email?" and "How do I close my account?", each with a WhatsApp message ready to send. Your details links to both. Fixes: G77.
- **WRT-6** Help says what happens when a delivery is missed, and how a cash order's refund arrives by UPI. Fixes: G8, U8.
- **WRT-7** `/privacy` leads to `/policies/privacy`.
- **WRT-8** While the store uses the services of steps 9 to 14, each policy describes what the store really does. A change to a rule in Business details changes the policy with it.

## The words table

These replace the old store's words wherever they appear.

| Where | New words |
| --- | --- |
| Announcement, Delivery and returns | Cash on delivery on orders up to ₹5,000 |
| Product page | Achhi pasand! |
| Home | Ekdum fresh! |
| Product in stock, when no date can be shown | We send it within 2 working days |
| Product page | Your screen may show the colour a little differently. |
| Small-batch product | Yours will look almost the same, with small differences. |
| Home, How the stall works | We take every photograph ourselves. For a small batch, the photos show the batch. (Subject to WRT-3.) |
| Delivery and returns, opening | Delivery is ₹99, or free from ₹1,500. Return a piece within 7 days and we collect it free. |
| Delivery and returns | We deliver almost everywhere in India. Check your PIN code on any piece's page. |
| Terms of sale | We sell our own stock, and pieces we have made for you after you order. |
| Bag | Someone else can still buy a piece in your bag. When you pay, we keep it for you for 10 minutes. |
| Checkout, mobile number | 10 digits. The courier uses it, and we call it to confirm a cash order. |
| Saved addresses | You'll see these at checkout. Your default is chosen already. |
| Saved addresses, empty | Add the address where you want your parcels. |
| Your details | GST law asks us to keep your invoices, even after your account closes. |
| Filtered lists | 62 more pieces don't match your filters. |
| Page not found | We can't find this page |
| Too many sign-ins | Too many tries. |
| Sign-up email's subject | Your ArtisanKatha sign-up code |
| Craft pages and shop | saree |
| Order email and page | We'll call or WhatsApp you |

- **WRT-9** A test reads the store's words and fails if an old phrase from this table comes back.
