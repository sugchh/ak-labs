# Port the storefront's code and rewrite only its data layer

ArtisanKatha runs today as a Next.js storefront on a Medusa backend. This store copies that storefront's pages, components and helpers as they are, and rewrites only the part that talks to Medusa, about 4,000 of its 30,000 lines, to use Payload's Local API with access rules on. The pages keep their look and behaviour because they keep their code.

## Considered options

- **Restyle Payload's e-commerce template.** Every page would be built a second time and compared by eye, and small behaviours such as focus, loading states and phone layouts would be lost.
- **Call the Medusa backend from here.** This store is meant to show what Payload can do on its own.

## Consequences

- The template's pages, blocks and components are deleted as ported ones replace them. Its admin panel, products, carts, orders, accounts and Stripe payments stay.
- Razorpay, cash on delivery, Shiprocket, GST invoices, order emails, Google sign-in and the security check are not ported. Components that need them are in the code, but no page shows them.
- The written pages are ported word for word, so they describe services this store doesn't have. They must be corrected before the store goes online.
- Shoppers read "piece" and "bag". The code and the admin panel say "product" and "cart".
