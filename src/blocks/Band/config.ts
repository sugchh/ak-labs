import type { Block } from "payload"

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical"

/** A band of cloth across the screen: one heading, with a few paragraphs beside it. */
export const Band: Block = {
  slug: "band",
  interfaceName: "BandBlock",
  labels: { singular: "Band of words", plural: "Bands of words" },
  fields: [
    {
      name: "heading",
      type: "text",
      admin: {
        description:
          'The heading on the band, at the left on a laptop and over the words on a phone, such as "Who runs the stall". Up to 60 letters.',
      },
      maxLength: 60,
      required: true,
    },
    {
      name: "richText",
      type: "richText",
      label: "Words",
      admin: {
        description:
          "Shown beside the heading on a laptop, and under it on a phone. Two to four short paragraphs read best.",
      },
      editor: lexicalEditor({
        features: ({ rootFeatures }) => [
          ...rootFeatures,
          FixedToolbarFeature(),
          InlineToolbarFeature(),
        ],
      }),
      required: true,
    },
  ],
}
