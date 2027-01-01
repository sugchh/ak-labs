# What the fixes of the review of 1 January 2027 left to know

The store owner had the whole of `payload-port` reviewed. Findings 1, 2 and 5 to 17 are fixed, in the 17 commits from `4d40026` to `f9d8c01`. Findings 3 and 4 wait for step 11 ([README.md](README.md)).

## Waits for its page

Found on the way, and left by the store owner's word of 1 January 2027 until the step that builds the page. "Left for later steps", at the end of [step 1](../spec/01-store-frame.md), names each.

- **Sign-up, step 8.** `src/collections/Users/hooks/ensureFirstUserIsAdmin.ts` asks Payload for the users without the change's own `req`, so each sign-up takes a second connection to the database while it keeps its first. Of 20 sign-ups at one moment, all were refused after 5 s, and another page waited 4.7 s meanwhile. Pass `req`, with `limit: 1`, and add a case of 20 sign-ups beside the one of 20 carts in `carts.int.spec.ts`.
- **Back to the shop, step 4.** The page sometimes stands at its top after Back, where a shopper had left it 600 px down. `moving.e2e.spec.ts` shows it by chance, in the case "gives the focus to the page that a link in the menu led to, and keeps the shopper's place". On a store that had just started, it failed 23 times in 80 before these fixes, and 8 times in 80 after them. Nobody has looked for the cause. So when that case alone fails, run it again. How to go about it is below.
- **The home's last button, step 3.** In the template's example content, "All products" leads to `/products`, which has no page (`src/endpoints/seed/home.ts`).

## Back to the shop: how to go about it

For step 4. Find the cause and mend it, or show that only the test is at fault and mend that.

1. **See it fail.** Serve one build and point Playwright at it, as [notes.md](notes.md) says under Tests. Right after the store has started, run the case at the width `phone` with `--repeat-each=40`, which makes 80 runs, since it goes Back in two ways. It fails with "the way from the place it was left at", 600 px where under 20 are expected, and nearly always in the first runs.
2. **Test one guess first.** The shop's loader is shorter than the page. If it still stands there as the browser puts the scroll back, there is nowhere to scroll to. This is a guess, and nobody has tried it.
3. **Look at** `loading.tsx` and `page.tsx` in `src/app/(app)/shop`, `src/components/layout/page-change.tsx`, and `offline.ts`, `router-parts.ts` and `close-on-back.ts` in `src/lib`.
4. **It is done** once the cause is named with evidence, the case passes 80 times in 80 on a store that has just started, and `pnpm check` and the whole `pnpm test:e2e` pass.

## What may surprise you

- The freeze of finding 2 came from the shop plugin. It looks each price up without `req`, and `byOneConnection` in `src/collections/Carts/index.ts` hands it the change's own. With the two limits alone, most of 20 changes at one moment were refused, and the store stood still for 5 s.
- Find my order still calls a server action. `src/lib/offline.ts` ends each such request after ten seconds, so that Next.js sends the next press. A form on a page from before a release still says to refresh it.
- `offline.ts` listens for `beforeunload` only while a page is awaited, since Firefox keeps no page for Back that listens for it all the time. Nobody has tried Firefox or Safari: unit tests stand in for the first.
- A cropped photograph keeps its file name, and Next.js keeps its resized pictures by their address for four hours. So `src/lib/photograph-address.ts` puts the time of the last save in the address.
