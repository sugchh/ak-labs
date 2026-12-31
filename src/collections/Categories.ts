import type { CollectionConfig } from "payload"

import { adminOnly } from "@/access/adminOnly"
import { nameInAddress } from "@/fields/slug"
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
    nameInAddress({
      position: undefined,
    }),
  ],
  hooks: {
    afterChange: [redrawLinks],
    afterDelete: [redrawLinksWithout],
  },
}
