import type { ComponentProps } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import type { UrlObject } from "node:url"
import { describe, expect, it, vi } from "vitest"

import { MenuHelp } from "./menu-help"
import { HELP_LINKS } from "./navigation.fixtures"

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: Omit<ComponentProps<"a">, "href"> & { href: UrlObject }) => (
    <a href={`${href.pathname}${href.hash ? `#${href.hash}` : ""}`} {...rest}>
      {children}
    </a>
  ),
}))

const drawn = (
  hours: string | null,
  links = HELP_LINKS as ComponentProps<typeof MenuHelp>["links"]
) => renderToStaticMarkup(<MenuHelp links={links} hours={hours} />)

// Below 768 px the header holds no Help icon, so the menu leads there.
describe("the menu's help links", () => {
  it("lead to the policies, to the answer about an order and to Help, each with an icon, over the hours", () => {
    const markup = drawn("8 am to 8 pm IST, every day")
    expect(markup).toMatch(
      /<section aria-labelledby="menu-help"[^>]*><h3 id="menu-help"[^>]*>Help</
    )
    expect([...markup.matchAll(/<a href="([^"]*)"/g)].map((link) => link[1])).toEqual([
      "/policies/delivery-and-returns",
      "/policies/cash-on-delivery",
      "/help#wheres-my-order",
      "/help",
    ])
    const icons = [...markup.matchAll(/<svg[^>]*class="([^"]*)"/g)].map(([, name]) => name)
    expect(new Set(icons).size).toBe(4)
    const [, hours = ""] = /<p\b[^>]*>(.*)<\/p>/.exec(markup) ?? []
    expect(hours.replace(/<[^>]+>/g, "")).toBe("We answer from 8 am to 8 pm IST, every day.")
    // FRM-17: a line ends before an hour, never inside one.
    for (const hour of ["8 am", "8 pm"]) expect(hours).toContain(`>${hour}</span>`)
  })

  // FRM-17: a word wider than its line is set smaller, by the width that the row has for it.
  it("keep a long word whole with the text enlarged", () => {
    const markup = drawn(null, [{ ...HELP_LINKS[0]!, label: "Handembroidered sarees" }])
    expect(markup).toMatch(
      /<span class="[^"]*@container[^"]*"><span class="[^"]*whole-words[^"]*" style="--longest:8\.\d+">Handembroidered sarees</
    )
  })

  it("say no hours when the setting has none, and are not there without a link", () => {
    expect(drawn(null)).not.toContain("We answer")
    expect(drawn("8 am to 8 pm IST, every day", [])).toBe("")
  })
})
