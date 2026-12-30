import config from "@payload-config"
import { getPayload, type Payload } from "payload"
import { beforeAll, beforeEach, describe, expect, it } from "vitest"

import { sendOrderAccessEmail } from "@/components/forms/FindOrderForm/sendOrderAccessEmail"
import type { Order } from "@/payload-types"

// What /find-order sends. Its page says the same words whether an order was found or not, so that
// nobody can try order numbers, and only the email tells the two apart.
const email = "guest@artisankatha.test"
let payload: Payload
let order: Order
const sent: { to?: unknown; html?: unknown }[] = []

describe("finding an order as a guest", () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
    // The template has no email service, so the test stands where one would.
    payload.sendEmail = async (message) => sent.push(message)
    const data = { customerEmail: email, amount: 1000, currency: "USD", items: [] } as const
    order = await payload.create({ collection: "orders", data: { ...data, items: [] } })
  })
  beforeEach(() => {
    sent.length = 0
  })

  it("emails the buyer a link that holds the order's own token", async () => {
    await sendOrderAccessEmail({ email, orderID: String(order.id) })
    expect(sent).toHaveLength(1)
    expect(sent[0]!.to).toBe(email)
    const [, link] = /href="([^"]+)"/.exec(String(sent[0]!.html))!
    const { pathname, searchParams } = new URL(link!)
    expect(pathname).toBe(`/orders/${order.id}`)
    expect(searchParams.get("email")).toBe(email)
    expect(searchParams.get("accessToken")).toBe(order.accessToken)
  })

  it("emails nobody for another buyer's order, and says nothing of it", async () => {
    const asked = { email: "stranger@artisankatha.test", orderID: String(order.id) }
    expect(await sendOrderAccessEmail(asked)).toEqual({ success: true })
    expect(sent).toEqual([])
  })
})
