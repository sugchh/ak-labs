import { randomUUID } from "node:crypto"

import type { Request } from "@playwright/test"

import { expect, type Page, test } from "./fixtures"
import { login } from "../helpers/login"
import { storeFaultsOf } from "./pages/checks"
import { photograph } from "../stack/photograph.mjs"
import { line, richText, say } from "../stack/rich-text"
import { KEYS } from "../stack/settings.mjs"

test.describe("Admin Panel", () => {
  // One after the other, since two of them change the footer: a category that one deletes fails the other's save.
  test.describe.configure({ mode: "default" })

  test.beforeEach(async ({ page, admin }) => {
    await login({ page, user: admin })
  })

  test("can navigate to dashboard", async ({ page }) => {
    await page.goto("/admin")
    await expect(page).toHaveURL("/admin")
    const dashboardArtifact = page.locator('span[title="Dashboard"]').first()
    await expect(dashboardArtifact).toBeVisible()
  })

  test("can navigate to list view", async ({ page }) => {
    await page.goto("/admin/collections/users")
    // The list writes its own page and length after the address.
    await expect(page).toHaveURL(/\/admin\/collections\/users(\?|$)/)
    const listViewArtifact = page.locator("h1", { hasText: "Users" }).first()
    await expect(listViewArtifact).toBeVisible()
  })

  test("can navigate to edit view", async ({ page }) => {
    await page.goto("/admin/collections/users/create")
    await expect(page).toHaveURL(/\/admin\/collections\/users\/[a-zA-Z0-9-_]+/)
    const editViewArtifact = page.locator('input[name="email"]')
    await expect(editViewArtifact).toBeVisible()
  })

  test("a photograph is uploaded, and the store serves it as it was", async ({ page }) => {
    const [name, buffer] = [`${randomUUID()}.webp`, await photograph(200)]
    await page.goto("/admin/collections/media/create")
    await page.locator('input[type="file"]').setInputFiles({ name, buffer, mimeType: "image/webp" })
    await page.locator('input[name="alt"]').fill("A bowl")
    await page.locator("#action-save").click()
    await expect(page.getByText("Media successfully created")).toBeVisible()
    await expect(page).toHaveURL(/\/admin\/collections\/media\/\d+/)

    const served = await page.request.get(`/api/media/file/${name}`)
    expect(buffer.equals(await served.body())).toBe(true)
  })

  // Payload saves the first draft of these two while it draws the form, and Next.js refuses to have a page
  // drawn again from there (hooks/redrawFrame.ts).
  for (const collection of ["pages", "products"]) {
    test(`the form of a new document opens, in ${collection}`, async ({ page }) => {
      await page.goto(`/admin/collections/${collection}/create`)
      await expect(page).toHaveURL(new RegExp(`/admin/collections/${collection}/\\d+$`))
      await expect(page.locator("input#field-title")).toBeVisible()
    })
  }

  // The store's pages listen for the admin panel on a draft alone (src/app/(store)/layout.tsx).
  test("the live preview shows a draft as it saves itself", async ({ page }) => {
    await page.goto("/admin/collections/pages")
    await page.getByRole("link", { name: "About the stall", exact: true }).click()
    await page.getByRole("button", { name: "Live Preview" }).click()
    const preview = page.frameLocator("iframe#live-preview-iframe")
    await expect(preview.getByRole("heading", { name: "About the stall" })).toBeVisible()

    await page.locator('input[name="title"]').fill("A draft about the stall")
    await expect(preview.getByRole("heading", { name: "A draft about the stall" })).toBeVisible()
    await page.locator('input[name="hero.greeting"]').fill("Aaiye!")
    await expect(preview.getByText("Aaiye!")).toBeVisible()
  })

  // CAT-63. Each section with nothing, one thing, as many as it is drawn with, and three times as many, but
  // for the photographs, of which there are six at most. Visitors never see the draft.
  for (const { many, photographs, paragraphs, statements } of [
    { many: "nothing", photographs: 0, paragraphs: 0, statements: 0 },
    { many: "one of each", photographs: 1, paragraphs: 1, statements: 1 },
    { many: "about half", photographs: 4, paragraphs: 2, statements: 2 },
    { many: "three times as much as drawn", photographs: 6, paragraphs: 9, statements: 9 },
  ]) {
    test(`About holds ${many} in its sections, on a phone and on a laptop`, async ({ page }) => {
      test.setTimeout(120_000)
      const { doc, address } = await addressOf(page, "pages", "about")
      const { docs: media } = await (await page.request.get("/api/media?limit=1")).json()
      const each = <Thing>(count: number, thing: (at: number) => Thing) =>
        Array.from({ length: count }, (_, at) => thing(at))
      const words = "It helps artisans from different regions of India earn a decent livelihood."
      const saved = await page.request.patch(`${address}?draft=true`, {
        data: {
          title: "About the stall",
          hero: {
            ...doc.hero,
            greeting: photographs > 0 ? "Namaskar!" : "",
            photographs: each(photographs, () => media[0].id),
          },
          layout: [
            {
              blockType: "band",
              heading: paragraphs > 0 ? "Everyone who runs the stall, and why they started it" : "",
              richText: richText(...each(paragraphs, () => line(say(words)))),
            },
            {
              blockType: "statements",
              heading: "How the stall works",
              statements: each(statements, (at) => ({
                icon: "box",
                title: at % 2 ? "Wrapped" : "Photographed by us just as each piece is",
                text: at % 3 ? words : "",
              })),
            },
          ],
        },
      })
      expect(saved).toBeOK()
      const { PREVIEW_SECRET: previewSecret } = KEYS
      for (const width of [360, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 })
        await page.goto(`/next/preview?${new URLSearchParams({ path: "/about", previewSecret })}`)
        await expect(page).toHaveURL("/about")
        const main = page.getByRole("main")
        await expect(main.getByRole("img")).toHaveCount(photographs)
        await expect(main.getByRole("heading", { level: 3 })).toHaveCount(statements)
        // The opening, and each section that holds something.
        await expect(main.locator("section")).toHaveCount(
          [paragraphs, statements].filter(Boolean).length
        )
        expect(await storeFaultsOf(page), `${width} px`).toEqual([])
      }
    })
  }

  // The page is drawn ahead of its visits and kept, so a change has to have it drawn again. The seed gives
  // this case a link of its own (tests/stack/seed.ts), and the case puts it back.
  test("a link changed in the settings changes the store's pages at the next visit", async ({
    page,
    browser,
  }) => {
    const visitor = await (await browser.newContext()).newPage()
    const stall = visitor
      .getByRole("contentinfo")
      .getByRole("navigation", { name: "The stall" })
      .getByRole("link")
    const save = async (label: string, url: string) => {
      await page.locator('input[name="columns.1.links.1.link.label"]').fill(label)
      await page.locator('input[name="columns.1.links.1.link.url"]').fill(url)
      const saved = page.waitForResponse(
        (answer) =>
          /\/api\/globals\/footer/.test(answer.url()) && answer.request().method() === "POST"
      )
      await page.locator("#action-save").click()
      return (await saved).status()
    }
    const [old, changed] = ["New this week", `Today, ${randomUUID().slice(0, 8)}`]

    await visitor.goto("/about")
    await expect(stall).toHaveText(["About the stall", old])
    await page.goto("/admin/globals/footer")

    expect(await save(changed, "/shop?sort=title")).toBe(200)
    await visitor.goto("/about")
    await expect(stall).toHaveText(["About the stall", changed])
    await expect(stall.last()).toHaveAttribute("href", "/shop?sort=title")

    // The form refuses an address that is no path of the store and no safe address, and says why.
    expect(await save(changed, "javascript:alert(1)")).toBe(400)
    await expect(page.getByText("Type a path of this store").first()).toBeVisible()

    expect(await save(old, "/shop?sort=-createdAt")).toBe(200)
    await visitor.goto("/about")
    await expect(stall).toHaveText(["About the stall", old])
  })

  // A moment after each change the form asks the store about its fields, and it gives a save no wait. So the
  // question can leave before the save, and its answer, which knows of no refusal, can come after one.
  for (const { what, open, field, wrong, right, words } of [
    {
      what: "a setting",
      open: (page: Page) => page.goto("/admin/globals/header"),
      field: "links.0.link.url",
      wrong: "javascript:alert(1)",
      right: "/shop",
      words: /^Type a path of this store/,
    },
    {
      what: "a collection",
      open: async (page: Page) => {
        await page.goto("/admin/collections/categories")
        await page.getByRole("link", { name: "Jewellery", exact: true }).click()
      },
      field: "title",
      wrong: "",
      right: "Jewellery",
      words: /^This field is required/,
    },
  ]) {
    test(`the reason for a refused save stays beside its field in ${what}, whatever answer comes late`, async ({
      page,
    }) => {
      await open(page)
      const input = page.locator(`input[name="${field}"]`)
      await expect(input).toHaveValue(right)
      const isQuestion = (request: Request) =>
        request.method() === "POST" && Boolean(request.postData()?.includes('"form-state"'))
      const { promise: isRefused, resolve: answer } = Promise.withResolvers<void>()
      await page.route(
        (url) => url.pathname.startsWith("/admin/"),
        async (route) => {
          if (isQuestion(route.request())) await isRefused
          await route.continue()
        }
      )
      const asked = page.waitForRequest(isQuestion)
      const answered = page.waitForResponse((late) => isQuestion(late.request()))
      await input.fill(wrong)
      await asked
      await page.locator("#action-save").click()
      const reason = page.getByText(words)
      await expect(reason).toBeVisible()

      answer()
      await (await answered).finished()
      await page.waitForTimeout(500)
      await expect(reason).toBeVisible()

      // It goes with what it was about.
      await input.fill(right)
      await expect(reason).toBeHidden()
    })
  }

  // The links of a column that the seed keeps for the two cases below, with a page, a category and a product.
  /** The names of the fair's links, as a visitor's next page shows them. */
  const fairLinks = async (visitor: Page) => {
    await visitor.goto("/about")
    const fair = visitor.getByRole("contentinfo").getByRole("navigation", { name: "The fair" })
    return fair.getByRole("link").allTextContents()
  }
  const addressOf = async (page: Page, collection: string, slug: string) => {
    const found = await page.request.get(`/api/${collection}?where[slug][equals]=${slug}&depth=1`)
    const [doc] = (await found.json()).docs
    return { doc, address: `/api/${collection}/${doc.id}` }
  }

  // FRM-3: the one product of Fair finds is sold as options, so its stock is theirs.
  test("a link to a category leaves the store's pages at the next visit once nothing of it can be bought, and comes back", async ({
    page,
    browser,
  }) => {
    const visitor = await (await browser.newContext()).newPage()
    const { doc, address } = await addressOf(page, "products", "fair-lamp")
    const option = `/api/variants/${doc.variants.docs[0].id}`
    const save = async (at: string, data: object) =>
      expect(await page.request.patch(at, { data })).toBeOK()

    expect(await fairLinks(visitor)).toEqual(["Fair dates", "Fair finds"])
    await save(option, { inventory: 0 })
    expect(await fairLinks(visitor)).toEqual(["Fair dates"])
    await save(option, { inventory: 1 })
    expect(await fairLinks(visitor)).toEqual(["Fair dates", "Fair finds"])
    // With a draft over it, as the form keeps one by itself while the store owner types.
    await save(`${address}?draft=true`, { title: "Fair lamp, a draft" })
    expect(await fairLinks(visitor)).toEqual(["Fair dates", "Fair finds"])
    await save(address, { _status: "draft" })
    expect(await fairLinks(visitor)).toEqual(["Fair dates"])
    await save(address, { _status: "published" })
    expect(await fairLinks(visitor)).toEqual(["Fair dates", "Fair finds"])
  })

  test("a link leaves the store's pages at the next visit once its page is unpublished or its category deleted, and comes back", async ({
    page,
    browser,
  }) => {
    const visitor = await (await browser.newContext()).newPage()
    const { address: dates } = await addressOf(page, "pages", "fair-dates")
    const publish = async (_status: "draft" | "published") =>
      expect(await page.request.patch(dates, { data: { _status } })).toBeOK()

    expect(await fairLinks(visitor)).toEqual(["Fair dates", "Fair finds"])
    // With a draft over it, as the form keeps one by itself while the store owner types.
    const draft = await page.request.patch(`${dates}?draft=true`, { data: { title: "Fairs" } })
    expect(draft).toBeOK()
    expect(await fairLinks(visitor)).toEqual(["Fair dates", "Fair finds"])
    await publish("draft")
    expect(await fairLinks(visitor)).toEqual(["Fair finds"])
    const { address: finds } = await addressOf(page, "categories", "fair-finds")
    expect(await page.request.delete(finds)).toBeOK()
    expect(await fairLinks(visitor)).toEqual([])
    await publish("published")
    expect(await fairLinks(visitor)).toEqual(["Fair dates"])
  })
})
