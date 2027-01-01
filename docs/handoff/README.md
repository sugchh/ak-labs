# Handoff, 1 January 2027

Where the work on tickets #4, #5 and #6 stands, for a session that knows nothing of the earlier ones. **Delete this folder before `payload-port` goes into `main`**, once nothing in it is open.

## Where the work stands

`payload-port` holds tickets #4, #5 and #6, built to the store owner's canvas, with the fix for the cart at a quick sign-in and every finding of its reviews fixed. Every check passed on the store owner's Mac. It is **not pushed yet**, and there is no pull request. No other ticket is started.

The older branches are all in it, and are done with: `claude/sharp-wozniak-cuuytr`, `claude/cart-at-sign-in`, `ticket-4-about`, `ticket-4-frame`, `ticket-5`, `ticket-6` and `review-fixes`.

- [notes.md](notes.md) says which parts and classes are there to build with, and what trips people up. Read it before the next ticket.
- [review-fixes.md](review-fixes.md) says what the fixes of the last review left open, and what may surprise you in them.
- "Left for later steps", at the end of [step 1](../spec/01-store-frame.md), lists what each later step still owes.

## What is open

1. **The push.** `AGENTS.md` says what comes next: `payload-port` goes to GitHub with a draft pull request to `main`, so that the whole check runs there. The store owner says when.
2. **Closing #4, #5 and #6.** They are open on GitHub. Closing #4 unblocks #7 and others, which build on this code.
3. **The choices below**, which the store owner hasn't answered yet.
4. **Two pages of the template paint a little late.** On the slow phone `/logout` takes 4,540 ms against its row of 4,400, and `/orders/1` 5,020 ms against 5,000. On `main` they take 4,340 and 4,910. The speed test warns of it, and fails only past the row and a quarter. Both show their words once their scripts have run, and each page of the template's frame loads 9 KB more script than on `main`, in one or two more files. It was so before the design came: most of it is the code for dropped lines, forms and Back. No cheap mend was found, and steps 8 and 12 replace both pages.

Known and left alone: a flick can fail to close the menu when a phone is busy for a tenth of a second (Base UI), saving the footer's settings gives a server error when a category it links to was deleted meanwhile, and the template's checkout takes away what it says of a lost or refused press when the page reads the cart again as it loads, though nothing in the cart changed (steps 10 and 11 replace it).

Known in the Stripe checkout, and left until step 11 takes it away (PAY-1 of [step 11](../spec/11-razorpay.md)). Mend both first if the store is to take money before then.

- After one "Go to payment", the same cart can't start another payment. The plugin copies the cart's row numbers into its record of the payment, and the database refuses the second copy.
- A guest whose bank sends them back to `/checkout/confirm-order` pays and gets no order. That page doesn't send the guest's email, the store refuses without it, and the page says "Confirming Order" for ever.

**Nobody has opened the store in Safari or on a real iPhone.** The tests stand in for a browser without `CloseWatcher` by taking it out of Chrome, and for the order in which Safari calls its listeners by jsdom. FRM-24 asks for ten minutes on a real one before launch.

### For the store owner to look at

Each is built as said here, and easy to change.

- The menu slides in over 0.36 s and out over 0.24 s, as FRM-54 says. Its live part has 0.32 and 0.2 s.
- The message "You're offline." stays until a press or a page change. It went after 6 s.
- A page that got no answer says "That page didn't open. Check your connection and try again." No drawing has these words.
- With JavaScript off, the drawn sheet comes first and the page's own words stay after it.
- On a laptop, the offline message, the page that couldn't load at all and the sheet for JavaScript off follow their nearest drawings, since they have none of their own.
- "Try again" on an error page is wider than drawn on a laptop, so that it keeps its width while it says "Trying again".
- From 768 to 1,023 px, About's photographs are as wide as the page's column. They have no drawing there.
- The space over the footer is each page's own, as drawn: 72 px on About, and 48 px below 1,024 px.

## What the store owner decided

- The store follows the canvas ([design.md](../spec/design.md)), and not the old store's look.
- `/about` alone opens in the store's own frame. Every other page keeps the template's look until its own step.
- About is called "About the stall". It gets its drawing now, and its statement is "Photographed as it is".
- The business details that the live site shows may stand in this public repo. Anything else about the business, its customers or its suppliers may not. Ask before step 7 whether the grievance officer's own phone and email go in.
- The repo is public, so no drawing and no picture of the canvas goes into Git.

## Running the checks in a cloud container

- `pnpm check` stops at one case that fails only as root: `docker-mirror.test.mjs`, "settings that can't be read stop the script". Run the rest by hand: `pnpm test:hooks && pnpm build:check && node tests/lhci/first-load.mjs`.
- `test:int`, `test:e2e` and `test:speed` need Docker, which isn't running at first: start `dockerd` for the run, and stop it afterwards.
- Playwright may want a newer Chromium than the container has. A folder with a link from the wanted revision's name to the installed one, named in `PLAYWRIGHT_BROWSERS_PATH`, was enough.
- The old store, the baseline of the spec, is the old store's own private repo at `a6b73be7`. A new session needs access to it from the next ticket on.
