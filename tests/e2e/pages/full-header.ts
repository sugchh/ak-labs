import type { Page } from "../fixtures"

/**
 * Puts the header's row together as the finished store has it (FRM-74): the search, Help, the account, the
 * wishlist and the bag, and from 1,024 px the search field. Until their pages exist the row holds the
 * account's link alone, so each stands in as a copy of that one, with its own name and word.
 */
export async function fillHeader(page: Page) {
  await page
    .getByRole("banner")
    .getByRole("link", { name: "Sign in" })
    .evaluate((account) => {
      const standIn = (name: string, shownAt = "") => {
        const link = account.cloneNode(true) as HTMLElement
        link.setAttribute("aria-label", name)
        link.lastElementChild!.textContent = name
        link.className += ` ${shownAt}`
        return link
      }
      account.before(standIn("Search", "lg:hidden"), standIn("Help", "max-md:hidden"))
      account.after(standIn("Wishlist"), standIn("Bag"))
      const field = Object.assign(document.createElement("div"), {
        className: "hidden lg:block lg:grow lg:basis-60",
      })
      field.append(document.createElement("input"))
      account.parentElement!.before(field)
    })
}

/** The names of the header's icons, in their order, at a width of the screen. */
export const iconsAt = (width: number) => [
  ...(width < 1024 ? ["Search"] : []),
  ...(width >= 768 ? ["Help"] : []),
  "Sign in",
  "Wishlist",
  "Bag",
]
