import type { Route } from "@playwright/test"

import { expect, type Page, test } from "../fixtures"

// A form's press (docs/spec/01-store-frame.md, "When the line drops or the store fails"): how it shows that
// it is working, and what it keeps and says when no answer comes. The template's forms stand here for the
// ones that later steps build from the same parts.

const NO_ANSWER = "Check your connection, then try again."
type Shopper = { email: string; password: string }

const signIn = async (page: Page, { email, password }: Shopper) =>
  expect(await page.request.post("/api/users/login", { data: { email, password } })).toBeOK()

type Form = {
  name: string
  /** Opens the page and fills the form in, for a shopper who has just made an account. */
  open: (page: Page, shopper: Shopper) => Promise<void>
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
      await page.getByRole("button", { name: "Add a new address" }).click()
      await fill(page, ADDRESS)
      await page.getByLabel("Country*").click()
      await page.getByRole("option", { name: "United Kingdom" }).click()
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
    test("shows that it is working, and takes one press", async ({ page, newShopper }) => {
      await form.open(page, newShopper)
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
      }) => {
        await form.open(page, newShopper)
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

  test("saves an address once", async ({ page, newShopper }) => {
    const { open } = FORMS.find(({ name }) => name === "a new address")!
    await open(page, newShopper)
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

  test("says that a second email may come", async ({ page, newShopper }) => {
    for (const [name, words] of [
      ["Forgot password", "If two emails come, use the link in the newer one."],
      ["Find my order", "If two emails come, the link in either opens your order."],
    ] as const) {
      const form = FORMS.find((each) => each.name === name)!
      await form.open(page, newShopper)
      await loseAnswers(page, form.asks[1])
      await press(page, form.button[0])
      await expectLost(page)
      await page.unrouteAll()
      await press(page, form.button[0])
      await form.done(page)
      await expect(page.getByText(words)).toBeVisible()

      await form.open(page, newShopper)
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
