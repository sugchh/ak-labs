import { APIError, type Plugin } from "payload"

// Postgres keeps no NUL character in text, and answers a read or a save that holds one with an error, which
// a shopper would meet as a page that failed. Nobody types one, so each is taken out of what a form, a
// search or a filter gives, before anything reads it. An address that holds one is lib/nul-address.ts.

const isPlain = (value: object) =>
  Array.isArray(value) || [Object.prototype, null].includes(Object.getPrototypeOf(value))

/** The value without its NUL characters. A list or an object is cleaned in place, however deep. */
function withoutNul<Value>(value: Value): Value {
  if (typeof value === "string") return value.replaceAll("\0", "") as Value
  if (typeof value === "object" && value !== null && isPlain(value)) {
    const held = value as Record<string, unknown>
    for (const key of Object.keys(held)) {
      const clean = withoutNul(held[key])
      if (clean !== held[key]) held[key] = clean
    }
  }
  return value
}

/** What an operation is given by whoever asks for it. */
function cleanArgs({ args, operation }: { args?: Record<string, unknown>; operation: string }) {
  // Payload has read the address of a password link before it runs this, so it can only be refused.
  if (operation === "forgotPassword" && JSON.stringify(args?.data).includes("\\u0000")) {
    throw new APIError("Take out the hidden character, such as a tab.", 400)
  }
  for (const key of ["id", "data", "where", "sort"]) {
    if (args?.[key]) args[key] = withoutNul(args[key])
  }
}

/** Cleans what every collection and setting is asked for. It stands last, so it has the plugins' own too. */
export const withoutNulPlugin: Plugin = (config) => ({
  ...config,
  collections: config.collections?.map((collection) => ({
    ...collection,
    hooks: {
      ...collection.hooks,
      beforeOperation: [cleanArgs, ...(collection.hooks?.beforeOperation ?? [])],
    },
  })),
  globals: config.globals?.map((global) => ({
    ...global,
    hooks: {
      ...global.hooks,
      beforeOperation: [cleanArgs, ...(global.hooks?.beforeOperation ?? [])],
    },
  })),
})
