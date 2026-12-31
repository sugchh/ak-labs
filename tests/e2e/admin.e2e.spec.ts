import { randomUUID } from "node:crypto"

import type { Request } from "@playwright/test"

import { expect, type Page, test } from "./fixtures"
import { login } from "../helpers/login"
import { photograph } from "../stack/photograph.mjs"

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

  // The store's pages listen for the admin panel on a draft alone (src/app/(store)/layout.tsx).
  test("the live preview shows a draft as it saves itself", async ({ page }) => {
    await page.goto("/admin/collections/pages")
    await page.getByRole("link", { name: "About", exact: true }).click()
    await page.getByRole("button", { name: "Live Preview" }).click()
    const preview = page.frameLocator("iframe#live-preview-iframe")
    await expect(preview.getByRole("heading", { name: "About the store" })).toBeVisible()

    await page.locator(".rich-text-lexical h1").first().click()
    await page.keyboard.press("ControlOrMeta+A")
    await page.keyboard.type("A draft about the store")
    await expect(preview.getByText("A draft about the store")).toBeVisible()
  })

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
    await expect(stall).toHaveText(["About us", old])
    await page.goto("/admin/globals/footer")

    expect(await save(changed, "/shop?sort=title")).toBe(200)
    await visitor.goto("/about")
    await expect(stall).toHaveText(["About us", changed])
    await expect(stall.last()).toHaveAttribute("href", "/shop?sort=title")

    // The form refuses an address that is no path of the store and no safe address, and says why.
    expect(await save(changed, "javascript:alert(1)")).toBe(400)
    await expect(page.getByText("Type a path of this store").first()).toBeVisible()

    expect(await save(old, "/shop?sort=-createdAt")).toBe(200)
    await visitor.goto("/about")
    await expect(stall).toHaveText(["About us", old])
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
