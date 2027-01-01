import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  TypeWithID,
} from "payload"

import { revalidatePath, revalidateTag } from "next/cache"

/**
 * Has each page drawn again at its next visit, since the header, the menu and the footer are part of it. The
 * pages with the template's frame keep each of these settings too, with what its links lead to, under a name of
 * its own (utilities/getGlobals.ts).
 */
function redraw(settings: readonly string[] = ["header", "footer"]) {
  revalidatePath("/(store)", "layout")
  for (const slug of settings) revalidateTag(`global_${slug}`, { expire: 0 })
}

/** A document of a list that may keep drafts. */
type Kept = TypeWithID & { _status?: "draft" | "published" | null }

/** After a change to one of the frame's settings. */
export const redrawFrame: GlobalAfterChangeHook = ({ global, req: { context } }) => {
  if (!context["disableRevalidate"]) redraw([global.slug])
}

/**
 * After a change to a page, a category, a product or one of its options, any of which can bring a link or
 * take it away. A draft's own saves change nothing that a visitor sees: the admin panel names them in the
 * address, but for the first, which it makes while it draws the form of a new document. Next.js refuses to
 * have a page drawn again from there, and the form would stay empty.
 */
export const redrawLinks: CollectionAfterChangeHook<Kept> = ({
  doc,
  operation,
  req: { context, query },
}) => {
  const isDraftsOwn =
    doc._status === "draft" && (operation === "create" || String(query?.["draft"]) === "true")
  if (!isDraftsOwn && !context["disableRevalidate"]) redraw()
}

/** After one of them is deleted. */
export const redrawLinksWithout: CollectionAfterDeleteHook = ({ req: { context } }) => {
  if (!context["disableRevalidate"]) redraw()
}

/** Any page may show a photograph, in either frame, and none says which, so each is drawn again. */
const redrawAll = () => revalidatePath("/", "layout")

/** After a photograph, its file or its description is changed. No page shows one that is new. */
export const redrawPhotograph: CollectionAfterChangeHook = ({ operation, req: { context } }) => {
  if (operation === "update" && !context["disableRevalidate"]) redrawAll()
}

/** After one is deleted. */
export const redrawWithoutPhotograph: CollectionAfterDeleteHook = ({ req: { context } }) => {
  if (!context["disableRevalidate"]) redrawAll()
}
