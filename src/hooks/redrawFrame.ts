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

/**
 * After a change to a page, a category, a product or one of its options, any of which can bring a link or
 * take it away. A draft's own saves change nothing that a visitor sees: the admin panel names them in the
 * address, but for the first, which it makes while it draws the form of a new document. Next.js refuses to
 * have a page drawn again from there, and the form would stay empty.
 */
export const redrawLinks: CollectionAfterChangeHook = ({
  doc,
  operation,
  req: { context, query },
}) => {
  const isDraftsOwn =
    doc._status === "draft" && (operation === "create" || String(query?.draft) === "true")
  if (!isDraftsOwn && !context.disableRevalidate) redraw()
  return doc
}

/** After one of them is deleted. */
export const redrawLinksWithout: CollectionAfterDeleteHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) redraw()
  return doc
}
