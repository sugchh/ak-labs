import { expect, test } from "../fixtures"
import { expectKnownFaults, PAGES } from "./pages"

// Every page, at a phone's width and a laptop's (DEV-11): it opens where it should, and the automatic
// checks find nothing on it but what pages.ts lists.
for (const { path, as, faults } of PAGES) {
  test(`${path} opens, and holds no new fault`, async ({ page, shopper }, { project }) => {
    if (as === "shopper") {
      const { email, password } = shopper
      await expect(
        await page.request.post("/api/users/login", { data: { email, password } })
      ).toBeOK()
    }
    const address = path.replace("<theirs>", String(shopper.order))
    const answer = await page.goto(address)
    expect(answer?.status()).toBe(200)
    await expect(page.getByRole("main")).not.toBeEmpty()

    await expectKnownFaults(page, project.name, faults)
    expect(new URL(page.url()).pathname).toBe(address)
  })
}
