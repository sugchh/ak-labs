# Two frames stand side by side until the template is gone

The store's pages replace the template's one step at a time, and a page is in one of two frames meanwhile. The store's own is a group of routes with a root layout, a stylesheet and typefaces of its own, `src/app/(store)`. The template's keeps its own in `src/app/(app)`. A step moves a page by moving its folder, and a link from one frame to the other loads the whole page.

## Considered options

- **One root layout that draws either frame.** Every page would load both stylesheets and both sets of typefaces, against FRM-44, and the template's hides its page until a script has run.
- **Keep the template's frame until every page is ported.** The header, the menu and the footer would meet no shopper before the end, and every step's pages would be tested in a frame that they won't have.

## Consequences

- Between the frames the browser shows no loader of the store's, and the focus starts at the page's top.
- A link of the store's fetches a page ahead only within its own frame, so a list names the pages that are in it, and a test holds the list to the folder.
- What both frames share, such as the last error page and the words for a browser without JavaScript, can lean on neither one's stylesheet.
- When the template's last page goes, so do its frame, that list and the store's own link.
