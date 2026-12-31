# What tickets 4 to 6 built, and what bites

Notes of the builders, for whoever builds the next steps. Each section was true when its ticket was finished, so where two differ, the later one wins. "FRM-9" and the like are rules of [step 1](../spec/01-store-frame.md).

## Ticket 4: the store's frame

Everything below was run, unless it says otherwise.

### Where the frame is

- `src/app/(store)/`: the root layout, `theme.css`, `fonts.ts`, the icons, the brand card, `about/page.tsx`, and the tests of the design. The layout reads `readFrame()` (`src/lib/data/frame.ts`) once and hands it to `AnnouncementBar`, `SiteHeader` and `SiteFooter`.
- `<main id="content" tabIndex={-1}>` is in that layout. `components/layout/skip-link.tsx` is still a plain `<a href="#content">`, so it adds a step to the history: FRM-7 is yours. Its case in `frame.e2e.spec.ts` checks the focus alone and not the address, so it holds after your change.
- `components/ui/sheet.tsx` is the old store's, on Base UI's Dialog. The template's Radix sheet moved to `components/ui/template-sheet.tsx`. `components/ui/dialog.tsx` is still the template's own: move it the same way when you port the store's.
- `components/ui/notice.tsx` is here already (FRM-38), and About draws one from a Banner block. `spinner.tsx`, `submit-button.tsx`, `action-state.ts` and `error-state.tsx` aren't.
- `lib/on-demand.ts` is unchanged: it still reloads the page when the menu's code can't be fetched (FRM-28), and nothing shows until it has come (FRM-29).
- `OFF_ERROR_PAGE` in `lib/layout.ts` hides the announcement while anything in the page has `data-route-error`.

### What bites

1. **A link to a page in the template's frame must not be fetched ahead.** Next.js took the template's two Geist fonts along and put them on About, against FRM-44 and the fonts' budget. So every link of the store goes through `components/layout/store-link.tsx`, which fetches ahead only for the pages in `lib/store-pages.ts`. A page that moves to `(store)` goes on that list, and `own-pages.test.ts` fails until it does.
2. **A page file needs a line in `lib/own-pages.ts` too.** The frame's links show only while their page exists (FRM-3), and that list is how it knows the pages that code draws. Pages, products and categories are asked for in the database.
3. **A box marked `@container` has no width of its own.** Inside a flex row its words collapsed to one letter a line. `Notice` gives them a basis and lets them grow.
4. **`aria-disabled` buttons aren't greyed in forced colours**, only `:disabled` ones. `theme.css` does it, outside the layers, for `a` and `button`.
5. **NavLinks swaps its list as the address arrives** (a Suspense boundary round `useSearchParams`), so an observer or a ref on its `li`s watches elements that are gone.
6. `images.qualities` is 75, 90 and 100. The store's photographs take 75 (`page-photograph.tsx`): at 90 the photograph of the seed took 2.8 s to paint on the slow phone, over the 2 s bar.
7. An arbitrary text class such as `text-[GrayText]` is a lint error in the store's files (`scripts/store-styles.mjs`), and so is "Please try again" (FRM-42). A new folder of the store's own goes on that script's list.
8. After a change to `theme.css`, run `pnpm cn:tables`. A test compares each byte.
9. A hook that calls `revalidatePath` throws outside Next.js, so a script or a test on Postgres that saves the Header, the Footer, Business details, a page or a category passes `context: { disableRevalidate: true }`.
10. `-g` takes a name without its apostrophe: `row stays`, not `checkout's row`. With the apostrophe it matches nothing and says nothing.

11. **There is no `loading.tsx` in `(store)` yet**, though `components/feedback/page-loader.tsx` is there with its tests. With one, an unpublished About answered 404 with the loader in its HTML in place of the words; without one, the words are there. A page drawn on each request would answer 200 behind it (FRM-31). Nothing leads from one page of the frame to another yet, so nothing needs it before the second page.
12. An unpublished About answers a real 404 in the store's frame, with Next.js's own bare words: `(store)` has no `not-found.tsx` (FRM-10, issue 13) and no `error.tsx`.
13. Next.js serves a `favicon.ico` of `src/app` from its top folder alone. The template's, in `(app)`, never answered. The store's is `public/favicon.ico`.
14. `check-unused.mjs` knows `opengraph-image.alt.txt` now. It still doesn't know `proxy`, `global-not-found`.

### How the tests hold a page in the store's frame

`expectKnownFaults` finds the frame by the page's address. A page in the store's own is also held to `storeFaultsOf` (`tests/e2e/pages/checks.ts`): 44 px targets, and at 100% and 200% no broken word, no line out of its box and no sideways scroll. It enlarges the page's text, so anything read after it is at 200%. `enlargeText` is there too. `header-scroll.e2e.spec.ts` has the old store's cases of the pinned row, but for the search field's and the filter sheet's.

## Ticket 5: moving between pages

Everything below was run, unless it says otherwise.

### Where things are

- `components/layout/page-change.tsx`, in both root layouts: after a page change it focuses `<main tabIndex={-1}>` without scrolling, and writes the new `main h1` into a live region of its own. Both stylesheets hide Next.js's announcer (`next-route-announcer`). A page is its path and its `category`; any other change of the query is no page change. **When step 4 gives a category an address of its own, take `category` (and the `<Suspense>` it needs) out.**
- `lib/close-on-back.ts`: `useCloseOnBack(isOpen, close)`. `Sheet`, the template's sheet and its dialog use it. A new dialog on Base UI needs that one call. `lib/history-steps.ts` is the small part of it that is in every page's first load.
- `components/ui/sheet.tsx` is on Base UI's Drawer now. **`side` is a prop of `Sheet`, not of `SheetContent`**, since the drag needs it. `open` is controlled. `finalFocus` takes a ref.
- `lib/small-letters.ts` and `src/proxy.ts` for FRM-9, and `fields/slug.ts` (`nameInAddress()`), which every collection with a name in its address uses in place of Payload's `slugField()`.
- `tests/e2e/pages/moving.e2e.spec.ts` has the cases. Its `WAYS` runs a case by a history step and by a `CloseWatcher`; add an overlay to `OVERLAYS` there.

### What bites

1. **A window's listeners run in the order they came, capture or not** (Chrome; jsdom follows the DOM standard, so a unit test doesn't show it). To hear `popstate` before Next.js's router, a listener has to be there before hydration.
2. **Next.js drops the page change it is at work on when it hears a `popstate`.** So the router never hears of our own steps.
3. `history.go(-1)` takes a few ms. Whatever the router writes to the history meanwhile waits for it. `history.pushState` and `replaceState` are wrapped from the first time something opens in a browser with no `CloseWatcher`. A change of the address while something is open closes it: ticks that are applied live in an open sheet would have to stay out of the address, as the old store's do.
4. Base UI's Drawer makes a `CloseWatcher` by itself, on Android alone. Two for one sheet would let one Back close two things, hence `hasWatcher`.
5. Playwright can ask Chrome to close the newest `CloseWatcher`: press Escape and hide the key from the page. Escape that the page takes (`preventDefault`, as Base UI and Radix do) never reaches a watcher.
6. The template's sheet gives the focus back to its button once its closing animation is over, 300 ms after a page change, so it asks `isFocusOnPage()` first. Base UI's does the same.
7. A folder of `src/app` in square brackets that isn't `[slug]` fails `proxy.test.ts` until it is a name (`NAMES` there) or an id or token (`BEFORE_AN_ID`).
8. A touch from CDP carries its own `timestamp`. Without it a flick on a busy machine is too slow to be one.
9. Every page needs exactly one `h1` in `main`: `moving.e2e.spec.ts` goes through the rows of `pages.ts`. The template's error page has an `h2`, so a page change that ends there says nothing.
10. The menu's code, fetched on a press, weighs about 14 KB more than on Base UI's Dialog (39 KB against 25 for Base UI's part, gzipped).

## Ticket 6: dropped lines and failures

Everything below was run, unless it says otherwise.

### Where things are

- `lib/offline.ts`: `keepPage(say)`, once in each frame (`OfflineLine` in `shell-islands.tsx`, and `providers/Sonner.tsx` for the template). It refuses a link's press while the browser is offline, and stands between Next.js's router and `window.fetch`, so that a page change with no answer never reaches the router's fallback, a full load. `sayOffline()` says the line from anywhere.
- `lib/on-demand.ts`: `isWaiting` for the button's spinner. A part that can't be fetched says the line. A 404 for its file is a release: the page loads once more, and not again until a part has come (`sessionStorage`).
- `lib/send.ts` (`send`, `NoAnswer`) and `lib/answers.ts` (`answerOf` for a server action, `wordsFor`, `reasonOf`). No answer: a failed request, half an answer, 502 to 504, or 30 seconds.
- `components/ui/submit-button.tsx`: `waiting`, `busy`, `off`. It takes a button's classes, and wants no `disabled`.
- `components/feedback/error-state.tsx`, with `error-help.tsx` (hours, drawn by the layout) and `payment-question.tsx`. `lib/error-page.ts` names the tab. `src/app/global-error.tsx` carries its own style.
- `components/layout/no-script.tsx`, in both root layouts. A loader or a grey shape carries `data-loader`.
- `lib/sign-in-first.ts`, `lib/nul-address.ts` (in the proxy), `plugins/withoutNul.ts` (every operation of every collection and setting).

### What bites

1. **`src/app/global-error.tsx` is sent with every page, the admin panel's too, and so is each stylesheet and font it imports.** `global-error.test.tsx` holds its imports.
2. **An error page of a route is in every page's first load.** So the checkout and the pages that follow it have an `error.tsx` of their own for the payment question.
3. A page that fails before its first byte is a 500 with an empty document that scripts fill. With JavaScript off it is blank, and so is a page not found. Next.js has no place for a `<noscript>` there.
4. A `loading.tsx` that was fetched ahead takes the page's place, and the address, before the answer comes. `keepPage` goes back then. It takes every page change for a push: a `router.replace` to a page with a loader would go back too far.
5. `navigator.onLine` is false in Chromium on a machine with no network card but the loopback.
6. Playwright finds no text and no role inside a `<noscript>`.
7. Payload reads the email of `forgot-password` before its `beforeOperation` hook, so a NUL there is refused, not taken out.
8. `Payload`'s `description` of a product is JSON: `like` on it fails. The template's search looks at the title alone.
9. Without `aria-live` on it, an open Base UI dialog hides a `role="status"` from a screen reader.
10. To make a page fail in a test: a page with an Archive block whose `limit` is 1e30 (`errors.e2e.spec.ts`, `failingPage`), or `failOnTheWay` for a page that is drawn ahead.

### Not done, and whose it is

- The template's checkout still lets a guest in. Four old journeys and the `/checkout` row of `pages.ts` hold it to that, so step 10 redirects it, with `signInFirst("/checkout", …)`.
- The template's Add to cart, plus, minus and remove: the shop plugin swallows a lost line, and "Item added to cart." shows all the same. Step 10.
- The template's Form block shows a visitor no field, since only an admin may read `forms`.
- A plain `<a>` to a page of the store, as in the template's written words, is refused only while the browser knows that it is offline.
- `action-state.ts` and `action-failure.tsx` of the old store: step 8, with the first form in the store's design.

## The fixes from the code review

Everything below was run, unless it says otherwise.

- `useFailure()` in `lib/answers.ts` holds what a form says of a lost or refused press, and whether any got no answer. `send()` throws `StoreFault` for a 5xx, and `wordsFor` has words for it. A new form takes both.
- `AuthProvider` stands inside the shop plugin's `EcommerceProvider`, since it tells the plugin of each sign-in and sign-out. The plugin has no way to say that a press on the cart failed: `Cart/useCartPress.ts` looks for the new cart object that only a press that worked leaves.
- `lib/until-answered.ts` asks again every ten seconds until the store answers. A read that failed is no "nobody is signed in".
- `lib/link-press.ts` says which press leaves the page. `offline.ts` and `close-on-back.ts` both listen on the window, and only `stopImmediatePropagation` keeps one from the other.
- `ifLost()` in `offline.ts` gives back what a press took from the page, if its page change is lost. The search form uses it for its word.
- `OWN_LINKS` is in `lib/own-pages.ts`, typed, and `Frame.ownLinks` says which have a page. `own-pages.test.ts` lists the links that wait for a step (`LATER`): take one off as its page comes.
- `WrittenWords` keeps counts, dates, prices and phone numbers whole. Inside a button, wrap it in one `<span>`: a button is a flex row, and each part would be an item of its own.
- Tests: `signIn` and `WAYS_BACK` are in `tests/e2e/fixtures.ts`, `openAbout` in `pages/checks.ts`, and rich text in `tests/stack/rich-text.ts` (not in `tests/helpers`, whose changes skip the speed budget, since the seed uses it).
- The browser tests' store can be served a second time with no database behind it: `errors.e2e.spec.ts`, "a root layout that fails on the server".
- `-g` with an apostrophe matches nothing and says nothing. It cost a run again.
- The preload of `/api/users/me` in the store's layout must keep `crossOrigin="anonymous"` and the very address of the later fetch, or the browser asks twice. A case in `frame.e2e.spec.ts` holds it.

## The browser tests on a real Mac

Everything below was run, unless it says otherwise.

- `openMenu(page)` in `tests/e2e/pages/checks.ts` opens the menu of the store's own frame and gives it once it has slid in. Use it in place of a press and `waitForStillPage`: the helper can't know that something is on its way into the page. A new overlay needs its own `toBeVisible()` first.
- Base UI puts what opens in the page with `data-starting-style`, at the place it starts from, and nothing moves until the next frame. `document.getAnimations()` is empty then. `waitForStillPage` waits for the mark to go, and for `data-ending-style`.
- The words for a lost press stand for 4 s (the template's toast, one element that is changed in place) or 6 s (the store's own line). A second press has to wait until they are gone, or it reads the words of the first.
- Take a route away with `page.unrouteAll({ behavior: "wait" })`. `page.unroute()` while a handler is in `route.fetch()` fails the case with "Route is already handled!".
- The sandbox takes a variable of your shell out of Playwright's workers, so `process.env.X` in a spec is undefined.
- Payload's form: `useFormSubmitted()` is true after a refused save, and `useAllFormFields()` gives the fields a render later than that, so read them from `useWatchForm()`. `plugins/keepReasons.ts` puts `components/feedback/refused-reasons.tsx` into the form of every collection and setting, by Payload's slot `beforeDocumentControls`. A new collection gets it by itself. After a new admin component: `pnpm generate:importmap`.
- After a refused save Payload greys Save until something on the form changes. It still warns before the page is left (read in `ui/dist/elements/LeaveWithoutSaving/index.js`).
- The admin panel's cases run one after the other: they share the settings, and a category deleted by one fails another's save of the footer that links to it (a 500 for an open form, a 400 after a reload). A new case that saves a setting joins that file.
- Base UI's Drawer loses a flick whose whole way arrives in one `touchmove`, as when the page is busy for 0.1 s: it counts from the first move and not from the touch. Nothing in the store mends it.

## Whose cart the page holds (on `claude/cart-at-sign-in`)

Everything below was run, unless it says otherwise.

- `providers/Auth/useShopOf.ts` keeps what the shop plugin holds that of whoever is signed in. `whose-cart.e2e.spec.ts` holds back each answer in turn. `useAuth().readShopAgain` is the way to read the plugin's cart and addresses again: never call the plugin's `onLogin` from a page.
- The plugin's `onLogin` hands over the cart that it had read when React made that `onLogin`, and drops the cart's secret (state and `localStorage`) before the store has the cart. Called again with the same cart in hand, it merges the cart into itself, which doubles it and deletes it.
- The plugin takes each answer whenever it comes, also after `onLogout`: the stored cart, the addresses, who is signed in. Its `getAddresses` leaves the old addresses standing when the new account has none.
- `secret` can't be written over the API (the field's own access), so the plugin's `secret: null` at a handover does nothing. `cartsCollectionOverride` in `plugins/index.ts` clears it.
- `user.cart.docs[0]`, the cart that the plugin takes for the account's, is the newest one.
- The page's carts carry `customer` now (`cartsFetchQuery.select`). A guest's has none.
- An effect of `AuthProvider` runs before the plugin's effect of the same render, so `localStorage` is still the old one there. After one `await` it is the new one.
- Step 10 (BAG-13) says that two carts are never joined. Until then an account with a cart takes the guest's products into it, as the plugin does.
- Left on `main` too: one lost read of the stored cart at a page load, and the browser forgets a guest's cart. A tab left open shows the cart of a shopper who signed out in another tab.
