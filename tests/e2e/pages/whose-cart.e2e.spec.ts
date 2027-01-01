import type { APIRequestContext, Page } from "@playwright/test"

import { defined } from "@/lib/defined"

import { expect, signIn, test } from "../fixtures"

// Whose cart the page holds, with the store's answers in the worst order. The shop plugin reads the stored
// cart as a page loads, and whoever signs in may be quicker than that read, or than any other of its own.

/** Next.js's own handle on its router, for a page change that no link of the page makes. */
type NextWindow = { next: { router: { push: (path: string) => void } } }
type Shopper = { email: string; password: string }

const STORED_CART = /^\/api\/carts\/\d+$/
const SIGN_IN = /^\/api\/users\/login$/
const ME = /^\/api\/users\/me$/

/** What this case still holds back. */
const held = new Set<() => void>()

// The store may still be at work on a question as a case ends. Its answer is waited for then, since a
// browser that is gone fails the whole run and no case. A case that ended well has read all it asks for.
test.afterEach(async ({ page }) => {
  for (const letGo of held) letGo()
  held.clear()
  await page.unrouteAll({ behavior: "wait" })
})

/**
 * Holds back the store's answers to a path, or its first few, each as the store gave it when asked. Or it
 * holds back what is asked, so that the store hears of it only then.
 */
async function holdBack(
  page: Page,
  method: string,
  path: RegExp,
  { first = Infinity, what = "answer" }: { first?: number; what?: "answer" | "question" } = {}
) {
  let asked = 0
  let holds = 0
  let isLost = false
  let isOver = false
  const { promise: isTime, resolve } = Promise.withResolvers<void>()
  held.add(resolve)
  await page.route(
    (url) => path.test(url.pathname),
    async (route) => {
      if (route.request().method() !== method || asked === first || isOver) return route.fallback()
      asked += 1
      if (what === "question") {
        holds += 1
        await isTime
        return route.continue()
      }
      const answer = await route.fetch()
      holds += 1
      await isTime
      await (isLost ? route.abort("connectionreset") : route.fulfill({ response: answer }))
    }
  )
  return {
    times: () => asked,
    isHeld: () => expect.poll(() => holds).toBeGreaterThan(0),
    /** Holds back nothing that is asked from now on. */
    stop: () => {
      isOver = true
    },
    letGo: resolve,
    lose: () => {
      isLost = true
      resolve()
    },
  }
}

const cart = (page: Page) => page.getByRole("button", { name: /^Cart/ })

/** Changes the page in place, where it has no link of its own that leads there. */
async function goTo(page: Page, path: string) {
  await page.evaluate((to) => (window as unknown as NextWindow).next.router.push(to), path)
  await expect(page).toHaveURL(path)
}

async function addApron(page: Page) {
  await page.goto("/products/apron")
  await page.getByRole("button", { name: "Add to cart" }).click()
  await expect(cart(page)).toHaveText("Cart•1")
}

/** Puts an apron into the cart of a signed-in shopper, and waits until it is their account's. */
async function addApronSignedIn(page: Page, shopper: Shopper) {
  await signIn(page, shopper)
  await addApron(page)
  await expect.poll(() => cartsOfAccount(page)).toEqual([[1]])
  await expect.poll(() => page.evaluate(() => localStorage.getItem("cart_secret"))).toBeNull()
}

const FORMS = {
  "Sign in": {
    path: "/login",
    fields: { email: "Email", passwords: ["Password"] },
    button: "Continue",
  },
  "Create account": {
    path: "/create-account",
    fields: { email: "Email Address", passwords: ["New password", "Confirm Password"] },
    button: "Create Account",
  },
} as const
type Form = keyof typeof FORMS

async function fillIn(page: Page, form: Form, { email, password }: Shopper) {
  const { fields } = FORMS[form]
  await page.getByLabel(fields.email).fill(email)
  for (const label of fields.passwords) {
    await page.getByLabel(label, { exact: true }).fill(password)
  }
}
const press = (page: Page, form: Form) =>
  page.getByRole("button", { name: FORMS[form].button, exact: true }).click()

const isOnAccount = (page: Page) =>
  expect(page.getByRole("heading", { name: "Account settings" })).toBeVisible()

async function signInByForm(page: Page, shopper: Shopper) {
  await page.goto("/login")
  await fillIn(page, "Sign in", shopper)
  await press(page, "Sign in")
  await isOnAccount(page)
}

/** How many pieces each cart of the signed-in account holds, line by line. */
async function cartsOfAccount(page: Page) {
  const answer = await page.request.get("/api/carts?depth=0")
  const { docs } = (await answer.json()) as { docs: { items: { quantity: number }[] }[] }
  return docs.map(({ items }) => items.map(({ quantity }) => quantity))
}

/** Puts two aprons into a cart of the shopper's account, from another device. */
async function haveCartElsewhere(request: APIRequestContext, shopper: Shopper) {
  const signedIn = await request.post("/api/users/login", { data: shopper })
  const { user } = (await signedIn.json()) as { user: { id: number } }
  const found = await request.get("/api/products?where[slug][equals]=apron&depth=0")
  const { docs } = (await found.json()) as { docs: { id: number }[] }
  const items = [{ product: docs[0]!.id, quantity: 2 }]
  const data = { customer: user.id, currency: "USD", items }
  await expect(await request.post("/api/carts", { data })).toBeOK()
}

/** The account has the cart, the page shows it, and both hold after the next page load. */
async function expectCartOfAccount(page: Page, pieces: number, timeout?: number) {
  await expect.poll(() => cartsOfAccount(page), defined({ timeout })).toEqual([[pieces]])
  await expect(cart(page)).toHaveText(`Cart•${pieces}`)
  await page.goto("/products/apron")
  await expect(cart(page)).toHaveText(`Cart•${pieces}`)
  expect(await cartsOfAccount(page)).toEqual([[pieces]])
}

test.describe("a guest's cart goes to the account", () => {
  for (const form of ["Sign in", "Create account"] as const) {
    for (const when of ["before", "after"] as const) {
      test(`${form}: its read ends after the press and ${when} the sign-in's answer`, async ({
        page,
        newShopper,
      }) => {
        const shopper =
          form === "Sign in" ? newShopper : { ...newShopper, email: `first-${newShopper.email}` }
        await addApron(page)
        const read = await holdBack(page, "GET", STORED_CART)
        const answer = await holdBack(page, "POST", SIGN_IN)
        await page.goto(FORMS[form].path)
        await fillIn(page, form, shopper)
        await read.isHeld()
        await press(page, form)
        await answer.isHeld()
        if (when === "before") {
          read.letGo()
          await expect(cart(page)).toHaveText("Cart•1")
        }
        answer.letGo()
        await isOnAccount(page)
        read.letGo()
        await expectCartOfAccount(page, 1)
      })
    }
  }

  // An account that has a cart takes the guest's products into it, and any other takes the cart itself.
  for (const [account, pieces] of [
    ["with no cart", 1],
    ["with a cart", 3],
  ] as const) {
    const GIVE = pieces === 1 ? /^\/api\/carts\/\d+$/ : /^\/api\/carts\/\d+\/merge$/

    test(`an account ${account} takes it`, async ({ page, newShopper, request }) => {
      if (pieces === 3) await haveCartElsewhere(request, newShopper)
      await addApron(page)
      await signInByForm(page, newShopper)
      await expectCartOfAccount(page, pieces)
    })

    for (const when of ["before the store has it", "after the store has acted"] as const) {
      test(`an account ${account} takes it, once, though the line was cut ${when}`, async ({
        page,
        newShopper,
        request,
      }) => {
        if (pieces === 3) await haveCartElsewhere(request, newShopper)
        await addApron(page)
        let lost = 0
        await page.route(
          (url) => GIVE.test(url.pathname),
          async (route) => {
            if (route.request().method() === "GET" || lost > 0) return route.fallback()
            lost += 1
            if (when === "after the store has acted") await route.fetch()
            await route.abort("connectionreset")
          }
        )
        await signInByForm(page, newShopper)
        await expect.poll(() => lost).toBe(1)
        // The store is asked again after ten seconds.
        await expectCartOfAccount(page, pieces, 30_000)
      })
    }

    // BAG-18. Only the store knows whether the cart is gone, and no other refusal says so.
    test(`an account ${account} takes it after the store refused for a reason of its own`, async ({
      page,
      newShopper,
      request,
    }) => {
      if (pieces === 3) await haveCartElsewhere(request, newShopper)
      await addApron(page)
      let refused = 0
      await page.route(
        (url) => GIVE.test(url.pathname),
        (route) => {
          if (route.request().method() === "GET" || refused > 0) return route.fallback()
          refused += 1
          return route.fulfill({ status: 404, json: { errors: [{ message: "Not Found" }] } })
        }
      )
      await signInByForm(page, newShopper)
      await expect.poll(() => refused).toBe(1)
      await expect(cart(page)).toHaveText("Cart•1")
      // The store is asked again after ten seconds.
      await expectCartOfAccount(page, pieces, 30_000)
    })

    test(`an account ${account} takes it at the next page load, when the page closed too soon`, async ({
      page,
      newShopper,
      request,
    }) => {
      if (pieces === 3) await haveCartElsewhere(request, newShopper)
      await addApron(page)
      let lost = 0
      await page.route(
        (url) => GIVE.test(url.pathname),
        (route) => {
          if (route.request().method() === "GET") return route.fallback()
          lost += 1
          return route.abort("connectionreset")
        }
      )
      await signInByForm(page, newShopper)
      await expect.poll(() => lost).toBeGreaterThan(0)
      // Closed before the line is back, since the page asks again as soon as a read of its own ends.
      await page.goto("about:blank")
      await page.unrouteAll({ behavior: "wait" })
      // The page's own reads of the carts end while the store takes this one, and it isn't given twice.
      const gift = await holdBack(page, pieces === 1 ? "PATCH" : "POST", GIVE)
      await page.goto("/products/apron")
      await gift.isHeld()
      await expect(cart(page)).toHaveText(/^Cart•/)
      await page.waitForTimeout(1000)
      expect(gift.times()).toBe(1)
      gift.letGo()
      await expectCartOfAccount(page, pieces)
    })

    // The plugin forgets a cart whose read is lost, and takes whatever a late read brings for the cart.
    for (const how of [
      "is lost before the sign-in's answer",
      "is lost last",
      "ends last",
    ] as const) {
      test(`an account ${account} takes it when its read ${how}`, async ({
        page,
        newShopper,
        request,
      }) => {
        if (pieces === 3) await haveCartElsewhere(request, newShopper)
        await addApron(page)
        const read = await holdBack(page, "GET", STORED_CART, { first: 1 })
        const answer = await holdBack(page, "POST", SIGN_IN)
        await page.goto("/login")
        await fillIn(page, "Sign in", newShopper)
        await read.isHeld()
        await press(page, "Sign in")
        await answer.isHeld()
        if (how === "is lost before the sign-in's answer") {
          read.lose()
          await expect
            .poll(() => page.evaluate(() => localStorage.getItem("cart_secret")))
            .toBeNull()
        }
        answer.letGo()
        await isOnAccount(page)
        await expect.poll(() => cartsOfAccount(page)).toEqual([[pieces]])
        await expect(cart(page)).toHaveText(`Cart•${pieces}`)
        if (how === "is lost last") read.lose()
        else read.letGo()
        // Long enough for the page to take what came last, and to mend it.
        await page.waitForTimeout(1000)
        await expectCartOfAccount(page, pieces)
      })
    }

    for (const [product, path, before] of [
      ["the first product", /^\/api\/carts$/, 0],
      ["another", /^\/api\/carts\/\d+\/add-item$/, 1],
    ] as const) {
      for (const [what, words] of [
        ["answer", "is answered"],
        ["question", "reaches the store"],
      ] as const) {
        test(`an account ${account} takes it with ${product}, whose press ${words} after the sign-in`, async ({
          page,
          newShopper,
          request,
          isMobile,
        }) => {
          test.skip(!isMobile, "only the phone's menu leads to Sign in")
          if (pieces === 3) await haveCartElsewhere(request, newShopper)
          if (before === 1) await addApron(page)
          else await page.goto("/products/apron")
          const added = await holdBack(page, "POST", path, { what })
          await page.getByRole("button", { name: "Add to cart" }).click()
          await added.isHeld()
          await page.locator('nav button[data-slot="sheet-trigger"]').first().click()
          await page.getByRole("dialog").getByRole("link", { name: "Log in" }).click()
          await expect(page).toHaveURL("/login")
          await fillIn(page, "Sign in", newShopper)
          await press(page, "Sign in")
          await isOnAccount(page)
          // The sign-in has done all that it does by itself.
          await page.waitForTimeout(1000)
          added.letGo()
          await expectCartOfAccount(page, pieces + before)
        })
      }
    }

    test(`an account ${account} takes it, once, when Sign in is pressed twice`, async ({
      page,
      newShopper,
      request,
    }) => {
      if (pieces === 3) await haveCartElsewhere(request, newShopper)
      await addApron(page)
      await page.goto("/login")
      await expect(cart(page)).toHaveText("Cart•1")
      await fillIn(page, "Sign in", newShopper)
      const signIns = await holdBack(page, "POST", SIGN_IN)
      await page.getByRole("button", { name: "Continue" }).dblclick()
      await page.getByLabel("Password", { exact: true }).press("Enter")
      await signIns.isHeld()
      signIns.letGo()
      await isOnAccount(page)
      expect(signIns.times()).toBe(1)
      await expectCartOfAccount(page, pieces)
    })
  }

  test("a cart that a signed-in shopper starts before the page knows who they are", async ({
    page,
    newShopper,
  }) => {
    await signIn(page, newShopper)
    const who = await holdBack(page, "GET", ME)
    await addApron(page)
    who.letGo()
    await expectCartOfAccount(page, 1)
  })

  test("with what was added after its read was lost", async ({ page, newShopper }) => {
    await addApron(page)
    let isLost = true
    await page.route(
      (url) => STORED_CART.test(url.pathname),
      (route) => (isLost ? route.abort("connectionreset") : route.continue())
    )
    await page.goto("/products/hoodie")
    await expect.poll(() => page.evaluate(() => localStorage.getItem("cart"))).toBeNull()
    isLost = false
    await page.getByRole("button", { name: "Add to cart" }).click()
    await expect(cart(page)).toHaveText("Cart•1")
    await goTo(page, "/login")
    await fillIn(page, "Sign in", newShopper)
    await press(page, "Sign in")
    await isOnAccount(page)
    await expect.poll(() => cartsOfAccount(page)).toEqual([[1, 1]])
    await expect(cart(page)).toHaveText("Cart•2")
  })
})

const signedOut = (page: Page) =>
  expect(page.getByRole("heading", { name: "Logged out successfully." })).toBeVisible()

/** Opens the page that signs out, and lets it only once the store has given the answer that is held back. */
async function signOutWith(page: Page, read: { isHeld: () => Promise<void> }) {
  const signOut = await holdBack(page, "POST", /^\/api\/users\/logout$/, { what: "question" })
  await page.goto("/logout")
  await read.isHeld()
  signOut.letGo()
  await signedOut(page)
}

const ADDRESS = {
  firstName: "Asha",
  lastName: "Sen",
  addressLine1: "12 Lake Road",
  city: "London",
  postalCode: "WS11 1DB",
  country: "GB",
}

// An admin may read every address, so one of somebody else's is no sign that the page holds another's data.
for (const how of ["already", "by the form"] as const) {
  test(`an admin who signed in ${how} keeps a cart of their own beside a customer's address`, async ({
    page,
    admin,
    newShopper,
    request,
  }) => {
    await expect(await request.post("/api/users/login", { data: newShopper })).toBeOK()
    await expect(await request.post("/api/addresses", { data: ADDRESS })).toBeOK()
    // An admin of this case's own, since the cart stays with the account.
    const owner = { ...newShopper, email: `owner-${newShopper.email}` }
    await signIn(page, admin)
    const data = { ...owner, roles: ["admin"] }
    await expect(await page.request.post("/api/users", { data })).toBeOK()
    await page.context().clearCookies()

    let asked = 0
    page.on("request", (each) => {
      if (new URL(each.url()).pathname.startsWith("/api/")) asked += 1
    })
    if (how === "already") await signIn(page, owner)
    else await signInByForm(page, owner)
    await page.goto("/products/apron")
    await page.getByRole("button", { name: "Add to cart" }).click()
    await expect(cart(page)).toHaveText("Cart•1")
    // The page has read all that it needs, and asks for nothing more by itself.
    await page.waitForTimeout(1000)
    asked = 0
    await page.waitForTimeout(2000)
    expect(asked).toBe(0)
    await expect(cart(page)).toHaveText("Cart•1")
  })
}

test.describe("nobody gets the cart of whoever signed out", () => {
  const READS = {
    "the stored cart": [STORED_CART],
    "who is signed in": [ME],
    "their addresses": [/^\/api\/addresses$/],
  }

  for (const [name, [path]] of Object.entries(READS)) {
    test(`the page's read of ${name} is answered after the sign-out`, async ({
      page,
      newShopper,
    }) => {
      await addApronSignedIn(page, newShopper)
      await expect(await page.request.post("/api/addresses", { data: ADDRESS })).toBeOK()
      const read = await holdBack(page, "GET", path!)
      await signOutWith(page, read)
      read.letGo()
      // Long enough for the page to take what came last.
      await page.waitForTimeout(1000)
      await expect(cart(page)).toHaveText("Cart")
      // What the next one chooses on the same page goes into a cart of their own.
      await goTo(page, "/products/hoodie")
      await page.getByRole("button", { name: "Add to cart" }).click()
      await expect(cart(page)).toHaveText("Cart•1")
      await page.goto("/products/hoodie")
      await expect(cart(page)).toHaveText("Cart•1")
      await signIn(page, newShopper)
      expect(await cartsOfAccount(page)).toEqual([[1]])
    })

    for (const pieces of [0, 2]) {
      test(`the page's read of ${name} is answered after somebody else has signed in, with ${pieces || "no"} pieces of their own`, async ({
        page,
        newShopper,
        request,
      }) => {
        const other = { ...newShopper, email: `other-${newShopper.email}` }
        await expect(await request.post("/api/users", { data: other })).toBeOK()
        if (pieces) await haveCartElsewhere(request, other)
        await addApronSignedIn(page, newShopper)
        await expect(await page.request.post("/api/addresses", { data: ADDRESS })).toBeOK()
        const read = await holdBack(page, "GET", path!)
        await signOutWith(page, read)
        read.stop()
        await page.getByRole("main").getByRole("link", { name: "click here" }).last().click()
        await expect(page).toHaveURL("/login")
        await fillIn(page, "Sign in", other)
        await press(page, "Sign in")
        await isOnAccount(page)
        await page.waitForTimeout(1000)
        read.letGo()
        await page.waitForTimeout(1000)
        const shown = pieces ? `Cart•${pieces}` : "Cart"
        await expect(cart(page)).toHaveText(shown)
        await goTo(page, "/account/addresses")
        await expect(page.getByText("No addresses found.")).toBeVisible()
        await expect(page.getByText("12 Lake Road")).toBeHidden()
        await page.goto("/products/apron")
        await page.waitForTimeout(500)
        await expect(cart(page)).toHaveText(shown)
        expect(await cartsOfAccount(page)).toEqual(pieces ? [[pieces]] : [])
        await signIn(page, newShopper)
        expect(await cartsOfAccount(page)).toEqual([[1]])
      })
    }
  }

  for (const [account, pieces] of [
    ["with no cart", 1],
    ["with a cart", 3],
  ] as const) {
    test(`a sign-out waits until the account ${account} has the guest's`, async ({
      page,
      newShopper,
      request,
    }) => {
      if (pieces === 3) await haveCartElsewhere(request, newShopper)
      await addApron(page)
      const gift = await holdBack(
        page,
        pieces === 1 ? "PATCH" : "POST",
        pieces === 1 ? STORED_CART : /\/merge$/,
        { what: "question" }
      )
      await signInByForm(page, newShopper)
      await gift.isHeld()
      await goTo(page, "/logout")
      await expect(page.getByRole("status").getByText("Signing out")).toBeVisible()
      await page.waitForTimeout(500)
      gift.letGo()
      await signedOut(page)
      await expect(cart(page)).toHaveText("Cart")
      await page.goto("/products/apron")
      await page.waitForTimeout(1000)
      await expect(cart(page)).toHaveText("Cart")
      await signIn(page, newShopper)
      expect(await cartsOfAccount(page)).toEqual([[pieces]])
    })
  }

  test("the secret of a guest's cart opens nothing once an account has it", async ({
    page,
    newShopper,
    playwright,
    baseURL,
  }) => {
    await addApron(page)
    const [id, secret] = await page.evaluate(() => [
      localStorage.getItem("cart"),
      localStorage.getItem("cart_secret"),
    ])
    const anybody = await playwright.request.newContext(defined({ baseURL }))
    const open = async () => (await anybody.get(`/api/carts/${id}?secret=${secret}`)).status()
    expect(await open()).toBe(200)
    await signInByForm(page, newShopper)
    await expect.poll(() => cartsOfAccount(page)).toEqual([[1]])
    expect(await open()).toBe(404)
    await anybody.dispose()
  })
})
