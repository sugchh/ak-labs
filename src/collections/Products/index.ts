import { CallToAction } from "@/blocks/CallToAction/config"
import { Content } from "@/blocks/Content/config"
import { MediaBlock } from "@/blocks/MediaBlock/config"
import { nameInAddress } from "@/fields/slug"
import { redrawLinks, redrawLinksWithout } from "@/hooks/redrawFrame"
import { generatePreviewPath } from "@/utilities/generatePreviewPath"
import type { CollectionOverride } from "@payloadcms/plugin-ecommerce/types"
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from "@payloadcms/plugin-seo/fields"
import {
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical"
import type { CollectionConfig, Where } from "payload"

import type { Product } from "@/payload-types"

/** What the header, the menu and the footer link to follows what is for sale. */
const withRedrawnLinks = ({ hooks }: CollectionConfig): NonNullable<CollectionConfig["hooks"]> => ({
  ...hooks,
  afterChange: [...(hooks?.afterChange ?? []), redrawLinks],
  afterDelete: [...(hooks?.afterDelete ?? []), redrawLinksWithout],
})

/** The options of a product, each with stock of its own. */
export const VariantsCollection: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  hooks: withRedrawnLinks(defaultCollection),
})

export const ProductsCollection: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  hooks: withRedrawnLinks(defaultCollection),
  admin: {
    ...defaultCollection?.admin,
    defaultColumns: ["title", "enableVariants", "_status", "variants.variants"],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.["slug"],
          collection: "products",
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.["slug"],
        collection: "products",
        req,
      }),
    useAsTitle: "title",
  },
  defaultPopulate: {
    ...defaultCollection?.defaultPopulate,
    title: true,
    slug: true,
    variantOptions: true,
    variants: true,
    enableVariants: true,
    gallery: true,
    priceInUSD: true,
    inventory: true,
    meta: true,
  },
  fields: [
    { name: "title", type: "text", required: true },
    {
      type: "tabs",
      tabs: [
        {
          fields: [
            {
              name: "description",
              type: "richText",
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    HeadingFeature({ enabledHeadingSizes: ["h1", "h2", "h3", "h4"] }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                    HorizontalRuleFeature(),
                  ]
                },
              }),
              label: false,
              required: false,
            },
            {
              name: "gallery",
              type: "array",
              minRows: 1,
              fields: [
                {
                  name: "image",
                  type: "upload",
                  relationTo: "media",
                  required: true,
                },
                {
                  name: "variantOption",
                  type: "relationship",
                  relationTo: "variantOptions",
                  admin: {
                    condition: (data: Partial<Product> | undefined) =>
                      data?.enableVariants === true && Boolean(data.variantTypes?.length),
                  },
                  filterOptions: ({ data }: { data: Partial<Product> | undefined }): Where => {
                    const kinds = (data?.enableVariants && data.variantTypes) || []
                    return {
                      variantType: {
                        in: kinds.map((kind) => (typeof kind === "object" ? kind.id : kind)),
                      },
                    }
                  },
                },
              ],
            },

            {
              name: "layout",
              type: "blocks",
              blocks: [CallToAction, Content, MediaBlock],
            },
          ],
          label: "Content",
        },
        {
          fields: [
            ...defaultCollection.fields,
            {
              name: "relatedProducts",
              type: "relationship",
              filterOptions: ({ id }) => {
                if (id) {
                  return {
                    id: {
                      not_in: [id],
                    },
                  }
                }

                // ID comes back as undefined during seeding so we need to handle that case
                return {
                  id: {
                    exists: true,
                  },
                }
              },
              hasMany: true,
              relationTo: "products",
            },
          ],
          label: "Product Details",
        },
        {
          name: "meta",
          label: "SEO",
          fields: [
            OverviewField({
              titlePath: "meta.title",
              descriptionPath: "meta.description",
              imagePath: "meta.image",
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: "media",
            }),

            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: "meta.title",
              descriptionPath: "meta.description",
            }),
          ],
        },
      ],
    },
    {
      name: "categories",
      type: "relationship",
      admin: {
        position: "sidebar",
        sortOptions: "title",
      },
      hasMany: true,
      relationTo: "categories",
    },
    nameInAddress(),
  ],
})
