import type { Field } from "payload"

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical"

import { ABOUT_ALONE, isInStoreFrame } from "@/lib/store-pages"

import { linkGroup } from "./linkGroup"

/** The opening that the store's own design draws, and the template's pages can't. */
const PHOTOGRAPHS = "photographs"

export const hero: Field = {
  name: "hero",
  type: "group",
  fields: [
    {
      name: "type",
      type: "select",
      admin: {
        description: `How the page opens, over its other parts. "Words beside photographs" ${ABOUT_ALONE}`,
      },
      defaultValue: "lowImpact",
      filterOptions: ({ data, options }) =>
        isInStoreFrame(`/${data?.["slug"]}`)
          ? options
          : options.filter((option) => typeof option === "string" || option.value !== PHOTOGRAPHS),
      label: "Type",
      options: [
        {
          label: "Words beside photographs",
          value: PHOTOGRAPHS,
        },
        {
          label: "None",
          value: "none",
        },
        {
          label: "High Impact",
          value: "highImpact",
        },
        {
          label: "Medium Impact",
          value: "mediumImpact",
        },
        {
          label: "Low Impact",
          value: "lowImpact",
        },
      ],
      required: true,
    },
    {
      name: "greeting",
      type: "text",
      admin: {
        condition: (_, { type } = {}) => type === PHOTOGRAPHS,
        description:
          'A warm word in Hinglish over the page\'s heading, in green handwriting, such as "Namaskar!". Never a fact, a name or a price. Up to 24 letters. Leave it empty for none.',
      },
      maxLength: 24,
    },
    {
      name: "richText",
      type: "richText",
      admin: {
        description:
          "Shown at the top of the page, under its heading: one or two sentences. The page's title is the heading, unless you write one here with the style Heading 1.",
      },
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ["h1", "h2", "h3", "h4"] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
      label: false,
    },
    linkGroup({
      overrides: {
        admin: {
          description: "The buttons under those words, two at most. The first one is yellow.",
        },
        maxRows: 2,
      },
    }),
    {
      name: "photographs",
      type: "upload",
      admin: {
        condition: (_, { type } = {}) => type === PHOTOGRAPHS,
        description:
          "Shown beside the words on a laptop, and under them on a phone: up to six, each cropped to an upright 4 by 5. They go down one column and then the next, in this order. What each one shows is said to a screen reader in the words that you give the photograph itself.",
      },
      hasMany: true,
      maxRows: 6,
      relationTo: "media",
    },
    {
      name: "media",
      type: "upload",
      admin: {
        condition: (_, { type } = {}) => ["highImpact", "mediumImpact"].includes(String(type)),
        description: "Shown beside the words on a laptop, and under them on a phone.",
      },
      relationTo: "media",
      required: true,
    },
  ],
  label: false,
}
