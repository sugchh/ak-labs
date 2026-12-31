// An error page asks about a payment on the checkout and on the pages that follow it, and nowhere else. Each
// of those has an error page of its own beside it, so that no other page loads the question.

/** What such an error page asks, before anyone pays twice. */
export const WERE_YOU_PAYING = {
  question: "Were you paying?",
  answer:
    "Check your email before you pay again. If your payment reached us, we'll email you about it.",
}

// The payment's confirmation, and the order that it made. The template's order is at /orders/<number>, and
// the list of orders beside it follows no payment.
const PAYING = /^\/(?:checkout(?:\/|$)|orders?\/)/

/** Whether someone may have been paying at this path, for the one error page that stands in for every page. */
export const isPaying = (path: string) => PAYING.test(path)
