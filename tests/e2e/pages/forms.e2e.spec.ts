import type { Route } from "@playwright/test"

import { KEYS } from "../../stack/settings.mjs"
import { expect, type Page, signIn, test } from "../fixtures"
import { heard, listen } from "./checks"

// A form's press (docs/spec/01-store-frame.md, "When the line drops or the store fails"): how it shows that
// it is working, and what it keeps and says when no answer comes. The template's forms stand here for the
// ones that later steps build from the same parts.

// Each form says first what didn't come, as the drawing Waiting does.
const NO_ANSWER = "Check your connection and try again."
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
  /** What the form says first of a press that got no answer. */
  lost?: string
  /** What the shopper reads once the press has worked. */
  done: (page: Page) => Promise<void>
  /** Why the store wouldn't, once it has answered REFUSAL. Find my order never says so. */
  refused?: string
}
/** What the store answers when it won't do what a form asks. */
const REFUSAL = "The store says no."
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
    lost: "We couldn’t sign you in.",
    done: (page) => expect(page.getByRole("heading", { name: "Account settings" })).toBeVisible(),
    refused: "There was an error with the credentials provided. Try again.",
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
    refused: "There was a problem while attempting to send you a password reset email. Try again.",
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
    refused: "There was a problem updating your account.",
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
    refused: "There was a problem updating your account.",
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
    refused: "There was a problem saving the address.",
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
    refused: REFUSAL,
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
  refused: REFUSAL,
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
        const words = `${form.lost ?? "No answer came."} ${NO_ANSWER}`
        await expect(page.getByRole("alert").getByText(words, { exact: true })).toBeVisible()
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

    // FRM-69
    test("reads out once that no answer came, and leaves the focus alone", async ({
      page,
      newShopper,
      admin,
    }) => {
      await listen(page)
      await form.open(page, newShopper, admin)
      await answerForm(page, form, (route) => route.abort("connectionreset"))
      const button = page.getByRole("button", { name: label, exact: true })
      const times = async () =>
        (await heard(page)).filter((words) => words.includes(NO_ANSWER)).length
      await button.press("Enter")
      await expect(page.getByText(NO_ANSWER)).toBeVisible()
      await expect.poll(times).toBe(1)
      await expect(button).toBeFocused()
    })

    const { refused } = form
    if (!refused) return
    // FRM-68
    test("gives the focus to the reason of a refusal, and once more when it is refused again", async ({
      page,
      newShopper,
      admin,
    }) => {
      await listen(page)
      await form.open(page, newShopper, admin)
      let isTime = Promise.resolve()
      await answerForm(page, form, async (route) => {
        await isTime
        await route.fulfill({ status: 400, json: { errors: [{ message: REFUSAL }] } })
      })
      const button = page.locator("button[type=submit]")
      const reason = page.getByText(refused, { exact: true })
      await button.click()
      await expect(reason).toBeFocused()
      await expect(reason).toBeInViewport({ ratio: 1 })

      // Again in the same words, which come once the store has answered the second press too.
      const { promise, resolve: answer } = Promise.withResolvers<void>()
      isTime = promise
      await button.press("Enter")
      await expect(button).toBeFocused()
      await expect(reason).toBeHidden()
      answer()
      await expect(reason).toBeFocused()
      // The focus has it read out, so nothing else may.
      expect(await heard(page)).not.toContain(refused)
    })
  })
}

// FRM-71. The same words for an empty email and for a mistyped one.
const EMAIL = "Enter your email, like name@example.com."

// FRM-68. What a form refuses by itself, before it asks the store. Each opens with one field that it won't take.
const REFUSED_FIELDS: {
  form: string
  open: (page: Page, shopper: Shopper) => Promise<void>
  button: string
  field: string
  words: string
}[] = [
  {
    form: "Sign in",
    open: async (page) => {
      await page.goto("/login")
    },
    button: "Continue",
    field: "Email",
    words: EMAIL,
  },
  {
    form: "Create account",
    open: async (page) => {
      await page.goto("/create-account")
      const typed = { "Email Address": "asha@example.com", "New password": "not-for-production" }
      await fill(page, { ...typed, "Confirm Password": "another" })
    },
    button: "Create Account",
    field: "Confirm Password",
    words: "The two passwords don’t match.",
  },
  {
    form: "Forgot password",
    open: async (page) => {
      await page.goto("/forgot-password")
    },
    button: "Forgot Password",
    field: "Email address",
    words: EMAIL,
  },
  {
    form: "Your details",
    open: async (page, shopper) => {
      await signIn(page, shopper)
      await page.goto("/account")
      await expect(page.getByLabel("Email Address")).toHaveValue(shopper.email)
      await fill(page, { Name: "Asha", "Email Address": "" })
    },
    button: "Update Account",
    field: "Email Address",
    words: EMAIL,
  },
  {
    form: "a new address",
    open: async (page, shopper) => {
      await signIn(page, shopper)
      await page.goto("/account/addresses")
      await fillAddress(page)
      await fill(page, { "City*": "" })
    },
    button: "Submit",
    field: "City*",
    words: "Enter your city.",
  },
  {
    form: "a new address's country",
    open: async (page, shopper) => {
      await signIn(page, shopper)
      await page.goto("/account/addresses")
      await page.getByRole("button", { name: "Add a new address" }).click()
      await fill(page, ADDRESS)
    },
    button: "Submit",
    field: "Country*",
    words: "Choose your country.",
  },
  {
    form: "Find my order",
    open: async (page) => {
      await page.goto("/find-order")
      await fill(page, { "Email address": "asha@example.com" })
    },
    button: "Find order",
    field: "Order ID",
    words: "Enter your order ID.",
  },
]
for (const { form, open, button, field, words } of REFUSED_FIELDS) {
  test(`a field that ${form} refuses has the focus and its words, both on the screen, after each press`, async ({
    page,
    newShopper,
  }) => {
    // So low that no form stands on the screen whole, as over a phone's keyboard.
    await page.setViewportSize({ width: page.viewportSize()!.width, height: 330 })
    await open(page, newShopper)
    const refused = page.getByLabel(field, { exact: true })
    const expectRead = async () => {
      await expect(refused).toBeFocused()
      await expect(refused).toHaveAttribute("aria-invalid", "true")
      await expect(refused).toHaveAccessibleDescription(words)
      await expect(refused).toBeInViewport({ ratio: 1 })
      await expect(page.getByText(words)).toBeInViewport({ ratio: 1 })
    }
    await expect(refused).not.toHaveAttribute("aria-invalid", "true")
    await page.getByRole("button", { name: button, exact: true }).click()
    await expectRead()

    // By the keyboard, from the field itself at the screen's lower edge. It takes the focus once more.
    await refused.evaluate((element) => {
      element.scrollIntoView({ block: "end", behavior: "instant" })
      element.addEventListener("focus", () => element.setAttribute("data-read-again", ""))
      element.closest("form")!.requestSubmit()
    })
    await expect(refused).toHaveAttribute("data-read-again")
    await expectRead()
  })
}

// FRM-71. Each form with its fields as they open, and the words under each one that it refuses. The browser's
// own bubble would hold back the press, and show itself over the first of them alone.
const EMPTY_FORMS: {
  form: string
  open: (page: Page, shopper: Shopper, admin: Shopper) => Promise<void>
  button: string
  /** What is typed wrong, by the field's label. */
  typed?: Record<string, string>
  words: Record<string, string>
}[] = [
  {
    form: "Sign in",
    open: async (page) => {
      await page.goto("/login")
    },
    button: "Continue",
    words: { Email: EMAIL, Password: "Enter your password." },
  },
  {
    form: "Create account",
    open: async (page) => {
      await page.goto("/create-account")
    },
    button: "Create Account",
    typed: { "Email Address": "asha@example" },
    words: {
      "Email Address": EMAIL,
      "New password": "Choose a password.",
      "Confirm Password": "Enter the same password again.",
    },
  },
  {
    form: "Forgot password",
    open: async (page) => {
      await page.goto("/forgot-password")
    },
    button: "Forgot Password",
    typed: { "Email address": "asha" },
    words: { "Email address": EMAIL },
  },
  {
    form: "Your details",
    open: async (page, shopper) => {
      await signIn(page, shopper)
      await page.goto("/account")
      await expect(page.getByLabel("Email Address")).toHaveValue(shopper.email)
    },
    button: "Update Account",
    typed: { "Email Address": "asha@" },
    words: { "Email Address": EMAIL, Name: "Enter your first and last name." },
  },
  {
    form: "a new password",
    open: async (page, shopper) => {
      await signIn(page, shopper)
      await page.goto("/account")
      await expect(page.getByLabel("Email Address")).toHaveValue(shopper.email)
      await page.getByRole("button", { name: "click here" }).click()
    },
    button: "Change Password",
    typed: { "Confirm password": "another" },
    words: {
      "New password": "Choose a new password.",
      "Confirm password": "The two passwords don’t match.",
    },
  },
  {
    form: "a new address",
    open: async (page, shopper) => {
      await signIn(page, shopper)
      await page.goto("/account/addresses")
      await page.getByRole("button", { name: "Add a new address" }).click()
    },
    button: "Submit",
    words: {
      "First name*": "Enter your first name.",
      "Last name*": "Enter your last name.",
      "Address line 1*": "Enter your house number and street.",
      "City*": "Enter your city.",
      "Zip Code*": "Enter your zip code.",
      "Country*": "Choose your country.",
    },
  },
  {
    form: "Find my order",
    open: async (page) => {
      await page.goto("/find-order")
    },
    button: "Find order",
    typed: { "Email address": "asha@example" },
    words: { "Email address": EMAIL, "Order ID": "Enter your order ID." },
  },
  {
    form: "a form on a written page",
    open: async (page, _, admin) => {
      await signIn(page, admin)
      const preview = { path: "/contact", previewSecret: KEYS.PREVIEW_SECRET }
      await page.goto(`/next/preview?${new URLSearchParams(preview)}`)
    },
    button: "Send",
    typed: { "Your email": "asha@" },
    words: { "Your email": EMAIL },
  },
  {
    form: "the checkout's email",
    open: async (page) => {
      await page.goto("/products/apron")
      await page.getByRole("button", { name: "Add to cart" }).click()
      await expect(page.getByRole("button", { name: /^Cart/ })).toHaveText("Cart•1")
      await page.goto("/checkout")
    },
    button: "Continue as guest",
    words: { "Email Address": EMAIL },
  },
]
for (const { form, open, button, typed = {}, words } of EMPTY_FORMS) {
  test(`${form}: a field that is empty or mistyped has the store's own words under it, and its first change takes them away`, async ({
    page,
    newShopper,
    admin,
  }) => {
    await open(page, newShopper, admin)
    await fill(page, typed)
    const field = (label: string) => page.getByLabel(label, { exact: true })
    await page.getByRole("button", { name: button, exact: true }).click()
    for (const [label, said] of Object.entries(words)) {
      await expect(field(label)).toHaveAccessibleDescription(said)
    }

    // FRM-70. A letter more is still a wrong email, and nobody is told so meanwhile.
    for (const [label, said] of Object.entries(words)) {
      if (label === "Country*") continue
      await field(label).press("End")
      await field(label).pressSequentially("x")
      await expect(field(label)).not.toHaveAttribute("aria-invalid", "true")
      await expect(field(label)).not.toHaveAccessibleDescription(said)
      await field(label).pressSequentially("y")
      await expect(field(label)).not.toHaveAttribute("aria-invalid", "true")
    }
    // The words come back at the next press.
    const [[first, said]] = Object.entries(words) as [[string, string]]
    await field(first).fill("")
    await page.getByRole("button", { name: button, exact: true }).click()
    await expect(field(first)).toHaveAccessibleDescription(said)
  })
}

// FRM-70. What a form says of a press, a refusal or a lost line, is over once anything in it is typed anew.
test("the words of a form's last press go at the first change to any of its fields", async ({
  page,
  newShopper,
}) => {
  await page.goto("/login")
  await fill(page, { Email: newShopper.email, Password: "wrong-one" })
  const button = page.getByRole("button", { name: "Continue" })
  for (const [words, cut] of [
    [/credentials provided\. Try again\./, async () => {}],
    [NO_ANSWER, () => page.context().setOffline(true)],
  ] as const) {
    await cut()
    await button.click()
    await expect(page.getByText(words)).toBeVisible()
    await page.getByLabel("Password", { exact: true }).press("End")
    await page.keyboard.type("x")
    await expect(page.getByText(words)).toHaveCount(0)
  }
})

// Two fields that one check is about.
test("the words that two passwords differ go at a change to either", async ({ page }) => {
  await page.goto("/create-account")
  const typed = { "Email Address": "asha@example.com", "New password": "not-for-production" }
  await fill(page, { ...typed, "Confirm Password": "another" })
  for (const label of ["New password", "Confirm Password"]) {
    await page.getByRole("button", { name: "Create Account" }).click()
    await expect(page.getByText("The two passwords don’t match.")).toBeVisible()
    await page.getByLabel(label, { exact: true }).press("End")
    await page.keyboard.type("x")
    await expect(page.getByText("The two passwords don’t match.")).toHaveCount(0)
  }
})

// FRM-65. Every form waits by the same two parts of lib/answers.ts and lib/send.ts: Sign in sends to Payload's
// own API, and Find my order calls a server action.
for (const name of ["Sign in", "Find my order"]) {
  test(`${name}: a press that gets no answer in ten seconds ends, and a late answer changes nothing`, async ({
    page,
    newShopper,
    admin,
  }) => {
    const form = FORMS.find((each) => each.name === name)!
    await form.open(page, newShopper, admin)
    const { promise: isTime, resolve: goOn } = Promise.withResolvers<void>()
    const { times, stop } = await answerForm(page, form, async (route) => {
      const answer = await route.fetch()
      await isTime
      // The browser may have given the request up by now.
      await route.fulfill({ response: answer }).catch(() => {})
    })
    const button = page.locator("button[type=submit]")
    const pressed = Date.now()
    await button.click()
    await expect(button).toHaveAccessibleName(form.button[1])
    await expect(page.getByRole("alert").getByText(NO_ANSWER)).toBeVisible()
    expect(Date.now() - pressed).toBeGreaterThan(9_900)
    expect(Date.now() - pressed).toBeLessThan(13_000)
    await expect(button).toHaveAccessibleName(form.button[0])
    await expect(button).toBeFocused()

    const { pathname } = new URL(page.url())
    goOn()
    await page.waitForTimeout(1_000)
    await expect(page).toHaveURL(pathname)
    await expect(page.getByRole("alert").getByText(NO_ANSWER)).toBeVisible()
    for (const [field, words] of Object.entries(form.typed)) {
      await expect(page.getByLabel(field, { exact: true })).toHaveValue(words)
    }
    expect(times()).toBe(1)
    await stop()
    await button.click()
    await form.done(page)
  })
}

// FRM-65. Next.js sends the presses of its own forms one after the other, and would keep the next one for ever.
test("Find my order: the next press is sent though the one before it never gets an answer", async ({
  page,
  newShopper,
  admin,
}) => {
  const form = FORMS.find(({ name }) => name === "Find my order")!
  await form.open(page, newShopper, admin)
  let asked = 0
  const { stop } = await answerForm(page, form, async (route) => {
    asked += 1
    if (asked > 1) await route.continue()
  })
  const button = page.getByRole("button", { name: form.button[0], exact: true })
  await button.click()
  await expect(page.getByRole("alert").getByText(NO_ANSWER)).toBeVisible()
  await button.click()
  await form.done(page)
  expect(asked).toBe(2)
  await stop()
})

// FRM-68. The pressed button goes with its form, so the words that take the form's place take the focus too.
for (const [name, words] of [
  ["Forgot password", "Check your email for a link"],
  ["Find my order", "we've sent you an email with a link"],
  ["a form on a written page", "Your message is with us."],
] as const) {
  test(`${name}: the words that it has gone take the focus`, async ({
    page,
    newShopper,
    admin,
  }) => {
    const form = FORMS.find((each) => each.name === name)!
    await form.open(page, newShopper, admin)
    await page.getByRole("button", { name: form.button[0], exact: true }).click()
    const answer = page.locator(":focus")
    await expect(answer).toContainText(words)
    await expect(answer).toBeInViewport({ ratio: 1 })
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
    await expect(page.getByText("already registered")).toBeFocused()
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
  await expect(page.getByText(/credentials provided\. Try again\./)).toBeFocused()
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
