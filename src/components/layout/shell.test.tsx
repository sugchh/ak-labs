import type { ComponentProps } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"

import type { Frame } from "@/lib/data/frame"

import { CRAFTS_OF_INDIA, HEADER_LINKS, HELP_LINKS } from "./navigation.fixtures"
import { SiteFooter } from "./site-footer"
import { SiteHeader } from "./site-header"

// A test has no Next.js router, so a plain link stands in for next/link.
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: Omit<ComponentProps<"a">, "href"> & {
    href: string | { pathname: string; hash?: string }
  }) => (
    <a
      href={typeof href === "string" ? href : `${href.pathname}${href.hash ? `#${href.hash}` : ""}`}
      {...rest}
    >
      {children}
    </a>
  ),
}))
// The navigation's row reads the address from the router. Here the page is the home.
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({}),
  useSearchParams: () => new URLSearchParams(),
}))

const policy = (label: string, kind: string) => ({
  label,
  href: { pathname: `/policies/${kind}` },
})

/** The frame once every step has built its pages, with the seller's own details. */
const FRAME: Frame = {
  announcement: [],
  header: [...HEADER_LINKS],
  menu: [...HEADER_LINKS],
  menuHelp: [...HELP_LINKS],
  footer: [
    { heading: "Help", links: HELP_LINKS.map(({ label, href }) => ({ label, href })) },
    {
      heading: "The stall",
      links: [CRAFTS_OF_INDIA, { label: "About us", href: { pathname: "/about" } }],
    },
  ],
  legal: [
    policy("Terms of sale", "terms"),
    policy("Privacy", "privacy"),
    policy("Grievance redressal", "grievance"),
  ],
  business: {
    projectOf: "Nanritam",
    legalName: "SPECTRA",
    gstin: "19ACZFS8610F1ZG",
    blurb: "ArtisanKatha is a project of Nanritam.",
    supportHours: "8 am to 8 pm IST, every day",
    whatsApp: "+919876543210",
  },
  ownLinks: ["/search", "/login", "/account", "/help", "/bag"],
}

const linksIn = (html: string) => html.match(/<a\b[^>]*>/g) ?? []

afterEach(() => {
  vi.useRealTimers()
})

describe("the shell", () => {
  it("has a header with the menu's button, the link home, the search and Help, then the account's place and the bag", () => {
    const html = renderToStaticMarkup(<SiteHeader frame={FRAME} />)
    // The header's first part is its row. The navigation follows it, in a landmark of its own.
    const row = html.slice(0, html.indexOf("<nav"))
    // The checkout's own parts are in it too, each hidden until the checkout is the page shown.
    const checkout = row.match(
      /<(a|div)\b[^>]*class="[^"]*\bhidden\b[^"]*data-checkout[^"]*:(?:inline-)?flex/g
    )
    const shown = row
      .replace(/<a href="\/bag" aria-label="Back to bag".*?<\/a>/, "")
      .replace(/<div class="ml-auto hidden .*$/, "")

    // The menu's button comes first, closed. The drawer isn't in the page until it is opened.
    expect(html).toMatch(/^<header\b/)
    expect(html.match(/<button\b[^>]*>/g)).toEqual([
      expect.stringMatching(/aria-label="Open menu" aria-haspopup="dialog" aria-expanded="false"/),
    ])
    expect(html.indexOf('aria-label="Open menu"')).toBeLessThan(html.indexOf("<a"))
    expect(html).not.toContain('role="dialog"')
    // Before the store says who is signed in: the account's empty place, then the bag without a count.
    expect(checkout).toHaveLength(2)
    expect(linksIn(shown)).toEqual([
      expect.stringMatching(/href="\/".*aria-label="artisankatha, home"/),
      // The icon below 1,024 px, and the field from there.
      expect.stringMatching(/aria-label="Search".*\blg:hidden/),
      expect.stringMatching(/href="\/help" aria-label="Help".*\bmax-md:hidden/),
      expect.stringMatching(/aria-label="Bag"/),
    ])
    expect(row).toMatch(/<div class="hidden lg:block[^"]*"><search><form action="\/search">/)
    expect(row.indexOf("<search>")).toBeLessThan(row.indexOf('aria-label="Search"'))
    expect(row).toMatch(/<span aria-hidden="true" class="[^"]*\bh-11 [^"]*"><\/span><a\b/)
  })

  // FRM-74: the word is for the eye, and the link's own name for a screen reader.
  it("has each icon's word under it, which a screen reader passes over", () => {
    const html = renderToStaticMarkup(<SiteHeader frame={FRAME} />)

    for (const name of ["Search", "Help", "Bag"]) {
      const [link] = html.match(new RegExp(`<a [^>]*aria-label="${name}".*?</a>`)) ?? []
      expect(link).toMatch(new RegExp(`<span aria-hidden="true" class="[^"]+">${name}</span></a>$`))
    }
  })

  // FRM-3: a link shows only when its page exists. No step has built these pages yet.
  it("leaves out the search, Help and the bag until their pages are there, on the checkout too", () => {
    const html = renderToStaticMarkup(
      <SiteHeader frame={{ ...FRAME, header: [], menu: [], ownLinks: ["/login", "/account"] }} />
    )

    expect(linksIn(html)).toEqual([expect.stringMatching(/aria-label="artisankatha, home"/)])
    expect(html).not.toContain("<search>")
    expect(html).not.toContain("<nav")
    expect(html).toContain("Secure checkout")
  })

  it("has the navigation under the header's row from 768 px, and the menu's button until 1,024 px", () => {
    const html = renderToStaticMarkup(<SiteHeader frame={FRAME} />)
    const nav = html.slice(html.indexOf("<nav"), html.indexOf("</nav>"))

    // One landmark, named Primary. Below 768 px it is hidden, and the menu holds the same links.
    expect(html.match(/<nav\b/g)).toHaveLength(1)
    expect(nav).toMatch(/^<nav aria-label="Primary" class="hidden [^"]*md:block[^"]*"/)
    expect([...nav.matchAll(/data-label="([^"]*)"/g)].map((link) => link[1])).toEqual([
      "All pieces",
      "Textiles",
      "Home and living",
      "Art",
      "Jewellery",
      "Crafts of India",
      "Gifts under ₹1,000",
    ])
    // The home is no item of the navigation, so nothing is marked there.
    expect(nav).not.toContain("aria-current")
    // From 1,024 px the row leads everywhere the menu does, and the menu's button leaves.
    expect(html).toMatch(
      /<div class="flex md:-ml-3 lg:hidden [^"]*"><button\b[^>]*aria-label="Open menu"/
    )
  })

  it("has a footer with Help's and the stall's links, then Nanritam, this year, SPECTRA's GSTIN and the legal links", () => {
    vi.useFakeTimers({ toFake: ["Date"] })
    vi.setSystemTime(new Date("2027-06-15T12:00:00Z"))

    const html = renderToStaticMarkup(<SiteFooter frame={FRAME} />)

    expect(html).toMatch(/^<footer\b/)
    expect(html).toContain("ArtisanKatha is a project of Nanritam.")
    expect(html).toContain(">Phir milenge!</p>")
    expect(
      [...html.matchAll(/<nav\b[^>]*>(?:<h2[^>]*>([^<]*))?/g)].map(([, name]) => name)
    ).toEqual(["Help", "The stall", undefined])
    expect([...html.matchAll(/<a href="([^"]*)"/g)].map(([, href]) => href)).toEqual([
      "/",
      "/policies/delivery-and-returns",
      "/policies/cash-on-delivery",
      "/help#wheres-my-order",
      "/help",
      "/crafts",
      "/about",
      "/policies/terms",
      "/policies/privacy",
      "/policies/grievance",
    ])
    expect(html).toContain("© 2027 Nanritam. GSTIN 19ACZFS8610F1ZG (SPECTRA). Prices in rupees.")
  })

  // FRM-38
  it("never breaks a phone number in what the footer says of the store", () => {
    const business = { ...FRAME.business, blurb: "Call the stall on +91 98765 43210." }
    expect(renderToStaticMarkup(<SiteFooter frame={{ ...FRAME, business }} />)).toContain(
      'Call the stall on <span class="whitespace-nowrap">+91 98765 43210</span>.</p>'
    )
  })

  it("says nothing in the footer of a detail that Business details leaves empty", () => {
    const none = {
      projectOf: null,
      legalName: null,
      gstin: null,
      blurb: null,
      supportHours: null,
      whatsApp: null,
    }
    const legalLine = (business: Partial<Frame["business"]>) =>
      /<p>([^<]*rupees\.)<\/p>/.exec(
        renderToStaticMarkup(
          <SiteFooter
            frame={{ ...FRAME, footer: [], legal: [], business: { ...none, ...business } }}
          />
        )
      )?.[1]

    expect(legalLine({})).toBe("Prices in rupees.")
    expect(legalLine({ gstin: "19ACZFS8610F1ZG" })).toBe("GSTIN 19ACZFS8610F1ZG. Prices in rupees.")
    expect(legalLine({ legalName: "SPECTRA" })).toBe("Prices in rupees.")
    expect(
      renderToStaticMarkup(<SiteFooter frame={{ ...FRAME, footer: [], legal: [] }} />)
    ).not.toMatch(/<nav/)
  })
})
