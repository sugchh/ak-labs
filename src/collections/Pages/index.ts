import type { CollectionConfig, FieldHook } from "payload"

import type { Page } from "@/payload-types"

import { Band } from "@/blocks/Band/config"
import { Banner } from "@/blocks/Banner/config"
import { Carousel } from "@/blocks/Carousel/config"
import { Statements } from "@/blocks/Statements/config"
import { STORE_BLOCKS, STORE_ONLY_BLOCKS } from "@/blocks/storeBlocks"
import { ThreeItemGrid } from "@/blocks/ThreeItemGrid/config"
import { generatePreviewPath } from "@/utilities/generatePreviewPath"
import { adminOnly } from "@/access/adminOnly"
import { Archive } from "@/blocks/ArchiveBlock/config"
import { CallToAction } from "@/blocks/CallToAction/config"
import { Content } from "@/blocks/Content/config"
import { FormBlock } from "@/blocks/Form/config"
import { MediaBlock } from "@/blocks/MediaBlock/config"
import { hero } from "@/fields/hero"
import { nameInAddress } from "@/fields/slug"
import { adminOrPublishedStatus } from "@/access/adminOrPublishedStatus"
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from "@payloadcms/plugin-seo/fields"
import { redrawLinks, redrawLinksWithout } from "@/hooks/redrawFrame"
import { ABOUT_ALONE, isInStoreFrame } from "@/lib/store-pages"
import { revalidatePage, revalidateDelete } from "./hooks/revalidatePage"

const BLOCKS = [
  Band,
  Statements,
  CallToAction,
  Content,
  MediaBlock,
  Archive,
  Carousel,
  ThreeItemGrid,
  Banner,
  FormBlock,
]

export const Pages: CollectionConfig = {
  slug: "pages",
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: adminOrPublishedStatus,
    update: adminOnly,
  },
  admin: {
    group: "Content",
    defaultColumns: ["title", "slug", "updatedAt"],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.["slug"],
          collection: "pages",
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.["slug"],
        collection: "pages",
        req,
      }),
    useAsTitle: "title",
  },
  fields: [
    {
      name: "title",
      type: "text",
      admin: {
        description:
          "The page's name in the browser's tab and in the way back over the page. It is the page's heading too, where its opening has none. A new page gets its address from it, such as /about-the-stall for About the stall. You can change that under Slug.",
      },
      required: true,
    },
    {
      name: "publishedOn",
      type: "date",
      admin: {
        date: {
          pickerAppearance: "dayAndTime",
        },
        position: "sidebar",
      },
      hooks: {
        beforeChange: [
          (({ siblingData, value }) =>
            siblingData._status === "published" && !value ? new Date() : value) satisfies FieldHook<
            Page,
            unknown,
            Partial<Page>
          >,
        ],
      },
    },
    {
      type: "tabs",
      tabs: [
        {
          fields: [hero],
          label: "Hero",
        },
        {
          fields: [
            {
              name: "layout",
              type: "blocks",
              admin: {
                description: `The parts of the page under its opening, in this order. Each of "Band of words" and "Statements with icons" ${ABOUT_ALONE}`,
              },
              blocks: BLOCKS,
              // The store's design draws some of them so far, and a page in it takes no other. A page in
              // the template's takes none of the store's own.
              filterOptions: ({ data }: { data: Partial<Page> | undefined }) =>
                isInStoreFrame(`/${data?.slug}`)
                  ? [...STORE_BLOCKS]
                  : BLOCKS.map(({ slug }) => slug).filter(
                      (slug) => !STORE_ONLY_BLOCKS.includes(slug)
                    ),
              required: true,
            },
          ],
          label: "Content",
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
    nameInAddress(),
  ],
  hooks: {
    afterChange: [revalidatePage, redrawLinks],
    afterDelete: [revalidateDelete, redrawLinksWithout],
  },
  versions: {
    drafts: {
      autosave: true,
    },
    maxPerDoc: 50,
  },
}
