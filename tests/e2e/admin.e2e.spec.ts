import { randomUUID } from "node:crypto"

import { expect, test } from "./fixtures"
import { login } from "../helpers/login"
import { photograph } from "../stack/photograph.mjs"

test.describe("Admin Panel", () => {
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

  // The seed gives this case a page, a category and a column of links of its own too.
  test("a link leaves the store's pages at the next visit once its page is unpublished or its category deleted, and comes back", async ({
    page,
    browser,
  }) => {
    const visitor = await (await browser.newContext()).newPage()
    const linksShown = async () => {
      await visitor.goto("/about")
      const fair = visitor.getByRole("contentinfo").getByRole("navigation", { name: "The fair" })
      return fair.getByRole("link").allTextContents()
    }
    const idOf = async (collection: string, slug: string) => {
      const found = await page.request.get(`/api/${collection}?where[slug][equals]=${slug}`)
      return (await found.json()).docs[0].id
    }
    const dates = `/api/pages/${await idOf("pages", "fair-dates")}`
    const publish = async (_status: "draft" | "published") =>
      expect(await page.request.patch(dates, { data: { _status } })).toBeOK()

    expect(await linksShown()).toEqual(["Fair dates", "Fair finds"])
    await publish("draft")
    expect(await linksShown()).toEqual(["Fair finds"])
    const finds = `/api/categories/${await idOf("categories", "fair-finds")}`
    expect(await page.request.delete(finds)).toBeOK()
    expect(await linksShown()).toEqual([])
    await publish("published")
    expect(await linksShown()).toEqual(["Fair dates"])
  })
})
