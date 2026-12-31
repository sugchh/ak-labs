import { expect, test } from "vitest"

import { NoAnswer } from "@/lib/send"

import { paymentAnswer, PaymentRefused } from "./paymentAnswer"

// What the shop plugin throws, as its provider makes it: the text of a refusal, or the browser's own words.
const thrown = (words: string) => paymentAnswer(Promise.reject(new Error(words)))

test("a refusal keeps the store's reason", async () => {
  const refusal = thrown('{"message":"Sold out","cause":{"code":"OutOfStock"}}')
  await expect(refusal).rejects.toMatchObject({ code: "OutOfStock", message: "Sold out" })
  await expect(refusal).rejects.toBeInstanceOf(PaymentRefused)
  await expect(thrown('{"message":"Error confirming order."}')).rejects.toMatchObject({
    code: undefined,
    message: "Error confirming order.",
  })
})

test.each(["Failed to fetch", "Load failed", "<h1>Bad Gateway</h1>"])(
  "a lost line is no refusal: %s",
  async (words) => {
    await expect(thrown(words)).rejects.toBeInstanceOf(NoAnswer)
  }
)

test("an answer comes through", async () => {
  await expect(paymentAnswer(Promise.resolve({ orderID: 1 }))).resolves.toEqual({ orderID: 1 })
})
