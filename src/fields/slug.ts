import { slugField, type FieldHook, type TypeWithID } from "payload"

const lower: FieldHook<TypeWithID, unknown> = ({ value }) =>
  typeof value === "string" ? value.toLowerCase() : value

/**
 * The name that a document has in its address: Payload's own field, in small letters however it is typed,
 * since the store opens an address with capitals in small letters (src/proxy.ts).
 */
export const nameInAddress = (options?: Parameters<typeof slugField>[0]) =>
  slugField({
    ...options,
    overrides: (row) => ({
      ...row,
      fields: row.fields.map((field) =>
        field.type === "text" ? { ...field, hooks: { beforeValidate: [lower] } } : field
      ),
    }),
  })
