// Rich text as the admin panel's editor saves it, for the tests and for the store that they open.

/** A part of rich text. */
export type Part = { type: string; version: number; [name: string]: unknown }

export const part = (type: string, children: Part[], more: Partial<Part> = {}): Part => ({
  type,
  children,
  version: 1,
  ...more,
})

/** Words in a line, in bold when they ask for it: the editor keeps the looks as a number, 1 for bold. */
export const say = (text: string, format = 0): Part => ({ type: "text", text, format, version: 1 })
export const line = (...children: Part[]) => part("paragraph", children)
export const heading = (tag: "h1" | "h2" | "h3", text: string) =>
  part("heading", [say(text)], { tag })
export const linkWith = (text: string, fields: object) =>
  part("link", [say(text)], { fields, version: 3 })
export const linkTo = (text: string, url: string) =>
  linkWith(text, { linkType: "custom", newTab: false, url })
export const list = (...rows: string[]) =>
  part(
    "list",
    rows.map((row, at) => part("listitem", [say(row)], { value: at + 1 })),
    { tag: "ul", listType: "bullet", start: 1 }
  )

/** The whole of it, as a field holds it. */
export const richText = (...children: Part[]) => ({
  root: {
    type: "root",
    children,
    direction: "ltr" as const,
    format: "" as const,
    indent: 0,
    version: 1,
  },
})
