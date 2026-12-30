import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { JsonLd, serializeJsonLd } from "./json-ld"

// From the old store's test of the same name. The rest of it comes with the product page (step 5).
describe("JsonLd", () => {
  it("escapes '<' so a title can never close the script", () => {
    expect(serializeJsonLd({ name: "</script><b>" })).toBe('{"name":"\\u003c/script>\\u003cb>"}')
    const markup = renderToStaticMarkup(<JsonLd data={{ name: "</script>" }} />)
    expect(markup).toBe('<script type="application/ld+json">{"name":"\\u003c/script>"}</script>')
  })
})
