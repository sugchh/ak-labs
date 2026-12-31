import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from "payload"

import { revalidatePath, revalidateTag } from "next/cache"

// The header, the menu and the footer are part of each page that Next.js has drawn, so a page shows a
// change to them only once it is drawn again. The next visit to each page draws it.
function redraw() {
  revalidatePath("/(store)", "layout")
}

/** After a change to one of the frame's settings. */
export const redrawFrame: GlobalAfterChangeHook = ({ doc, global, req: { context } }) => {
  if (!context.disableRevalidate) {
    redraw()
    // The pages with the template's frame keep the setting under this name (utilities/getGlobals.ts).
    revalidateTag(`global_${global.slug}`, { expire: 0 })
  }
  return doc
}

/** After a change to a page or a category that moves it, shows it or hides it: a link follows it. */
export const redrawLinks: CollectionAfterChangeHook = ({ doc, previousDoc, req: { context } }) => {
  const isMoved = doc.slug !== previousDoc?.slug || doc._status !== previousDoc?._status
  if (isMoved && !context.disableRevalidate) redraw()
  return doc
}

/** After a page or a category is deleted. */
export const redrawLinksWithout: CollectionAfterDeleteHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) redraw()
  return doc
}
