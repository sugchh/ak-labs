// What Next.js's router still waits for. It draws a page from parts: one for each folder of its address, and
// one for the page itself. It keeps each part, for Back and for the next page that stands in the same folder,
// and a request names those that it brings. A part whose answer never came stays empty for ever: at Back the
// router takes it as it is, and so it does when the next page stands in the same part. Such a page never shows.

/** A part of a page, with the parts inside it. In a request, `mark` stands on the highest one that it brings. */
type Part = readonly [
  folder: string | readonly unknown[],
  inside: Readonly<Record<string, Part>>,
  unused?: unknown,
  mark?: string | null,
  ...rest: unknown[],
]

/** The names of a page's parts, from the frame to the page itself, and whether a request brings each. */
function namesOf(
  [folder, inside, , mark]: Part,
  address: string,
  above = "",
  isInside = false
): (readonly [name: string, isBrought: boolean])[] {
  const isBrought = isInside || mark === "refetch"
  // One folder holds a page for each filter and each sort, so a page is its address. A folder whose name is
  // in the address is a list, and what follows its first three words is the browser's own.
  const name = folder === "__PAGE__" ? address : `${above}/${[folder].flat().slice(0, 3).join()}`
  return [
    [name, isBrought],
    ...Object.values(inside).flatMap((part) => namesOf(part, address, name, isBrought)),
  ]
}

/** Each part that the router has asked for and hasn't got, with what ends the last request for it. */
const missing = new Map<string, () => void>()

/**
 * Notes what a request of the router is to bring for the page at `address`, which is without its hash. It gives
 * what to call once the whole answer is there, or nothing when the page can't show by then: it stands in a part
 * that is missing, and that this request doesn't bring.
 */
export function askParts(headers: Headers, address: string): (() => void) | undefined {
  const tree = headers.get("next-router-state-tree")
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Next.js writes it, and offline.test.ts and line.e2e.spec.ts would notice another shape
  const names = tree ? namesOf(JSON.parse(decodeURIComponent(tree)) as Part, address) : []
  const canShow = names.every(([name, isBrought]) => isBrought || !missing.has(name))
  const end = () => {
    for (const [name] of names) if (missing.get(name) === end) missing.delete(name)
  }
  for (const [name, isBrought] of names) if (isBrought) missing.set(name, end)
  return canShow ? end : undefined
}

/** Whether the frame is missing, which every page stands in, and so every page that the router could draw. */
export const isFrameMissing = () => missing.has("/")

/** Whether the page at `address`, where the browser stands in its history, can't show. */
export function isPageMissing(address: string) {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Next.js's own, or nothing that it knows
  const state = history.state as Record<string, { tree?: Part } | undefined> | null
  const tree = state?.["__PRIVATE_NEXTJS_INTERNALS_TREE"]?.tree
  return tree !== undefined && namesOf(tree, address).some(([name]) => missing.has(name))
}
