// What a field takes, with the store's own words for one that is empty or mistyped. They stand under the
// field, and the browser's bubble never comes (Form.tsx).

const EMAIL = "Enter your email, like name@example.com."
const PASSWORD = "Use at least 8 characters."

/** A field that has to be filled in. */
export const needed = (words: string) => ({ required: words })
/** An email as an address on the web is written. Whether someone reads it, only an email can tell. */
export const email = {
  ...needed(EMAIL),
  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: EMAIL },
}
/** A password that a shopper makes up, and not one that they have. */
export const newPassword = { ...needed(PASSWORD), minLength: { value: 8, message: PASSWORD } }
