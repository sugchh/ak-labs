import { expect, test } from "./fixtures"
import { login } from "../helpers/login"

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

  // The store's pages listen for the admin panel on a draft alone (src/app/(app)/layout.tsx).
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
})
