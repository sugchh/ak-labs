# Port the storefront's code and rewrite only its data layer

ArtisanKatha runs today as a Next.js storefront on a Medusa backend. This store copies that storefront's pages, components and helpers as they are, and rewrites only the part that talks to Medusa, about 4,000 of its 30,000 lines, to use Payload's Local API with access rules on. The pages keep their layout, words and behaviour because they keep their code, and take a [new finish](0003-paper-on-cloth.md). The backend's services are rewritten on Payload, because nearly all of that code is tied to Medusa.

## Considered options

- **Restyle Payload's e-commerce template.** Every page would be built a second time and compared by eye, and small behaviours such as focus, loading states and phone layouts would be lost.
- **Call the Medusa backend from here.** This store is meant to show what Payload can do on its own.

## Consequences

- The template's pages, blocks and components are deleted as ported ones replace them. Payload's admin panel, products, carts, orders and accounts stay. Stripe goes once Razorpay works.
- Every service comes too: Razorpay, cash on delivery, Shiprocket, GST invoices, email, Google sign-in and the security check. Payload's jobs and Postgres do the work that Redis did.
- The old store's findings are fixed on the way, so the pages differ from the old ones where the [spec](../spec/README.md) says so.
- Both stores number orders from AK-1001 and invoices from AK/26-27/000001. Once either has issued a real invoice, the other must not issue any.
- Shoppers read "piece" and "bag". The code and the admin panel say "product" and "cart".
