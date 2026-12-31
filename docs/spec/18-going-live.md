# 18. Going live

The last step. The new store starts beside the old one on the same server, is tried there at a private address, then takes over artisankatha.com, and the old store is removed.

The store owner decided four things on 30 December 2026: the same server, a private trial first, nothing moved from the old store, and the old store removed as soon as the new one is live.

## What comes over

The old store's code and guide for a live server, from `deploy/`, `deploy/host/` and its release workflow, with their tests and decision records 0146 to 0149, 0153, 0156 and 0213:

- one script that sets a server up, and one that checks every rule of it and changes nothing
- the store in containers behind Caddy and a Cloudflare Tunnel, with no web port of the server open
- Cloudflare Access in front of the admin panel
- settings that only the store owner types, and that no log or screen shows
- merging a release pull request builds the images, deploys them and reads the live store from outside

## On the server, beside the old store

- **LIV-1** The new store has names, folders, a port, a database, a Tunnel address and keys of its own. Nothing it does can stop, change or read the old store before the switch.
- **LIV-2** Before it starts, the server's free memory and disk are measured with the old store running. If both stores don't fit with room to spare, the deploy stops and says so.
- **LIV-3** The server's check passes with both stores there: only SSH answers from outside, and only the store owner's key opens it.
- **LIV-4** Live keys work on the live server alone, and test keys never do there. The store refuses to start otherwise, and names the setting.
- **LIV-5** Photographs, backups and monitors have places of their own, apart from the old store's.

## Releases

- **LIV-6** Merging a release pull request deploys. Any other merge deploys nothing. Nobody deploys from their own machine.
- **LIV-7** The live database changes only through migrations that are in Git, never by itself as in development. The check fails when the store's fields and its migrations differ.
- **LIV-8** Each deploy takes a backup, then runs the migrations, then starts the new version. A version that isn't healthy is never left in front of shoppers.
- **LIV-9** One button brings back any earlier release. A migration only adds what the release before it can live with.
- **LIV-10** The images are private, and hold no key.
- **LIV-11** After each deploy the store is read from outside: the pages, the closed addresses, the security headers and the certificate. A failure is said in the run.
- **LIV-12** A deploy during a payment loses no order (CHK-18, PAY-6).

## The trial

- **LIV-13** The store answers at a private address that only the store owner can open. Search engines and strangers get nothing. Razorpay's and Shiprocket's signed messages still arrive.
- **LIV-14** Its first start fills in the crafts, item types, categories, written pages, links and home page, with no product and no customer. It only ever adds, and does nothing where these are already there. The sample seed refuses to run here.
- **LIV-15** Ordering starts paused.
- **LIV-16** The admin panel lists what still stands in the way of opening, such as business details, a confirmed address for order alerts (ORD-43), holidays, a product for sale, and the points in the [spec's first page](README.md) that need the store owner or the accountant.
- **LIV-17** The store owner enters the real products here. They stay when the store goes live.
- **LIV-18** The store owner places one small real order online and one for cash. One is shipped with the real courier, and one is cancelled and refunded. The money, the invoice, the credit note and the emails are checked.
- **LIV-19** The backups are proven on this server: a product is deleted, and a copy of the minute before holds it (BAK-27).
- **LIV-20** An iPhone, an Android phone, a screen reader and the keyboard alone are each tried here by a person.

## The switch

- **LIV-21** The switch happens only when the store owner says so, with every point of LIV-16 settled.
- **LIV-22** Before it, the addresses that Google, Cloudflare, Razorpay and Shiprocket know are set for artisankatha.com, and the old ones still work.
- **LIV-23** It takes about a minute: artisankatha.com and www lead to the new store, and the private address closes. The release that goes live is the one that was tried.
- **LIV-24** The store is read from outside at once. If anything fails, one command leads artisankatha.com back to the old store, which is still there.
- **LIV-25** The pages keep their addresses. An old product that wasn't entered again answers as a page not found, with new products and a search.
- **LIV-26** Ordering opens when the store owner presses it, not with the switch.

## The old store

- **LIV-27** Nothing moves from it, so its products live nowhere else. Before anything of it is removed, a last backup of its database and its photographs is made, and opened to prove that it holds them. Its products are also written to a file that a spreadsheet opens.
- **LIV-28** Its removal asks the store owner once more, and says what goes: how many products, customers and orders. If it holds a real order, it stops.
- **LIV-29** It is removed the same day the new store proves itself: its containers, database, settings, Tunnel address, webhooks, monitors and keys. A key is ended at the service that gave it, not only deleted.
- **LIV-30** Its customers' details don't outlive it for longer than they must. Its nightly backups and the last one go within about 30 days. Its monthly ones are locked for eight years for tax records, and nobody can remove them sooner. They stay encrypted, and the keys stay with the store owner, as do the photographs and the products' file.
- **LIV-31** It never opens again, so only one store gives out order and invoice numbers.

## After opening

- **LIV-32** For the first week, each day's payments are compared with Razorpay's and each day's orders with the courier's, and every difference is explained.
- **LIV-33** The guide says how to release, go back, change a setting, read the store from outside, and start on a new server. It is written for the store owner, and each command in it has been run.
