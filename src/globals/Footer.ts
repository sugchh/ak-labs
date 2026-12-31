import type { GlobalConfig } from "payload"

import { adminOnly } from "@/access/adminOnly"
import { frameLink } from "@/fields/frameLink"
import { link } from "@/fields/link"
import { redrawFrame } from "@/hooks/redrawFrame"

const ABOUT = { link: { type: "custom", label: "About the stall", url: "/about" } } as const

/** What a new store's footer starts with. The step that builds a page adds the links to it. */
export const FOOTER_START = {
  columns: [{ heading: "The stall", links: [ABOUT] }],
}

export const Footer: GlobalConfig = {
  slug: "footer",
  access: {
    read: () => true,
    update: adminOnly,
  },
  fields: [
    {
      name: "columns",
      type: "array",
      label: "Columns of links",
      labels: { singular: "Column", plural: "Columns" },
      admin: {
        description:
          "The footer's columns of links. A link shows only while its page exists, and a column only while one of its links does.",
      },
      defaultValue: FOOTER_START.columns,
      fields: [
        { name: "heading", type: "text", required: true },
        {
          name: "links",
          type: "array",
          labels: { singular: "Link", plural: "Links" },
          fields: [frameLink()],
        },
      ],
    },
    {
      name: "legalLinks",
      type: "array",
      label: "Legal links",
      labels: { singular: "Link", plural: "Links" },
      admin: { description: "The links of the footer's last line, beside the seller's names." },
      fields: [frameLink()],
    },
    {
      name: "navItems",
      type: "array",
      admin: {
        description: "The footer of the pages that still have the shop template's design.",
      },
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 6,
    },
  ],
  hooks: { afterChange: [redrawFrame] },
}
