# 16. Finishing

- **FIN-1** Error reports go to Sentry with a fixed label, the record's ID and no personal data. None are sent in development.
- **FIN-2** Cloudflare's visitor count never runs on the checkout, order, account or sign-in pages, and is off in development.
- **FIN-3** Nothing of the template's storefront is left: its pages, blocks, components, form builder, carousel, dark mode and unused packages.
- **FIN-4** Nothing in the source or in `package.json` uses Radix.
- **FIN-5** Every page is compared with the current store at 390 px and 1,440 px wide, with screenshots. Each difference is one this spec asks for.
- **FIN-6** Every fix in [fixes.md](fixes.md) has a test, or a written check where a test can't show it.
- **FIN-7** The store passes what the old one already did well, listed in the [spec's first page](README.md).
- **FIN-8** `AGENTS.md` holds the lasting rules, with what was there before kept. The README describes this store.
