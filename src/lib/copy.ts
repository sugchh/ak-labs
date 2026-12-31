/**
 * The search page's name: its h1 and its title before a search, and the label of every search
 * field.
 */
export const SEARCH_THE_STALL = "Search the stall"

/** What a search finds: the placeholder of the header's search field. */
export const SEARCH_HINT = "Search pieces, crafts or districts"

/** When someone answers, in the menu and under an error page: `hours` as Business details has them. */
export const answerHours = (hours: string) => `We answer from ${hours}.`

/** A count of pieces, on one line wherever it stands: "1 piece", "24 pieces". */
export function pieces(count: number): string {
  return `${count}\u00a0${count === 1 ? "piece" : "pieces"}`
}
