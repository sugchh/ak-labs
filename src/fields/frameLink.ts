import { link } from "./link"

// A craft joins the list at step 2, which makes the crafts' collection: Payload refuses a name that no
// collection has.
/** A link of the store's frame: the header's, the menu's or the footer's. */
export const frameLink = () => link({ appearances: false, relationTo: ["pages", "categories"] })
