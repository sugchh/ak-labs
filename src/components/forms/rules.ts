// What a field takes, with the store's own words for one that is empty or mistyped. They stand under the
// field, and the browser's bubble never comes (Form.tsx).

const EMAIL = "Enter your email, like name@example.com."

/** A field that has to be filled in. */
export const needed = (words: string) => ({ required: words })
/** An email as an address on the web is written. Whether someone reads it, only an email can tell. */
export const email = {
  ...needed(EMAIL),
  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: EMAIL },
}
/** A new password typed once more, which has to be the same. */
export const samePassword = {
  ...needed("Enter the same password again."),
  validate: (typed: string, { password }: { password: string }) =>
    typed === password || "The two passwords don’t match.",
}
