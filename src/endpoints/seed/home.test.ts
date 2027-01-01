import { expect, it } from "vitest"

import { OWN_PAGES } from "@/lib/own-pages"
import type { Media } from "@/payload-types"

import { homePageData } from "./home"

it("the first button of the template's home leads to a page that is there", () => {
  const photograph = { id: 1 } as Media
  const { hero } = homePageData({ metaImage: photograph, contentImage: photograph })
  expect(OWN_PAGES).toContain(hero.links?.[0]?.link.url)
})
