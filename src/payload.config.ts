import { postgresAdapter } from "@payloadcms/db-postgres"

import {
  BoldFeature,
  EXPERIMENTAL_TableFeature,
  IndentFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  UnderlineFeature,
  UnorderedListFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical"
import path from "path"
import { buildConfig } from "payload"
import { fileURLToPath } from "url"

import { Categories } from "@/collections/Categories"
import { Media } from "@/collections/Media"
import { Pages } from "@/collections/Pages"
import { Users } from "@/collections/Users"
import { validateAddress } from "@/fields/link"
import { Business } from "@/globals/Business"
import { Footer } from "@/globals/Footer"
import { Header } from "@/globals/Header"
import { plugins } from "./plugins"

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below and the import `BeforeLogin` statement on line 15.
      beforeLogin: ["@/components/BeforeLogin#BeforeLogin"],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below and the import `BeforeDashboard` statement on line 15.
      beforeDashboard: ["@/components/BeforeDashboard#BeforeDashboard"],
    },
    user: Users.slug,
  },
  collections: [Users, Pages, Categories, Media],
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || "",
      // How long a question waits for one of the ten connections. Without a limit, questions that keep one
      // and wait for another wait for ever, and every page of the store with them. With the cart's own limit
      // (collections/Carts), it ends before the ten seconds that a page waits for an answer.
      connectionTimeoutMillis: 5_000,
    },
  }),
  editor: lexicalEditor({
    features: () => {
      return [
        UnderlineFeature(),
        BoldFeature(),
        ItalicFeature(),
        OrderedListFeature(),
        UnorderedListFeature(),
        LinkFeature({
          enabledCollections: ["pages"],
          fields: ({ defaultFields }) => {
            const defaultFieldsWithoutUrl = defaultFields.filter((field) => {
              if ("name" in field && field.name === "url") return false
              return true
            })

            return [
              ...defaultFieldsWithoutUrl,
              {
                name: "url",
                type: "text",
                admin: {
                  condition: ({ linkType }) => linkType !== "internal",
                },
                label: ({ t }) => t("fields:enterURL"),
                required: true,
                validate: validateAddress,
              },
            ]
          },
        }),
        IndentFeature(),
        EXPERIMENTAL_TableFeature(),
      ]
    },
  }),
  endpoints: [],
  globals: [Header, Footer, Business],
  plugins,
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    // The tests write none of the repo's files: Payload would write this one after their run.
    autoGenerate: process.env.NODE_ENV !== "test",
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  // Sharp is now an optional dependency -
  // if you want to resize images, crop, set focal point, etc.
  // make sure to install it and pass it to the config.
  // sharp,
})
