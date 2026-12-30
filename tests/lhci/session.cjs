const { shopperOf } = require("../stack/users.mjs")
const { PAGES, STOREFRONT_URL } = require("./budgets.mjs")

// Who opens each page of the speed budget. Lighthouse CI runs this before each load, as its
// `puppeteerScript`, and clears no cookie between two loads. So it sets or takes away the cookie that
// Payload's sign-in gives, for every load.
const COOKIE = "payload-token"
const ROWS = new Map(PAGES.map((page) => [page.path, page]))

let token
async function signIn() {
  if (token) return token
  const { email, password } = shopperOf(0)
  const answer = await fetch(`${STOREFRONT_URL}/api/users/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  if (!answer.ok) throw new Error(`The sign-in answered ${answer.status}: is run.mjs's store up?`)
  token = (await answer.json()).token
  return token
}

module.exports = async (browser, { url }) => {
  const { pathname, search } = new URL(url)
  const row = ROWS.get(`${pathname}${search}`)
  const page = await browser.newPage()
  try {
    if (row?.as === "shopper") {
      const cookie = { name: COOKIE, url: STOREFRONT_URL, httpOnly: true, sameSite: "Lax" }
      await page.setCookie({ ...cookie, value: await signIn() })
    } else {
      await page.deleteCookie({ name: COOKIE, url: STOREFRONT_URL })
    }
  } finally {
    await page.close()
  }
}
