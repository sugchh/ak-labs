import type { CollectionConfig } from "payload"

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical"
import path from "path"
import { fileURLToPath } from "url"

import { adminOnly } from "@/access/adminOnly"
import { redrawPhotograph, redrawWithoutPhotograph } from "@/hooks/redrawFrame"

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const Media: CollectionConfig = {
  admin: {
    group: "Content",
  },
  slug: "media",
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: () => true,
    update: adminOnly,
  },
  fields: [
    {
      name: "alt",
      type: "text",
      required: true,
    },
    {
      name: "caption",
      type: "richText",
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
  ],
  hooks: {
    afterChange: [redrawPhotograph],
    afterDelete: [redrawWithoutPhotograph],
  },
  upload: {
    // The tests name a folder of their own (DEV-30). Nobody else sets it.
    staticDir: process.env.MEDIA_DIR || path.resolve(dirname, "../../public/media"),
  },
}
