# What tickets 4 to 6 left to build with, and what bites

For whoever builds the next steps. "FRM-9" and the like are rules of [step 1](../spec/01-store-frame.md). Everything here was run, unless it says otherwise.

## Parts to build with

Take these before you draw a part of your own. Each file says at its top what it is.

| What you need                        | Where it is                                                                                                                                                                                                                               |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The page's column, and its frame     | `pageContainer` and `pageFrame` in `lib/layout.ts`. A band of cloth crosses the screen, so each part of a page takes the column by itself.                                                                                                |
| A sheet of one centred thing         | `centredSheet` there. The sheet for a job or a form, and the card, come with the first step that draws them: `shadow-rest`, `rounded-md md:rounded-lg`, and an edge by `forced-colors:border`.                                            |
| A phone's side padding in large text | `phoneInset4`, `phoneInset6` and `phoneInset8`: they grow with the screen and not with the text (FRM-72).                                                                                                                                 |
| A button, or a link drawn as one     | `buttonVariants()` in `ui/button-variants.ts`, with `formButton`, `rowButton`, `pillLink`, `stepButton` and the two of the full-screen photograph.                                                                                        |
| A button that waits                  | `WaitingButton`, or `SubmitButton` in a form. It keeps its width and its focus, and wants no `disabled`.                                                                                                                                  |
| A link                               | `StoreLink`, and `WrittenLink` for an address that the store owner typed. `textLink` is the look of one in a sentence.                                                                                                                    |
| Words from the admin panel           | `WrittenWords`, `WrittenHeading` and `Prose`. They turn the marks curly, and keep counts, prices and phone numbers whole. Inside a button, wrap them in one `<span>`, since a button is a row of boxes.                                   |
| An icon                              | `icons/drawn.tsx`, for all that the server draws. Lucide's own part is a script wherever it is drawn: one icon of it costs every page 1 KB. Only code that comes at a press takes `lucide-react`, and a test holds that.                  |
| A photograph                         | `PagePhotograph`, and the class `hairline`.                                                                                                                                                                                               |
| A notice, a loader, an error page    | `ui/notice.tsx`, `feedback/page-loader.tsx`, and `feedback/error-state.tsx` with its sheet.                                                                                                                                               |
| Something that opens over the page   | `ui/sheet.tsx`. Its code comes at a press by `useOnDemand`, which says whether a key was pressed: give that to `isByKey`, and the sheet is there at once. A dialog or a menu needs `useCloseOnBack` and `useIgnoreSecondPress` by itself. |
| What a form says                     | `useFailure` and `wordsFor` in `lib/answers.ts`, `send` in `lib/send.ts`, the rules in `forms/rules.ts`, `FormItem` round a field, and `Message`, which has to be drawn before it has words.                                              |

`theme.css` has the states as variants: `answer:` under a pointer and a press alike, `over:` a pointer alone, `pressed:`, `off:`, `on-khadi:` and `worded:`. Its utilities `press`, `press-icon`, `leans`, `hairline`, `focus-inset` and `label-in` hold the movements.

## The design

- `DESIGN.md` is the one source of values. Change its front matter first, then `theme.css`, then run `pnpm cn:tables`: tests hold all three together. The lint names the store's own class for each of Tailwind's that `theme.css` takes away. The lint reads every file of `src/components` and `src/lib` but the template's, which `scripts/template.mjs` names one by one: take a part off it when you write it anew. The same list keeps the template's files from the strict types.
- To put a page beside its drawing: read the drawing's file from the canvas ([design.md](../spec/design.md)), serve it from a folder outside the repo, and take both pictures with Playwright at the drawing's size and two pixels a point. Look at them side by side, and read each value from the drawing's styles. `about.e2e.spec.ts` and `errors.e2e.spec.ts` hold the drawings' numbers that way. No drawing and no picture of one goes into Git.
- The space between the drawn widths is nobody's drawing. Compare at 768 and 1,024 px too: what stands one under another shares its edges (FRM-62).
- A box marked `@container` has no width of its own. Inside a flex row its words collapse to one letter a line.
- In forced colours a button marked `aria-disabled` isn't greyed by the browser, as a `disabled` one is. `theme.css` does it.
- `images.qualities` is 75, 90 and 100, and the store's photographs take 75. At 90 About's took 2.8 s to paint on the slow phone, over the 2 s bar.

## The frame and its pages

- `src/app/(store)/layout.tsx` reads `readFrame()` once, and hands it to the bar, the header, the menu and the footer. A label, a column and a sentence are curly from there.
- **A page that moves to `(store)`** goes on the list of `lib/store-pages.ts`, and a page that code draws on those of `lib/own-pages.ts`. `own-pages.test.ts` fails until they do, and lists the links that wait for a step (`LATER`): take one off as its page comes. A link to a page of the template's is never fetched ahead, or its two typefaces would come with it.
- **There is no `loading.tsx` in `(store)` yet.** Step 3 adds it with the second page. With one, an address that names nothing answers 200 when its page is drawn at each request (FRM-31), and a page's words wait behind the loader for a browser without JavaScript. Try then what no page of the frame could show: two waits at once, Back from a loader, and a lost Back.
- `(store)` has no `not-found.tsx` (FRM-10, issue 13), so an unpublished page is a real 404 with Next.js's own words.
- At Back a browser takes whatever answer it kept, unless the answer says `no-store`. Payload's API says nothing, so `next.config.ts` says it for `/api/users/me`. An answer about the shopper that a later page reads in the browser wants the same.
- A new list or setting takes the hooks of `hooks/redrawFrame.ts`, or shoppers see its old words for up to a day. `redrawFrame.test.ts` fails until it has them, or a reason to need none.
- A new list that a link may lead to needs its address in `lib/link-address.ts`, and what is for sale in it in `lib/data/frame.ts`. TypeScript names both. Once its pages are there, `pagesAmong` in the same file has to know them too, which nothing names: until then it leaves the link out.
- A hook that calls `revalidatePath` throws outside Next.js. A script or a test that saves the Header, the Footer, Business details, a page or a category, or changes or deletes a photograph, passes `context: { disableRevalidate: true }`.
- Every script of the frame counts on every page. `/about` loads 154.2 KB of its 155: `node tests/lhci/first-load.mjs` says so after a build. Keep looks in CSS and on the server, and hand icons to an island as props. An error page of a route and `global-error.tsx` are in every page's first load too.
- `global-error.tsx` carries its own style, since each stylesheet and typeface that it imports would be sent with every page, the admin panel's too. `global-error.test.tsx` holds its imports and its values.
- Next.js serves a `favicon.ico` of `src/app` from its top folder alone, so the store's is `public/favicon.ico`.

## Moving between pages, and the line

- `lib/offline.ts` stands between Next.js's router and `window.fetch`, once in each frame. It gives a wait ten seconds, goes back over the loaders of pages that never came, and says what didn't come. A form or a button that changes the page by itself calls `ifLost` first, to give back what its press took and to press it again, and `refuse` in place of the change while the browser is offline. It takes each page change for a new step in the history, so a `router.replace` to a page with a loader would go back too far.
- **The router asks for no part of a page again at Back, nor for one that the next page shares.** What it asked for and never got stays empty: a folder of the address, the page itself, or after a lost `router.refresh()` the frame of every page. `lib/router-parts.ts` follows which are missing, by the tree in the request's `next-router-state-tree` and the one in `history.state`. Back to a page that lacks one loads it whole, as does a link while the frame is missing. Before a press starts another page, `letGo` has the router forget the one that is on its way, or the new page would stand in the parts of the old one.
- `components/layout/page-change.tsx` gives the focus to `<main>` after a page change, and reads the page's one `h1` out. A page is its path and its `category`: when step 4 gives a category an address of its own, take `category` and the `<Suspense>` round it out.
- **Chrome calls the window's listeners in the order they came**, capture or not. jsdom calls those that capture first, as the DOM standard has it and as Safari should, which nobody has tried yet. So nothing listens to `popstate` in the capture phase, and whatever has to hear it before the router is there before hydration (`lib/history-steps.ts`).
- Next.js drops the page change that it is at work on when it hears a `popstate`.
- Base UI's Drawer makes a `CloseWatcher` by itself, on Android alone. Two for one sheet would let one Back close two things, hence `hasWatcher`.
- A change of the address closes what is open. So what a shopper ticks in an open sheet stays out of the address until the sheet is closed.
- A page that fails before its first byte is a 500 with an empty document that scripts fill, and so is a page not found. With JavaScript off both are blank, since Next.js has no place for a `<noscript>` there.
- Without an `aria-live` of its own, a `role="status"` is hidden from a screen reader by an open Base UI dialog.

## The shop plugin, until its steps

- `AuthProvider` stands inside the plugin's `EcommerceProvider`, and `providers/Auth/useShopOf.ts` keeps what the plugin holds that of whoever is signed in. Read the cart and the addresses again by `useAuth().readShopAgain`, and never by the plugin's `onLogin`: with the cart in hand that merges the cart into itself, which doubles it and deletes it.
- The plugin ends every press on the cart alike. `Cart/useCartPress.ts` looks for the new cart object that only a press that worked leaves.
- It takes each answer whenever it comes, also after `onLogout`. One lost read of the stored cart at a page load, and it forgets a guest's cart.
- What the store asks of a cart besides the plugin is in `collections/Carts`. Nobody but an admin names another's account as its owner. A product or an option that is deleted or in the trash goes out of it before the plugin looks up its price, or the whole cart would be refused. `secret` can't be written over the API, so it is cleared there at a handover. `user.cart.docs[0]`, the newest cart, is the one that the plugin takes for the account's.
- Payload reads a document, and then writes the whole of it back, so of two changes at one moment the first is lost. A cart takes one at a time (`oneAtATime` there), by a lock on its row for as long as the change runs, and one that waits for three seconds is refused. Two presses that add, or a press while the plugin's merge runs, can still lose a product, since the plugin reads the cart before that: BAG-1 to BAG-4, step 10.
- A refusal to give a guest's cart to an account says nothing of the cart. `useShopOf.ts` asks whether it is still a guest's before it lets go of it, and tries again in ten seconds while it is.
- Step 10 (BAG-13) has rules of its own for two carts. Until then an account with a cart takes the guest's products into it, as the plugin does.
- The template's checkout still lets a guest in. Four journeys and the `/checkout` row of `pages.ts` hold it to that, so step 10 redirects it with `signInFirst("/checkout", …)`.

## Types

- Every strict flag is on. The one that surprises most is `exactOptionalPropertyTypes`: a part with `side?: Side` takes no `side={undefined}`, so write `side?: Side | undefined` where a caller may hand one on, or pass the values through `defined()` of `lib/defined.ts` for a part of somebody else's.
- A new setting goes on the list in `environment.d.ts`, or its name after a dot is a type error.
- A hook of Payload's gives back nothing where it changes nothing. Name the document in its type, such as `CollectionAfterChangeHook<Page>`, or it is an `any`.
- `expect(answer).toBeOK()` of Playwright gives a promise. Without an `await` its failure comes late, and may land on another step or another case. The lint asks for it now.

## Payload

- A change keeps one of the ten connections to the database until it is saved. A hook that asks Payload for something without its own `req` takes a second one meanwhile, and ten such changes at one moment wait for each other. So pass `req`. A question that gets no connection in five seconds fails (`payload.config.ts`).
- In the live preview Payload gives each page that a link leads to by its newest draft. `readPage` puts the published one's address and state back, so judge a link by what it gives.
- `plugins/keepReasons.ts` puts `refused-reasons.tsx` into the form of every collection and setting, so a refused field keeps its reason. In such a part read the fields from `useWatchForm()`, since `useAllFormFields()` gives them a render late. After a new admin component, run `pnpm generate:importmap`, and after a new field, `pnpm generate:types`: `payload.config.test.ts` fails until both files are what Payload writes.
- After a refused save Payload greys Save until something on the form changes.
- Every collection with a name in its address uses `nameInAddress()` in place of Payload's `slugField()`. A folder of `src/app` in square brackets that isn't `[slug]` fails `proxy.test.ts` until it is a name there, or an id.
- A product's `description` is JSON, so `like` on it fails. The template's search looks at the title alone.
- Payload reads the email of `forgot-password` before its `beforeOperation` hook, so a NUL there is refused and not taken out.

## Tests

- **One slow job at a time.** `test:int`, `test:e2e`, `test:speed` and a store that you serve yourself share their ports and one Postgres, and two at once stop each other or read each other's store. Builders side by side need a lock of their own: the sessions so far used a script outside the repo that waits for a folder. Before a script signs in or saves anything at port 3100, check which folder its store runs from.
- To run cases again and again, serve one build and point Playwright at it with a config that has no `webServer`. A whole `pnpm test:e2e` builds the store each time.
- `-g` takes a name without its apostrophe. With one it matches nothing and says nothing.
- `expectKnownFaults` holds a page in the store's frame to `storeFaultsOf` too: targets of 44 px, and at 100% and 200% no broken word, no line out of its box and no sideways scroll. It enlarges the page's text, so anything read after it is at 200%.
- `openAbout`, `openMenu`, `listen`, `heard` and `enlargeText` are in `tests/e2e/pages/checks.ts`, and `signIn` and `WAYS_BACK` in `tests/e2e/fixtures.ts`. `full-header.ts` puts the header's whole row together, with the buttons that later steps bring. Rich text is in `tests/stack/rich-text.ts`, and a product in `tests/stack/product.ts`: a field that each product must have is written there alone.
- What opens is in the page for a frame before it moves. Wait for it by its own `toBeVisible()`, and then `waitForStillPage`, which can't know that something is coming. For 0.4 s after it opens, a press does nothing and a key does, but for Enter and Space where a key opened it.
- Before code is there to lead somewhere, a case can put a part into About by its own markup, as `finish.e2e.spec.ts` does with the loader.
- Take a route away with `page.unrouteAll({ behavior: "wait" })`. `page.unroute()` fails the case while a handler is still at work.
- `page.clock.fastForward(10_500)` ends a wait of ten seconds at once, but for a request that is given up by `AbortSignal.timeout`, as a form's is.
- Playwright asks Chrome to close the newest `CloseWatcher` by Escape, hidden from the page. An Escape that the page takes never reaches one.
- Playwright finds no text and no role inside a `<noscript>`.
- `navigator.onLine` is false in Chromium on a machine with no network card but the loopback.
- A touch from CDP carries its own `timestamp`. Without it a flick on a busy machine is too slow to be one.
- The sandbox takes a variable of your shell out of Playwright's workers, so `process.env.X` in a spec is undefined.
- To make a page fail: an Archive block whose `limit` is 1e30 (`failingPage` in `errors.e2e.spec.ts`), or `failOnTheWay` for a page that is drawn ahead. `/shop?category=none` fails in its own place, with no page load, when the router goes there.
- Playwright switches off the browser's memory of whole pages, which Back restores as they were left. `account-link.test.tsx` sends the `pageshow` of one by hand. A route switches off what the browser keeps of answers too, and every case has one from `fixtures.ts`. A case about Back and what was kept opens a context of its own, by `browser.newContext()`.
- `tests/int/call.ts` asks Payload's own API for something, as a browser does, with no store running.
- The admin panel's cases run one after the other, since they share the settings. A new case that saves a setting joins that file.
