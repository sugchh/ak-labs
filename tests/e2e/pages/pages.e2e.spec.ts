import { expect, test } from "../fixtures"
import { faultsOf } from "./checks"
import { knownFaults, PAGES } from "./pages"

// Every page, at a phone's width and a laptop's (DEV-11): it opens where it should, and the automatic
// checks find nothing on it but what pages.ts lists.
for (const { path, as, faults } of PAGES) {
  test(`${path} opens, and holds no new fault`, async ({ page, shopper }, { project }) => {
    if (as === "shopper") {
      const { email, password } = shopper
      expect(await page.request.post("/api/users/login", { data: { email, password } })).toBeOK()
    }
    const address = path.replace("<theirs>", String(shopper.order))
    const answer = await page.goto(address)
    expect(answer?.status()).toBe(200)
    await expect(page.getByRole("main")).not.toBeEmpty()

    const found = await faultsOf(page)
    expect(new URL(page.url()).pathname).toBe(address)
    const rules = found.map(({ rule }) => rule).sort()
    expect(rules, JSON.stringify(found, null, 2)).toEqual(knownFaults(project.name, faults))
  })
}
