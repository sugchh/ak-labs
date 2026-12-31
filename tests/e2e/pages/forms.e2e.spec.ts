import type { Route } from "@playwright/test"

import { KEYS } from "../../stack/settings.mjs"
import { expect, type Page, signIn, test } from "../fixtures"

// A form's press (docs/spec/01-store-frame.md, "When the line drops or the store fails"): how it shows that
// it is working, and what it keeps and says when no answer comes. The template's forms stand here for the
// ones that later steps build from the same parts.

const NO_ANSWER = "Check your connection, then try again."
type Shopper = { email: string; password: string }

type Form = {
  name: string
  /** Opens the page and fills the form in, for a shopper who has just made an account, or for an admin. */
  open: (page: Page, shopper: Shopper, admin: Shopper) => Promise<void>
  /** What was typed, by the field's label. */
  typed: Record<string, string>
  /** The form's button, and the words that it takes while it works. */
  button: [string, string]
  /** What the press asks of the store. */
  asks: [method: string, path: RegExp]
  /** What the shopper reads once the press has worked. */
  done: (page: Page) => Promise<void>
}
const fill = async (page: Page, typed: Record<string, string>) => {
  for (const [label, words] of Object.entries(typed)) {
    await page.getByLabel(label, { exact: true }).fill(words)
  }
}

const ADDRESS = {
  "First name*": "Asha",
  "Last name*": "Sen",
  "Address line 1*": "12 Lake Road",
  "City*": "London",
  "Zip Code*": "WS11 1DB",
}
const fillAddress = async (page: Page) => {
  await page.getByRole("button", { name: "Add a new address" }).click()
  await fill(page, ADDRESS)
  await page.getByLabel("Country*").click()
  await page.getByRole("option", { name: "United Kingdom" }).click()
}
const FORMS: Form[] = [
  {
    name: "Sign in",
    typed: { Password: "not-for-production" },
    open: async (page, { email, password }) => {
      await page.goto("/login")
      await fill(page, { Email: email, Password: password })
    },
    button: ["Continue", "Signing in"],
    asks: ["POST", /^\/api\/users\/login$/],
    done: (page) => expect(page.getByRole("heading", { name: "Account settings" })).toBeVisible(),
  },
  {
    name: "Forgot password",
    typed: {},
    open: async (page, { email }) => {
      await page.goto("/forgot-password")
      await fill(page, { "Email address": email })
    },
    button: ["Forgot Password", "Sending the link"],
    asks: ["POST", /^\/api\/users\/forgot-password$/],
    done: (page) => expect(page.getByRole("heading", { name: "Request submitted" })).toBeVisible(),
  },
  {
    name: "Your details",
    typed: { Name: "Asha Sen" },
    open: async (page, shopper) => {
      await signIn(page, shopper)
      await page.goto("/account")
      // The form fills itself once the account is read, and takes away what was typed before.
      await expect(page.getByLabel("Email Address")).toHaveValue(shopper.email)
      await fill(page, { Name: "Asha Sen" })
    },
    button: ["Update Account", "Updating account"],
    asks: ["PATCH", /^\/api\/users\/\d+$/],
    done: (page) => expect(page.getByText("Successfully updated account.")).toBeVisible(),
  },
  {
    name: "a new password",
    typed: { "New password": "another-not-real", "Confirm password": "another-not-real" },
    open: async (page, shopper) => {
      await signIn(page, shopper)
      await page.goto("/account")
      await expect(page.getByLabel("Email Address")).toHaveValue(shopper.email)
      await page.getByRole("button", { name: "click here" }).click()
      await fill(page, {
        "New password": "another-not-real",
        "Confirm password": "another-not-real",
      })
    },
    button: ["Change Password", "Changing password"],
    asks: ["PATCH", /^\/api\/users\/\d+$/],
    done: (page) => expect(page.getByText("Successfully updated account.")).toBeVisible(),
  },
  {
    name: "a new address",
    typed: ADDRESS,
    open: async (page, shopper) => {
      await signIn(page, shopper)
      await page.goto("/account/addresses")
      await fillAddress(page)
    },
    button: ["Submit", "Saving"],
    asks: ["POST", /^\/api\/addresses$/],
    done: async (page) => {
      await expect(page.getByRole("dialog")).toBeHidden()
      await expect(page.getByText("12 Lake Road")).toBeVisible()
    },
  },
  {
    name: "Find my order",
    typed: { "Order ID": "1" },
    open: async (page, { email }) => {
      await page.goto("/find-order")
      await fill(page, { "Email address": email, "Order ID": "1" })
    },
    button: ["Find order", "Finding order"],
    asks: ["POST", /^\/find-order$/],
    done: (page) => expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible(),
  },
  {
    name: "a form on a written page",
    typed: { "Your message": "Is the runner back?" },
    // In the admin panel's preview: a visitor may not read what such a form asks for, so sees no field.
    open: async (page, { email }, admin) => {
      await signIn(page, admin)
      const preview = { path: "/contact", previewSecret: KEYS.PREVIEW_SECRET }
      await page.goto(`/next/preview?${new URLSearchParams(preview)}`)
      await fill(page, { "Your email": email, "Your message": "Is the runner back?" })
    },
    button: ["Send", "Sending"],
    asks: ["POST", /^\/api\/form-submissions$/],
    done: (page) => expect(page.getByText("Your message is with us.")).toBeVisible(),
  },
]
const CREATE_ACCOUNT: Form = {
  name: "Create account",
  typed: { "New password": "not-for-production", "Confirm Password": "not-for-production" },
  open: async (page, { email }) => {
    await page.goto("/create-account")
    await fill(page, {
      "Email Address": `first-${email}`,
      "New password": "not-for-production",
      "Confirm Password": "not-for-production",
    })
  },
  button: ["Create Account", "Creating account"],
  asks: ["POST", /^\/api\/users$/],
  done: (page) => expect(page.getByText("Account created successfully")).toBeVisible(),
}

/** Answers what the form asks of the store, and nothing else. It counts how often the form asked. */
async function answerForm(page: Page, form: Form, answer: (route: Route) => Promise<unknown>) {
  const [method, path] = form.asks
  let asked = 0
  await page.route(
    (url) => path.test(url.pathname),
    (route) => {
      if (route.request().method() !== method) return route.continue()
      asked += 1
      return answer(route)
    }
  )
  return { times: () => asked, stop: () => page.unrouteAll({ behavior: "ignoreErrors" }) }
}

for (const form of [...FORMS, CREATE_ACCOUNT]) {
  const [label, doing] = form.button
  test.describe(form.name, () => {
    // FRM-16 and FRM-36
    test("shows that it is working, and takes one press", async ({ page, newShopper, admin }) => {
      await form.open(page, newShopper, admin)
      const { promise: isTime, resolve: answer } = Promise.withResolvers<void>()
      const { times } = await answerForm(page, form, async (route) => {
        await isTime
        await route.continue()
      })
      const button = page.locator("button[type=submit]")
      await expect(button).toHaveAccessibleName(label)
      const { width } = (await button.boundingBox())!

      await button.dblclick()
      await expect(button).toHaveAccessibleName(doing)
      await expect(button.locator('[data-slot="spinner"]')).toBeVisible()
      await expect(button).toHaveAttribute("aria-disabled", "true")
      await expect(button).not.toHaveAttribute("disabled")
      expect((await button.boundingBox())!.width).toBe(width)
      // It keeps the keyboard's focus, and Enter there or in a field sends nothing more.
      await expect(button).toBeFocused()
      await page.keyboard.press("Enter")
      await page.locator("form input:visible").last().press("Enter")
      await expect(button).toHaveAccessibleName(doing)
      expect(times()).toBe(1)

      answer()
      await form.done(page)
      expect(times()).toBe(1)
    })

    // FRM-13
    for (const [when, cut] of Object.entries({
      "before the press": async (page: Page) => {
        await page.context().setOffline(true)
        return () => page.context().setOffline(false)
      },
      "after the store has acted": async (page: Page) => {
        const { times, stop } = await answerForm(page, form, async (route) => {
          const answer = await route.fetch()
          expect(answer.status()).toBeLessThan(400)
          await route.abort("connectionreset")
        })
        return async () => {
          expect(times()).toBe(1)
          await stop()
        }
      },
    })) {
      test(`keeps what was typed when the line is cut ${when}, and works once it is back`, async ({
        page,
        newShopper,
        admin,
      }) => {
        await form.open(page, newShopper, admin)
        const mend = await cut(page)
        const button = page.getByRole("button", { name: label, exact: true })
        await button.click()
        await expect(page.getByRole("alert").getByText(NO_ANSWER)).toBeVisible()
        await expect(button).toBeFocused()
        await expect(button).not.toHaveAttribute("aria-disabled")
        for (const [field, words] of Object.entries(form.typed)) {
          await expect(page.getByLabel(field, { exact: true })).toHaveValue(words)
        }

        await mend()
        await button.click()
        await form.done(page)
        await expect(page.getByText(NO_ANSWER)).toBeHidden()
      })
    }
  })
}

// FRM-13 and FRM-16. The page signs out as it opens, so its button is there for a press that was lost.
test.describe("Sign out", () => {
  const isSignedIn = async (page: Page) =>
    (await (await page.request.get("/api/users/me")).json()).user !== null

  test("says that it is working, then that it is done", async ({ page, newShopper }) => {
    await signIn(page, newShopper)
    const { promise: isTime, resolve: answer } = Promise.withResolvers<void>()
    await page.route("**/api/users/logout", async (route) => {
      await isTime
      await route.continue()
    })
    await page.goto("/logout")
    await expect(page.getByRole("status").getByText("Signing out")).toBeVisible()
    answer()
    await expect(page.getByRole("heading", { name: "Logged out successfully." })).toBeVisible()
    expect(await isSignedIn(page)).toBe(false)
  })

  for (const when of ["before the store has it", "after the store has acted"] as const) {
    test(`never says that it worked when the line is cut ${when}, and works once it is back`, async ({
      page,
      newShopper,
    }) => {
      await signIn(page, newShopper)
      let isLost = true
      const { promise: isTime, resolve: answer } = Promise.withResolvers<void>()
      await page.route("**/api/users/logout", async (route) => {
        if (!isLost) {
          await isTime
          return route.continue()
        }
        if (when === "after the store has acted") await route.fetch()
        await route.abort("connectionreset")
      })
      await page.goto("/logout")
      await expect(page.getByRole("alert").getByText(NO_ANSWER)).toBeVisible()
      await expect(page.getByText(/logged out/i)).toBeHidden()

      isLost = false
      const button = page.locator("button[type=submit]")
      await expect(button).toHaveAccessibleName("Sign out")
      await button.click()
      await expect(button).toHaveAccessibleName("Signing out")
      await expect(button).toBeFocused()
      answer()
      const done = when === "after the store has acted" ? /already logged out/ : /Logged out/
      await expect(page.getByRole("heading", { name: done })).toBeVisible()
      expect(await isSignedIn(page)).toBe(false)
    })
  }
})

test.describe("a form sent again after its answer was lost", () => {
  const loseAnswers = (page: Page, path: RegExp) =>
    page.route(
      (url) => path.test(url.pathname),
      async (route) => {
        await route.fetch()
        await route.abort("connectionreset")
      }
    )
  const press = (page: Page, name: string) =>
    page.getByRole("button", { name, exact: true }).click()
  const expectLost = (page: Page) =>
    expect(page.getByRole("alert").getByText(NO_ANSWER)).toBeVisible()

  test("saves an address once", async ({ page, newShopper, admin }) => {
    const { open } = FORMS.find(({ name }) => name === "a new address")!
    await open(page, newShopper, admin)
    await loseAnswers(page, /^\/api\/addresses$/)
    for (let time = 1; time <= 2; time += 1) {
      await press(page, "Submit")
      await expectLost(page)
    }
    await page.unrouteAll()
    await press(page, "Submit")
    await expect(page.getByRole("dialog")).toBeHidden()
    await expect(page.getByText("12 Lake Road")).toHaveCount(1)
    const saved = await page.request.get("/api/addresses")
    expect((await saved.json()).totalDocs).toBe(1)
  })

  test("says that a second email may come", async ({ page, newShopper, admin }) => {
    for (const [name, words] of [
      ["Forgot password", "If two emails come, use the link in the newer one."],
      ["Find my order", "If two emails come, the link in either opens your order."],
    ] as const) {
      const form = FORMS.find((each) => each.name === name)!
      await form.open(page, newShopper, admin)
      await loseAnswers(page, form.asks[1])
      await press(page, form.button[0])
      await expectLost(page)
      await page.unrouteAll()
      await press(page, form.button[0])
      await form.done(page)
      await expect(page.getByText(words)).toBeVisible()

      await form.open(page, newShopper, admin)
      await press(page, form.button[0])
      await form.done(page)
      await expect(page.getByText("If two emails come")).toBeHidden()
    }
  })

  test("never opens the account of somebody else who has that email", async ({
    page,
    newShopper,
  }) => {
    await page.goto("/create-account")
    await fill(page, {
      "Email Address": newShopper.email,
      "New password": "not-their-password",
      "Confirm Password": "not-their-password",
    })
    await loseAnswers(page, /^\/api\/users$/)
    await press(page, "Create Account")
    await expectLost(page)
    await page.unrouteAll()
    await press(page, "Create Account")
    await expect(page.getByRole("alert").getByText("already registered")).toBeVisible()
    await expect(page).toHaveURL("/create-account")
  })
})

// Signing in and out changes the page in place, and the shop plugin hears of neither by itself.
test.describe("after a sign-in by the form, with no page loaded since", () => {
  const cart = (page: Page) => page.getByRole("button", { name: /^Cart/ })
  const addApron = async (page: Page) => {
    await page.goto("/products/apron")
    await page.getByRole("button", { name: "Add to cart" }).click()
    await expect(cart(page)).toHaveText("Cart•1")
  }
  const openAddresses = async (page: Page) => {
    await page.getByRole("main").getByRole("link", { name: "Addresses" }).click()
    await expect(page).toHaveURL("/account/addresses")
  }

  for (const form of [FORMS[0]!, CREATE_ACCOUNT]) {
    test(`${form.name}: an address is saved, and the cart stays`, async ({
      page,
      newShopper,
      admin,
      isMobile,
    }) => {
      test.skip(isMobile, "a phone has no link to the addresses on the account's page")
      await addApron(page)
      await form.open(page, newShopper, admin)
      await page.getByRole("button", { name: form.button[0], exact: true }).click()
      await form.done(page)
      await expect(cart(page)).toHaveText("Cart•1")

      await openAddresses(page)
      await fillAddress(page)
      await page.getByRole("button", { name: "Submit" }).click()
      await expect(page.getByRole("dialog")).toBeHidden()
      await expect(page.getByText("12 Lake Road")).toBeVisible()
      await expect(page.getByText(NO_ANSWER)).toBeHidden()
      // It is the account's cart from now on, so another browser has it too.
      const carts = await page.request.get("/api/carts?depth=0")
      expect((await carts.json()).docs).toMatchObject([{ items: [{ quantity: 1 }] }])
    })
  }

  test("an answer from before it, that nobody is signed in, comes too late to count", async ({
    page,
    newShopper,
  }) => {
    // The template's own question. The shop plugin asks one of its own, with a query.
    const { promise: isSignedIn, resolve: answer } = Promise.withResolvers<void>()
    let isAnswered = false
    await page.route(/\/api\/users\/me$/, async (route) => {
      await isSignedIn
      await route.fulfill({ json: { user: null } })
      isAnswered = true
    })
    await addApron(page)
    await page.goto("/login")
    await fill(page, { Email: newShopper.email, Password: newShopper.password })
    await page.getByRole("button", { name: "Continue" }).click()
    await expect(page.getByRole("heading", { name: "Account settings" })).toBeVisible()
    answer()
    await expect.poll(() => isAnswered).toBe(true)
    await page.waitForTimeout(500)
    await expect(page).toHaveURL("/account")
    await expect(page.getByLabel("Email Address")).toHaveValue(newShopper.email)
    await expect(cart(page)).toHaveText("Cart•1")
  })

  test("signing out takes the account's cart from the page", async ({
    page,
    newShopper,
    isMobile,
  }) => {
    test.skip(isMobile, "a phone has no link to sign out on the account's page")
    await signIn(page, newShopper)
    await addApron(page)
    await page.goto("/account")
    await expect(cart(page)).toHaveText("Cart•1")
    await page.getByRole("main").getByRole("link", { name: "Log out" }).click()
    await expect(page.getByRole("heading", { name: "Logged out successfully." })).toBeVisible()
    await expect(cart(page)).toHaveText("Cart")
  })
})

test("an address is saved after the read of who is signed in was lost", async ({
  page,
  newShopper,
}) => {
  await signIn(page, newShopper)
  let isLost = true
  await page.route(/\/api\/users\/me/, (route) => (isLost ? route.abort() : route.continue()))
  await page.goto("/account/addresses")
  await fillAddress(page)
  isLost = false
  await page.getByRole("button", { name: "Submit" }).click()
  await expect(page.getByRole("dialog")).toBeHidden()
  await expect(page.getByText("12 Lake Road")).toBeVisible()
})

test("a signed-in shopper stays on the account's page while the store can't say who they are, and keeps what they type", async ({
  page,
  newShopper,
}) => {
  await signIn(page, newShopper)
  let isAway = true
  await page.route(/\/api\/users\/me/, (route) =>
    isAway ? route.fulfill({ status: 502, body: "Bad Gateway" }) : route.continue()
  )
  await page.goto("/account")
  const left: string[] = []
  page.on("framenavigated", (frame) => {
    if (!frame.url().endsWith("/account")) left.push(frame.url())
  })
  await fill(page, { Name: "Asha Sen" })
  const update = page.getByRole("button", { name: "Update Account" })
  await expect(update).toHaveAttribute("aria-disabled", "true")

  isAway = false
  await expect(page.getByLabel("Email Address")).toHaveValue(newShopper.email)
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Asha Sen")
  await update.click()
  await expect(page.getByText("Successfully updated account.")).toBeVisible()
  expect(left).toEqual([])
})

// The refusals keep their own words: a lost line isn't a wrong password, and the other way round.
test("a wrong password is refused in words of its own", async ({ page, newShopper }) => {
  await page.goto("/login")
  await fill(page, { Email: newShopper.email, Password: "wrong-one" })
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(
    page.getByRole("alert").getByText(/credentials provided\. Try again\./)
  ).toBeVisible()
  await expect(page.getByText(NO_ANSWER)).toBeHidden()
  await expect(page.getByLabel("Password", { exact: true })).toHaveValue("wrong-one")
})

// An error of the store's own is no wrong password, and it isn't being signed out: on a shared phone the
// session may still stand.
test("a store that breaks on a press says so, in words of its own", async ({
  page,
  newShopper,
}) => {
  const FAULT = "Something went wrong on our side. Try again."
  await page.goto("/login")
  await fill(page, { Email: newShopper.email, Password: newShopper.password })
  const errors = [{ message: "Something went wrong." }]
  await page.route(/\/api\/users\/log(in|out)$/, (route) =>
    route.fulfill({ status: 500, json: { errors } })
  )
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByRole("alert").getByText(FAULT)).toBeVisible()

  await signIn(page, newShopper)
  await page.goto("/logout")
  await expect(page.getByRole("alert").getByText(FAULT)).toBeVisible()
  await expect(page.getByText(/logged out/i)).toBeHidden()
  await page.unrouteAll()
  await page.getByRole("button", { name: "Sign out" }).click()
  await expect(page.getByRole("heading", { name: "Logged out successfully." })).toBeVisible()
})

// Next.js answers so when a release has changed what a page's form sends.
test("a form on a page left open across a release says to refresh it", async ({ page }) => {
  await page.goto("/find-order")
  await fill(page, { "Email address": "asha@example.com", "Order ID": "1" })
  await page.route("**/find-order", (route) =>
    route.fulfill({ status: 404, headers: { "x-nextjs-action-not-found": "1" }, body: "" })
  )
  await page.getByRole("button", { name: "Find order" }).click()
  await expect(
    page.getByRole("alert").getByText("This page is out of date. Refresh it to carry on.")
  ).toBeVisible()
  await expect(page.getByLabel("Order ID")).toHaveValue("1")
})
