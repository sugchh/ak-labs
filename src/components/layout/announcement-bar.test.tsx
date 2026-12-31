import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { AnnouncementBar } from "./announcement-bar"

// What stands above the header: the sentences of the Header setting, in the region named
// "Announcements". The pause notice takes their place at step 9.
const SENTENCES = ["Cash on delivery on orders up to ₹5,000", "Free delivery from ₹1,500"]

describe("the announcement bar", () => {
  it("shows the setting's sentences, and says none of them again as it changes", () => {
    const html = renderToStaticMarkup(<AnnouncementBar sentences={SENTENCES} />)

    expect(html).toContain('aria-label="Announcements"')
    for (const sentence of SENTENCES) expect(html).toContain(`>${sentence}</p>`)
    expect(html).not.toContain('role="status"')
  })

  it("shows both sentences on a phone too, one under the other, since a listing and the empty bag leave free delivery to the bar", () => {
    const html = renderToStaticMarkup(<AnnouncementBar sentences={SENTENCES} />)

    expect(html.match(/<p class="[^"]*">/g)).toHaveLength(2)
    expect(html).not.toMatch(/<p class="[^"]*\bhidden\b/)
    expect(html).toMatch(/<div class="[^"]*\bflex-col\b[^"]*\bmd:flex-row\b/)
  })

  // FRM-38
  it("never breaks a phone number that a sentence holds", () => {
    const sentences = ["WhatsApp us on +91 98765 43210"]
    expect(renderToStaticMarkup(<AnnouncementBar sentences={sentences} />)).toContain(
      'WhatsApp us on <span class="whitespace-nowrap">+91 98765 43210</span></p>'
    )
  })

  it("is not there without a sentence", () => {
    expect(renderToStaticMarkup(<AnnouncementBar sentences={[]} />)).toBe("")
  })
})
