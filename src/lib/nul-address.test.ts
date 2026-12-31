// @vitest-environment node
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server"
import { NextRequest } from "next/server"
import { expect, it } from "vitest"

import { config, proxy } from "@/proxy"

// FRM-40. errors.e2e.spec.ts opens such an address in the store as it is built.
const STORE = "https://store.invalid"

it.each([
  "/%00",
  "/about%00",
  "/About%00",
  "/Shop/%00",
  "/products/a%00b",
  "/orders/1%00?email=a",
  "/api/media/file/%00.png",
])("%s, whose name holds a NUL character, is an address that names nothing", (url) => {
  expect(unstable_doesMiddlewareMatch({ config, nextConfig: {}, url })).toBe(true)
  const answer = proxy(new NextRequest(new URL(url, STORE)))
  expect(answer.status).toBe(404)
  expect(answer.headers.get("x-middleware-rewrite")).toBe(`${STORE}/page-not-found`)
})

it.each(["/about", "/shop?q=%00", "/products/100%25", "/admin", "/_next/static/chunks/a.js"])(
  "%s is left to its page",
  (url) => {
    expect(unstable_doesMiddlewareMatch({ config, nextConfig: {}, url })).toBe(false)
  }
)
