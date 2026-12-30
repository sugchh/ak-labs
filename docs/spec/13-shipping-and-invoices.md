# 13. Shipping and invoices

## What comes over unchanged

- Create shipment issues the invoice, makes the courier's order, gets a tracking number, asks for a pickup and fetches the label. If a step fails, Resume carries on from there.
- A cash order needs "Confirmed by phone" first. A parcel worth ₹50,000 or more needs an e-way bill.
- The courier's scans move an order. "Delivered" and "Came back to us" are confirmed by reading the tracking.
- Invoices are numbered `AK/26-27/000001`, in one unbroken run for each April-to-March year. The PDF is drawn from a saved copy of the invoice each time it is downloaded.
- A monthly GST register for the accountant.

## Never a real parcel by accident

- **SHP-1** Outside production, booking and cancelling both refuse to run unless Shiprocket's address is the fake's. The old store has this rule for booking only. A test holds both.
- **SHP-2** Outside production, the real Shiprocket is never signed in to, so a wrong password here can't lock the live store out.

## Create shipment

- **SHP-3** The form shows what the call needs: the mobile number with call and WhatsApp links, the address with its landmark, the cash to collect, and each product with its title, SKU and photograph. Fixes: U20, G83.
- **SHP-4** It warns when the PIN code and the state don't match, before an invoice is issued. Fixes: U20.
- **SHP-5** Resume opens with the weight that was sent. A new weight either reaches the courier's order, or the form says that it can't be changed. It never says a weight was sent when it wasn't. Fixes: G52.
- **SHP-6** The order list marks a parcel that is undelivered, coming back or returned, in place of a plain "Shipped". Fixes: U21.

## Invoices

- **SHP-7** Names and addresses in Hindi, Bengali and English print correctly on invoices and credit notes, with the letters joined as they should be. A test draws each script and compares the page. Fixes: G14.
- **SHP-8** Fonts for these scripts come with the store, under their open licences.
- **SHP-9** An invoice number is taken under a lock, so two presses at once never share or skip one.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **SHP-10** Picked up, Shipped and Cancelled move an order only once the courier's tracking says the same, as Delivered does. A courier's time that is ahead of now counts as the time it arrived. Old issue 306.
- **SHP-11** Shoppers read only courier statuses that the store knows, in its own words. Other labels show in the admin panel only, cut to 64 characters. A tracking number over 32 characters is ignored. Old issue 306.
- **SHP-12** The courier's webhook refuses a body over 16 KB. A repeated Delivered that tracking didn't confirm isn't asked about again within a minute. Old issue 306.
- **SHP-13** A name or address with a character that no invoice font can draw stops Create shipment before a number is taken, and names the field. The fonts are made by a script in the repo, and a test checks their characters. Old issue 299.
- **SHP-14** A refused Create shipment keeps the form open with everything typed, and the reason at its top. Old issue 301.
- **SHP-15** The tick reads "Confirmed by call or WhatsApp". The tracking number has a copy button. Old issue 301.
- **SHP-16** Nobody makes or edits a shipment, an invoice, a credit note, a payment attempt or a refund by hand, in the admin panel or its API. Only the store's own actions write them. Old issue 301.
- **SHP-17** The GST register and the order export download only for someone signed in to the admin panel, and never go into the photograph bucket or Git. Old issue 308.
