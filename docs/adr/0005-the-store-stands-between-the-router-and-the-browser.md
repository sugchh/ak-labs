# The store stands between Next.js's router and the browser, for a cut line and for Back

Two rules of [step 1](../spec/01-store-frame.md) ask for what the router doesn't do. A press that finds the line cut leaves the page as it is and says so (FRM-11), and the router hands an address that gets no answer to the browser, whose own error page takes the store's place. A phone's Back closes what is open before it leaves the page (FRM-8), and a browser without `CloseWatcher`, such as Safari on an iPhone, tells a page of Back only through its history.

So, for as long as a frame stands, the store wraps `window.fetch`, and holds back a page change that got no answer (`src/lib/offline.ts`). Chrome tells a `CloseWatcher` of Back. In a browser without one, each thing that opens adds a step to the history, and from the first of them the store wraps `history.pushState` and `replaceState` too, so that no step is left behind (`src/lib/close-on-back.ts`).

Holding an answer back has a price. The router draws a page from parts, one for each folder of its address and one for the page itself. It keeps each part that it asked for, answered or not. At Back it takes a part as it kept it, and so it does for the next page in the same folder, so a page that stands in a part that never came would never show. So the store follows which parts are missing (`src/lib/router-parts.ts`). When Back leads to a page with a missing part, or the frame itself is missing, as after a second try that was lost, the browser loads the next page whole. The store asks first whether its server is there, since the browser's own error page would take the store's place otherwise.

## Considered options

- **Next.js's own switch for a cut line, `experimental.useOffline`.** It keeps each press waiting for as long as the line is gone, a form's too, and then sends it by itself. A shopper should hear at once, and nothing should be sent that they no longer watch.
- **Steps in the history for every browser.** It would be one way in place of two, but each step writes to a history that the router takes for its own. Where the browser has a `CloseWatcher`, the store leaves that history alone.
- **Remember the addresses that were lost**, and load those alone whole. Two pages share the folder that they stand in, so a lost page takes others with it: after one product was lost, Back to another showed nothing.

## Consequences

- Both lean on what Next.js doesn't promise: the headers of its requests, the tree of a page's parts that it sends in one of them, and what it keeps in the history. An upgrade of Next.js can break them, and only the browser tests would show it.
- A change of the address while something is open closes it. So what a shopper ticks in an open sheet stays out of the address until the sheet is closed.
- The small part that hears of Back before the router does is in the first load of every page.
- Once Next.js can say at once that a press was lost, the first wrap goes. Once Safari has `CloseWatcher`, the steps in the history go.
