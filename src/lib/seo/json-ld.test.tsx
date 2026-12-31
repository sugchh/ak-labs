import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { breadcrumbJsonLd, JsonLd, serializeJsonLd } from "./json-ld"

// From the old store's test of the same name. The rest of it comes with the product page (step 5).
describe("JsonLd", () => {
  it("escapes '<' so a title can never close the script", () => {
    expect(serializeJsonLd({ name: "</script><b>" })).toBe('{"name":"\\u003c/script>\\u003cb>"}')
    const markup = renderToStaticMarkup(<JsonLd data={{ name: "</script>" }} />)
    expect(markup).toBe('<script type="application/ld+json">{"name":"\\u003c/script>"}</script>')
  })
})

describe("breadcrumbJsonLd", () => {
  it("numbers the trail from one, each item absolute", () => {
    const trail = [
      { name: "Home", path: "/" },
      { name: "About", path: "/about" },
    ]
    expect(breadcrumbJsonLd(trail, "https://artisankatha.test").itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://artisankatha.test/" },
      { "@type": "ListItem", position: 2, name: "About", item: "https://artisankatha.test/about" },
    ])
  })
})
