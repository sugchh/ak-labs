# 16. Finishing

- **FIN-1** Error reports go to Sentry with a fixed label, the record's ID and no personal data. None are sent in development.
- **FIN-2** Cloudflare's visitor count never runs on the checkout, order, account or sign-in pages, and is off in development.
- **FIN-3** Nothing of the template's storefront is left: its pages, blocks, components, form builder, carousel, dark mode and unused packages. Its settings go too: `tailwind.config.mjs`, since the styles live in the CSS as in the old store, the `stripe-webhooks` command and the template's description in `package.json`, and each name in `.env.example` that the store doesn't read. So do its parts of the admin panel, such as the welcome on the dashboard and over the sign-in. The list in `scripts/template.mjs` is empty then.
- **FIN-4** Nothing in the source or in `package.json` uses Radix.
- **FIN-5** Every page is compared with its drawings on the canvas one last time (DSN-5), and the store owner has seen each difference that is left. What a page does is compared with the current store, and each difference is one this spec asks for.
- **FIN-6** Every fix in [fixes.md](fixes.md) and every gap in [interface.md](interface.md) has a test, or a written check where a test can't show it.
- **FIN-7** The store passes what the old one already did well, listed in the [spec's first page](README.md).
- **FIN-8** `AGENTS.md` holds the lasting rules, with what was there before kept. The README describes this store.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **FIN-9** In production the store doesn't build or start with a missing setting, a secret under 32 characters or made of spaces, an http address, a private address, or an address that holds a user, a password or a query. It names the setting. A fake's address must be on this machine. Old issues 84, 231, 235, 267, 297.
- **FIN-10** Every uncaught error is reported, not only the first. The store's own log names a failure by its label and its record's ID, and never holds a database's values, or the token of an order link or a password link. It records each sign-in, refused sign-in, saved password and saved address by the account's ID. Old issues 49, 52, 308, 321.
- **FIN-11** Pages of orders, accounts and the checkout pass on no page address, so the visitor count never holds an order's address. Personal pages are never stored by a cache between the store and the shopper. Old issue 321.
- **FIN-12** The old store's security headers come over and suit the admin panel, which now shares the shop's address. The policy sets `base-uri 'none'`, leaves Razorpay out of `form-action`, limits browser payments to Razorpay's frame and adds `Cross-Origin-Opener-Policy`. Card, UPI and netbanking test payments still work. The https-only header goes out on a public https address alone, and starts at 300 seconds. Old issue 235.
- **FIN-13** Before launch, a person goes from the home page to a placed order with VoiceOver, and again with the keyboard alone. Old issues 87, 157, 160, 208.
