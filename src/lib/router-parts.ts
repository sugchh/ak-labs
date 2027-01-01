// What Next.js's router still waits for. It draws a page from parts: one for each folder of its address, and
// one for the page itself. It keeps each part, for Back and for the next page that stands in the same folder,
// and a request names those that it brings. A part whose answer never came stays empty for ever, since the
// router asks for none a second time, and a page that holds one never shows.

/** A part of a page, with the parts inside it. In a request, `mark` stands on the highest one that it brings. */
type Part = readonly [
  folder: string | readonly unknown[],
  inside: Readonly<Record<string, Part>>,
  unused?: unknown,
  mark?: string | null,
  ...rest: unknown[],
]

/** The part that every page stands in: the store's frame. */
const FRAME = "/"

/** The names of a page's parts, from the frame to the page itself, and whether a request brings each. */
function namesOf(
  [folder, inside, , mark]: Part,
  address: string,
  above = "",
  isInside = false
): { name: string; isBrought: boolean }[] {
  const isBrought = isInside || mark === "refetch"
  // One folder holds a page for each filter and each sort, so a page is its address. A folder whose name is
  // in the address is a list, and what follows its first three words is the browser's own.
  const name = folder === "__PAGE__" ? address : `${above}/${[folder].flat().slice(0, 3)}`
  return [
    { name, isBrought },
    ...Object.values(inside).flatMap((part) => namesOf(part, address, name, isBrought)),
  ]
}

/** Follows which parts the router has asked for and hasn't got. Each address is without its hash. */
export function followParts() {
  /** Each of them, with the last request that was to bring it. */
  const missing = new Map<string, object>()
  const isMissing = ({ name }: { name: string }) => missing.has(name)
  return {
    /** Notes what a request of the router is to bring. */
    ask(headers: Headers, address: string) {
      const tree = headers.get("next-router-state-tree")
      const names = tree ? namesOf(JSON.parse(decodeURIComponent(tree)) as Part, address) : []
      const canShow = !names.some((part) => !part.isBrought && isMissing(part))
      const request = {}
      const brought = names.filter(({ isBrought }) => isBrought)
      for (const { name } of brought) missing.set(name, request)
      return {
        /** Whether its page shows once it is answered, and stands in no part that is missing itself. */
        canShow,
        /** Notes that the whole answer is there. */
        end() {
          for (const { name } of brought) if (missing.get(name) === request) missing.delete(name)
        },
      }
    },
    /** Whether the frame is missing, and with it every page that the router could draw next. */
    isFrameMissing: () => missing.has(FRAME),
    /** Whether the page where the browser stands in its history can't show. */
    isPageMissing(address: string) {
      const state = history.state as Record<string, { tree?: Part } | undefined> | null
      const tree = state?.__PRIVATE_NEXTJS_INTERNALS_TREE?.tree
      return tree ? namesOf(tree, address).some(isMissing) : false
    },
  }
}
