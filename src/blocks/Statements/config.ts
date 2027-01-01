import type { Block, Field } from "payload"

/** The rows of a neem band of statements. Step 3 gives the home the same ones (HOM-6). */
const statements: Field = {
  name: "statements",
  type: "array",
  labels: { singular: "Statement", plural: "Statements" },
  admin: {
    description:
      "The statements on the band, each under its icon: three side by side on a tablet and a laptop, and one under another on a phone. A fourth starts a new row.",
  },
  fields: [
    {
      name: "icon",
      type: "select",
      admin: { description: "The drawing in the yellow disc over the statement." },
      defaultValue: "hand",
      options: [
        { label: "A hand, for how a product is bought or made", value: "hand" },
        { label: "A camera, for the photographs", value: "camera" },
        { label: "A box, for the packing", value: "box" },
        { label: "A truck, for delivery", value: "truck" },
        { label: "A heart, for care", value: "heart" },
        { label: "A map pin, for a place", value: "place" },
      ],
      required: true,
    },
    {
      name: "title",
      type: "text",
      admin: {
        description:
          'The statement\'s name, in bold under the icon, such as "Wrapped and boxed". Up to 40 letters.',
      },
      maxLength: 40,
      required: true,
    },
    {
      name: "text",
      type: "textarea",
      admin: { description: "A sentence or two under the name. Up to 200 letters." },
      maxLength: 200,
    },
  ],
}

/** A neem band with a heading and short statements, each with an icon. */
export const Statements: Block = {
  slug: "statements",
  interfaceName: "StatementsBlock",
  labels: { singular: "Statements with icons", plural: "Statements with icons" },
  fields: [
    {
      name: "heading",
      type: "text",
      admin: {
        description:
          'The heading on the green band, at the left on a laptop and over the statements on a phone, such as "How the stall works". Up to 60 letters.',
      },
      maxLength: 60,
      required: true,
    },
    statements,
  ],
}
