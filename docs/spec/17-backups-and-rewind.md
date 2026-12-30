# 17. Backups, and going back to any minute

After the store itself is finished, and before it goes live. The store's database can be taken back to any minute of the last 14 days. It is built and proven in containers on the store owner's Mac. Turning it on for the real server is part of [going live](18-going-live.md).

## What comes over

The old store's code in `deploy/` and `deploy/backup/`, with its tests and its decision records 0149 and 0166. Nearly all of it works on Postgres's own files and knows nothing of Medusa, so it is copied. Three parts read Medusa's tables and are written again for Payload's: what a database holds, what differs between two of them, and which orders would be lost.

- Every minute, what changed in the database is encrypted and sent to Cloudflare R2 and to Amazon S3 in Mumbai.
- Every night at 02:00 a full copy goes the same way, and at 02:30 a dump of the database with the photographs.
- One command on the Mac builds the store's database as it was at a minute, beside the running one.
- A second step, on its own, puts that copy in the store's place. It can be undone.

## The store in containers

- **BAK-1** The store runs in containers on the Mac from the images a server would use, beside Postgres 16, with one command to start it and one to stop it. No setting or key is inside an image.
- **BAK-2** The old store's image check becomes a job of the check. It builds the images, starts the store from them, and tries the backups and the rewind on it. It pushes no image and leaves nothing behind.
- **BAK-3** Nothing here touches the old store: it has its own buckets, keys, folders and monitors, and its names differ.

## Sending

- **BAK-4** A server that dies loses about a minute of orders at most.
- **BAK-5** The shop stays open and as fast as before while a full copy or a dump is made.
- **BAK-6** What leaves the machine is already encrypted to keys whose other half only the store owner holds. The machine that sends can't read, change or delete what it sent, and every file is locked for 15 days.
- **BAK-7** One company being away keeps nothing from the other, and never stops the store. What waits takes 10 GB at most.
- **BAK-8** Missing minutes are known and said, and a new full copy closes the gap by itself.
- **BAK-9** The store owner gets an email within about 15 minutes when files stop arriving, and it says at which company.

## Looking back

- **BAK-10** One command takes a time as a person says it, such as "yesterday 15:16", in India's time. It says which minute it understood before it starts. `last` takes everything that has arrived.
- **BAK-11** The copy is built beside the running store and changes nothing in it. The store doesn't run on the copy, so no job, email or refund comes from it.
- **BAK-12** It works when the server is gone.
- **BAK-13** It lists what differs: products with their price and stock, orders with their payment and parcel, pages and settings. A customer is listed by ID alone.
- **BAK-14** The guide shows how to put back one product or one page from the copy, without going back with the whole store.
- **BAK-15** One command deletes the copy, and the rewind reminds the store owner to, because it holds every customer's details.

## Going back

- **BAK-16** Going back is a step of its own. It says how many orders would be lost, with their numbers, and changes nothing until `restore` is typed. A stop half way says how the store stands.
- **BAK-17** It can be undone with one command.
- **BAK-18** The store starts paused after going back, and the store owner opens it.
- **BAK-19** Payload keeps its jobs in the database, so a copy holds jobs that have already run. After going back none of them runs by itself. The store owner sees what is waiting, and chooses what goes.
- **BAK-20** No email goes twice because of going back. No refund does either: Razorpay's own list is read before any is sent.
- **BAK-21** Payments, refunds and disputes that Razorpay knows of and the store no longer does are found and listed, each with what to do.
- **BAK-22** Order, invoice and credit note numbers go on after the highest that was ever given, so none is given twice.
- **BAK-23** Everyone is signed out after going back, because the copy holds old sign-ins and old limits on tries.

## Photographs

- **BAK-24** Photographs aren't in the database, so a deleted one is kept for 15 days before its file goes. A store that goes back 14 days still shows every photograph it had.

## Proof

- **BAK-25** On the Mac, a product is deleted, a copy of the minute before holds it, the store goes back and forward again, and the sums and numbers still hold. The time each part took is written down.
- **BAK-26** The guide says how to rewind, go back, undo it, and what to do when an email comes or a server is gone. It asks for one rewind a month, from each company in turn, because a backup nobody has opened may not be one.
- **BAK-27** Before the store takes real orders, a rewind is proven on the real server.
