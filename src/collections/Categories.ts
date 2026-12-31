import { slugField } from "payload"
import type { CollectionConfig } from "payload"

import { adminOnly } from "@/access/adminOnly"
import { redrawLinks, redrawLinksWithout } from "@/hooks/redrawFrame"

export const Categories: CollectionConfig = {
  slug: "categories",
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: () => true,
    update: adminOnly,
  },
  admin: {
    useAsTitle: "title",
    group: "Content",
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
    },
    slugField({
      position: undefined,
    }),
  ],
  hooks: {
    afterChange: [redrawLinks],
    afterDelete: [redrawLinksWithout],
  },
}
