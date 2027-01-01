// @vitest-environment node
import { readdirSync } from "node:fs"
import path from "node:path"

import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server"
import { NextRequest } from "next/server"
import { describe, expect, it } from "vitest"

import { config, proxy } from "./proxy"

// An address with capital letters goes to the same one in small letters (FRM-9), wherever a page has a name.
// What is no page's name, such as an order's id, a file or the admin panel, stays as it was typed.

const STORE = "https://store.invalid"

/** Where an address leads, and by which answer, or null when it is left as it is. */
function sentTo(address: string) {
  if (!unstable_doesMiddlewareMatch({ config, nextConfig: {}, url: address })) return null
  const answer = proxy(new NextRequest(new URL(address, STORE)))
  const location = answer.headers.get("location")
  return location && [answer.status, location.replace(STORE, "")]
}

describe("an address with capital letters", () => {
  it.each([
    ["/shop/Textiles", "/shop/textiles"],
    ["/About", "/about"],
    ["/LOGIN", "/login"],
    ["/Products/Sky-Blue-Floral-Diary", "/products/sky-blue-floral-diary"],
  ])("opens %s at %s for good", (typed, small) => {
    expect(sentTo(typed)).toEqual([308, small])
  })

  it("keeps the query letter for letter", () => {
    expect(sentTo("/Shop?q=Kantha%20Saree&accessToken=AbC")).toEqual([
      308,
      "/shop?q=Kantha%20Saree&accessToken=AbC",
    ])
  })

  it("keeps an order's id letter for letter, and lowers what stands before it", () => {
    expect(sentTo("/orders/AbC9")).toBeNull()
    expect(sentTo("/orders/AbC9/Invoice")).toBeNull()
    expect(sentTo("/Orders/AbC9?accessToken=XyZ")).toEqual([308, "/orders/AbC9?accessToken=XyZ"])
    expect(sentTo("/Orders")).toEqual([308, "/orders"])
  })

  it("isn't one whose capitals only spell a letter of another script", () => {
    expect(sentTo("/shop/%E0%A4%95")).toBeNull()
    expect(sentTo("/Shop/%E0%A4%95")).toEqual([308, "/shop/%E0%A4%95"])
  })
})

it.each([
  "/about",
  "/",
  "/shop?q=Kantha",
  "/admin",
  "/admin/collections/pages/AbC",
  "/api/users/Me",
  "/api/media/file/Loom.JPG",
  "/_next/static/chunks/AbC.js",
  "/_next/image?url=%2FAbC",
  "/Logo.svg",
  "/fonts/Kalam.woff2",
  "/.well-known/AbC",
])("%s stays as it is", (address) => {
  expect(sentTo(address)).toBeNull()
})

// A folder of src/app in square brackets takes whatever the address holds there. A new one is either a
// name, which the store keeps in small letters, or an id or a token, which has to stay as it is.
describe("each part of an address that a page reads", () => {
  const NAMES = ["[slug]"]
  const read = readdirSync(path.resolve(import.meta.dirname, "app"), {
    recursive: true,
    encoding: "utf8",
  })
    .filter((file) => path.basename(file) === "page.tsx" && !file.startsWith("(payload)"))
    .map((file) => path.dirname(file).split(path.sep))
    .map((parts) => parts.filter((part) => !part.startsWith("(")))
    .flatMap((parts) =>
      parts.flatMap((part, at) => (part.startsWith("[") ? [parts.slice(0, at + 1)] : []))
    )

  it.each(read.map((parts) => [`/${parts.join("/")}`, parts] as const))(
    "%s is a name in small letters, or stays as it was typed",
    (_, parts) => {
      const address = (value: string) =>
        `/${parts.map((part) => (part.startsWith("[") ? value : part)).join("/")}`
      expect(sentTo(address("AbC"))).toEqual(
        NAMES.includes(parts.at(-1)!) ? [308, address("abc")] : null
      )
    }
  )

  it("is found", () => {
    expect(read.map((parts) => parts.join("/"))).toContain("orders/[id]")
  })
})
