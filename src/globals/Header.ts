import type { GlobalConfig } from "payload"

import { adminOnly } from "@/access/adminOnly"
import { frameLink } from "@/fields/frameLink"
import { link } from "@/fields/link"
import { redrawFrame } from "@/hooks/redrawFrame"

const ALL_PIECES = { link: { type: "custom", label: "All pieces", url: "/shop" } } as const

/** What a new store's header starts with. The step that builds a page adds the links to it. */
export const HEADER_START = {
  announcement: [
    { sentence: "Cash on delivery on orders up to ₹5,000" },
    { sentence: "Free delivery from ₹1,500" },
  ],
  links: [ALL_PIECES],
  menuLinks: [ALL_PIECES],
}

export const Header: GlobalConfig = {
  slug: "header",
  access: {
    read: () => true,
    update: adminOnly,
  },
  fields: [
    {
      name: "announcement",
      type: "array",
      label: "Announcement bar",
      labels: { singular: "Sentence", plural: "Sentences" },
      admin: {
        description:
          "The sentences of the bar over the header, two at most. With none, there is no bar.",
      },
      defaultValue: HEADER_START.announcement,
      fields: [{ name: "sentence", type: "text", required: true }],
      maxRows: 2,
    },
    {
      name: "links",
      type: "array",
      label: "Header links",
      labels: { singular: "Link", plural: "Links" },
      admin: {
        description:
          "The row under the header, on a tablet and wider. A link shows only while its page exists.",
      },
      defaultValue: HEADER_START.links,
      fields: [frameLink()],
    },
    {
      name: "menuLinks",
      type: "array",
      label: "Menu links",
      labels: { singular: "Link", plural: "Links" },
      admin: { description: "The rows of the menu, on a phone and a tablet." },
      defaultValue: HEADER_START.menuLinks,
      fields: [frameLink()],
    },
    {
      name: "helpLinks",
      type: "array",
      label: "Help links in the menu",
      labels: { singular: "Link", plural: "Links" },
      admin: { description: "The rows under Help, at the menu's foot." },
      fields: [
        frameLink(),
        {
          name: "icon",
          type: "select",
          defaultValue: "help",
          options: [
            { label: "A question mark", value: "help" },
            { label: "A truck, for delivery", value: "delivery" },
            { label: "A banknote, for cash", value: "cash" },
            { label: "A parcel, for an order", value: "order" },
          ],
          required: true,
        },
      ],
    },
    {
      name: "navItems",
      type: "array",
      admin: {
        description: "The header of the pages that still have the shop template's design.",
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
