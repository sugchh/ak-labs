import { expect, type Page, test } from "./fixtures"

test.describe("Frontend", () => {
  const testPaymentDetails = {
    cardNumber: "5454 5454 5454 5454",
    expiryDate: "0330",
    cvc: "737",
    postcode: "WS11 1DB",
  }

  test("can go on homepage", async ({ page }) => {
    await page.goto("/")

    await expect(page).toHaveTitle(/Payload Ecommerce Template/)

    const heading = page.locator("h1").first()

    await expect(heading).toHaveText("Payload Ecommerce Template")
  })

  // Payload asks a new browser for its colour scheme with a header, Critical-CH, that makes it ask for
  // the page again. On a phone that took half a second, and only the admin panel draws itself by it.
  test("a new shopper's browser asks for a page once, and the admin panel may ask twice", async ({
    page,
  }) => {
    for (const address of ["/", "/shop"]) {
      const answer = await page.goto(address)
      expect(answer!.request().redirectedFrom(), address).toBeNull()
    }
    const panel = await page.goto("/admin/login")
    expect(panel!.headers()["critical-ch"]).toBe("Sec-CH-Prefers-Color-Scheme")
  })

  test("the links to the shop after a sign-out and from an empty checkout open it", async ({
    page,
  }) => {
    for (const [from, name] of [
      ["/logout", "Click here"],
      ["/checkout", "Continue shopping?"],
    ] as const) {
      await page.goto(from)
      await page.getByRole("main").getByRole("link", { name, exact: true }).click()
      await expect(page).toHaveURL("/shop")
      await expect(page.getByRole("heading", { level: 1, name: "All pieces" })).toBeVisible()
    }
  })

  test("can sign up and subsequently login", async ({ page }) => {
    await logoutAndExpectSuccess(page)

    await page.goto("/create-account")

    const emailInput = page.locator('input[name="email"]')
    const passwordInput = page.locator('input[name="password"]')
    const confirmPasswordInput = page.locator('input[name="passwordConfirm"]')
    const email = `test-${Date.now()}@test.com`
    const password = `test`

    await emailInput.fill(email)
    await passwordInput.fill(password)
    await confirmPasswordInput.fill(password)

    const submitButton = page.locator('button[type="submit"]')
    await submitButton.click()
    const successMessage = page.locator("text=Account created successfully")
    await expect(successMessage).toBeVisible()

    await logoutAndExpectSuccess(page)
    await loginFromUI(page, { email, password })
  })

  test("can add products to cart", async ({ page }) => {
    await addToCartAndConfirm(page, {
      productName: "Test Product",
      productSlug: "test-product",
    })
  })

  test("can add product with variant to cart", async ({ page }) => {
    await addToCartAndConfirm(page, {
      productName: "Test Product With Variants",
      productSlug: "test-product-variants",
      variant: "Payload",
    })
  })

  test("can remove products from cart", async ({ page }) => {
    await addToCartAndConfirm(page, {
      productName: "Test Product",
      productSlug: "test-product",
    })

    await removeFromCartAndConfirm(page)
  })

  test("can remove products with variants from cart", async ({ page }) => {
    await addToCartAndConfirm(page, {
      productName: "Test Product With Variants",
      productSlug: "test-product-variants",
      variant: "Payload",
    })

    await removeFromCartAndConfirm(page)
  })

  test("should retain cart content on hard refresh", async ({ page }) => {
    await addToCartAndConfirm(page, {
      productName: "Test Product",
      productSlug: "test-product",
    })

    await page.reload()

    const cartCount = page.locator('button[data-slot="sheet-trigger"] span').last()
    await cartCount.click()

    const productInCart = page.getByRole("dialog").getByText("Test Product")
    await expect(productInCart).toBeVisible()
  })

  test("can view and sort via search page", async ({ page }) => {
    await page.goto("/shop")

    // A list that streams in stands twice in the page for a moment, and once in its main part.
    const productCard = page.getByRole("main").locator(`a[href="/products/test-product"]`)
    await productCard.waitFor({ state: "visible" })
    await expect(productCard).toBeVisible()

    const firstCard = page.locator("div.grid > a").first()
    const title = firstCard.locator("div.font-mono > div").first()
    await expect(title).not.toHaveText("Hoodie")

    const priceSort = page.getByText("Price: Low to high")
    await priceSort.click()
    await expect(page).toHaveURL(/\/shop\?sort=priceInUSD/)

    await expect(title).toHaveText("Hoodie")
  })

  test("authenticated users can view account", async ({ page, newShopper }) => {
    await loginFromUI(page, newShopper)

    await page.goto("/account")

    const heading = page.locator("h1").first()
    await expect(heading).toHaveText("Account settings")
  })

  test("authenticated users can update their name", async ({ page, newShopper }) => {
    await loginFromUI(page, newShopper)

    await page.goto("/account")

    const heading = page.locator("h1").first()
    await expect(heading).toHaveText("Account settings")

    // The form fills itself once the account is read, and takes away what was typed before.
    await expect(page.locator('input[name="email"]')).toHaveValue(newShopper.email)
    const nameInput = page.locator('input[name="name"]')
    const newName = `Test User`
    await nameInput.fill(newName)

    const updateButton = await page.getByRole("button", { name: "Update Account" })
    await updateButton.click()

    const successMessage = page.locator("text=Successfully updated account")
    await expect(successMessage).toBeVisible()
  })

  test("authenticated users can view orders page", async ({ page, newShopper }) => {
    await loginFromUI(page, newShopper)

    await page.goto("/orders")

    const heading = page.locator("h1").first()
    await expect(heading).toHaveText("Orders")
  })

  test("authenticated users can view order details", async ({ page, newShopper }) => {
    await loginFromUI(page, newShopper)
    await addToCartAndConfirm(page, {
      productName: "Test Product",
      productSlug: "test-product",
    })

    await checkout(page, testPaymentDetails)

    await expectOrderIsDisplayed(page)
  })

  test("authenticated customers cannot access /admin", async ({ page, newShopper }) => {
    await loginFromUI(page, newShopper)
    await page.goto("/admin")
    const heading = page.locator("h1").first()
    await expect(heading).toContainText("Unauthorized")
  })

  test("Guest can create and view order", async ({ page }) => {
    await logoutAndExpectSuccess(page)
    await addToCartAndConfirm(page, {
      productName: "Test Product",
      productSlug: "test-product",
    })

    await checkout(page, testPaymentDetails, "guest@test.com")
    await expectOrderIsDisplayed(page)
  })

  test("Guest can view their order using /find-order", async ({ page }) => {
    await logoutAndExpectSuccess(page)
    await addToCartAndConfirm(page, {
      productName: "Test Product",
      productSlug: "test-product",
    })

    const guestEmail = "guest@test.com"

    await checkout(page, testPaymentDetails, guestEmail)

    const orderHeader = await page.locator("h1.text-sm.uppercase.font-mono > span").textContent()
    const orderNumber = orderHeader?.replace(/^Order #/, "").trim()

    await page.goto("/find-order")
    const orderNumberInput = page.locator('input[name="orderID"]')
    const emailInput = page.locator('input[name="email"]')
    await orderNumberInput.fill(orderNumber || "")
    await emailInput.fill(guestEmail)

    const findOrderButton = page.getByRole("button", { name: "Find order" })
    await findOrderButton.click()

    await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible()
  })

  test("Admins can update and view prices on products", async ({ page, admin }) => {
    await loginFromUI(page, admin)

    await page.goto("/admin/collections/products")
    const testProductLink = page.getByRole("link", { name: "Test Product", exact: true })
    await testProductLink.click()

    const productDetailsButton = page.getByRole("button", { name: "Product Details" })
    await productDetailsButton.click()

    const priceInput = page.locator('input.formattedPriceInput[placeholder="0.00"]')
    await priceInput.fill("20.00")

    await saveAndConfirmSuccess(page)
  })

  test("Admins can update and view prices on variants", async ({ page, admin }) => {
    await loginFromUI(page, admin)

    await page.goto("/admin/collections/variants")
    const testProductWithVariantsLink = page.getByRole("link", {
      name: "Test Product With Variants — Payload",
      exact: true,
    })
    await testProductWithVariantsLink.click()

    const variantPriceInput = page.locator('input.formattedPriceInput[placeholder="0.00"]').first()
    await variantPriceInput.fill("25.00")

    await saveAndConfirmSuccess(page)
  })

  test("Admins can create new products with new variants", async ({ page, admin }) => {
    await loginFromUI(page, admin)

    await page.goto("/admin/collections/products/create")
    const titleInput = page.locator("input#field-title")
    await titleInput.fill("New Product with Variants")
    const slugInput = page.locator("input#field-slug")
    await expect(slugInput).toHaveValue("new-product-with-variants")
    await page.getByRole("button", { name: "Add Gallery" }).click()
    const chooseFromExistingButton = page.getByRole("button", { name: "Choose from existing" })
    await chooseFromExistingButton.click()
    const firstFileButton = page.locator("button.default-cell__first-cell").first()
    // The draft saves itself as it is filled in, and what is typed on top of a save can be lost. So the
    // case goes on, as a person would, once a save holds the photograph.
    const saved = page.waitForResponse(async (answer) => {
      if (!answer.url().includes("autosave=true")) return false
      const { doc } = await answer.json()
      return Boolean(doc?.gallery?.[0]?.image)
    })
    await firstFileButton.click()
    await saved

    const productDetailsButton = page.getByRole("button", { name: "Product Details" })
    await productDetailsButton.click()

    const enableVariantsCheckbox = page.locator("input#field-enableVariants")
    await enableVariantsCheckbox.check()

    // create a new variant type
    const addNewVariantTypeButton = page.locator(
      'button.relationship-add-new__add-button.doc-drawer__toggler[aria-label="Add new Variant Type"]'
    )
    await addNewVariantTypeButton.click()

    const variantTypeNameInput = page.locator("input#field-name")
    await variantTypeNameInput.fill("Pattern")
    const variantTypeLabelInput = page.locator("input#field-label")
    await variantTypeLabelInput.fill("Pattern")

    const saveButton = page.getByRole("button", { name: "Save", exact: true })
    await saveButton.click()

    // create a new variant option
    const createVariantOptionButton = page.getByRole("button", {
      name: "Create new Variant Option",
      exact: true,
    })
    await createVariantOptionButton.click()

    const variantOptionValueInput = page.locator("input#field-value")
    await variantOptionValueInput.fill("striped")
    const variantOptionLabelInput = page
      .getByRole("dialog", { name: /variantOptions/i })
      .locator("input#field-label")
    await variantOptionLabelInput.fill("Striped")
    await saveButton.nth(1).click()

    const closeButton = page.getByRole("button", { name: "Close" }).nth(1)
    await closeButton.click()

    const publishChangesButton = page.getByRole("button", { name: "Publish changes" })
    await publishChangesButton.click()
    await expect(page.locator(".status__value")).toHaveText("Published")

    await page.goto("/shop")
    const newProductCard = page.locator(`a[href="/products/new-product-with-variants"]`).first()
    await newProductCard.waitFor({ state: "visible" })
    await expect(newProductCard).toBeVisible()
  })

  test("Admins can view transactions and orders", async ({ page, admin }) => {
    await addToCartAndConfirm(page, {
      productName: "Test Product",
      productSlug: "test-product",
    })
    await checkout(page, testPaymentDetails, "guest@test.com")
    await expectOrderIsDisplayed(page)
    const orderHeader = await page.locator("h1.text-sm.uppercase.font-mono > span").textContent()
    const orderNumber = orderHeader?.replace(/^Order #/, "").trim()

    await loginFromUI(page, admin)
    await page.goto("/admin/collections/orders")
    await expect(page.locator("div.table table tbody tr").nth(1)).toBeVisible()

    await page.goto(`/admin/collections/orders/${orderNumber}`)
    await page.getByRole("button", { name: "Show All" }).click()
    const product = page.locator("div.rs__control", { hasText: "Test Product" })
    await expect(product).toBeVisible()

    await page.goto("/admin/collections/transactions")
    await expect(page.locator("td.cell-createdAt > a").first()).toBeVisible()

    // Another case's payment may stand first in the list, still waiting for its card.
    const paid = await page.request.get(`/api/transactions?where[order][equals]=${orderNumber}`)
    const [transaction] = (await paid.json()).docs
    await page.goto(`/admin/collections/transactions/${transaction.id}`)

    const status = page.locator("div.rs__control", { hasText: "Succeeded" })
    await expect(status).toBeVisible()
  })

  test("should disable add to cart when product has no inventory", async ({ page }) => {
    await page.goto("/products/no-inventory-product")
    const addToCartButton = page.getByRole("button", { name: "Add to Cart" })
    await expect(addToCartButton).toBeDisabled()
  })

  test("should fail checkout when inventory is 0", async ({ page, admin, browser }) => {
    await addToCartAndConfirm(page, {
      productName: "Last One Product",
      productSlug: "last-one-product",
    })

    // Someone else buys the last one: the store owner, in another browser, updates inventory to 0
    const owner = await browser.newPage()
    await loginFromUI(owner, admin)
    await owner.goto("/admin/collections/products")
    await owner.getByRole("link", { name: "Last One Product", exact: true }).click()
    await owner.getByRole("button", { name: "Product Details" }).click()
    await owner.locator('input[name="inventory"]').fill("0")
    await saveAndConfirmSuccess(owner)

    await fillInCheckout(page, "guest@test.com")
    const errorMessage = page.getByRole("main").getByText("in your cart are out of stock")
    await expect(errorMessage).toBeVisible()
    await expect(page.getByRole("button", { name: "Pay now" })).toBeHidden()
  })

  async function logoutAndExpectSuccess(page: Page) {
    await page.goto("/logout")
    const heading = page.locator("h1").first()
    await expect(heading).toContainText(/logged out/i)
  }

  async function loginFromUI(page: Page, { email, password }: { email: string; password: string }) {
    const emailInput = page.locator('input[name="email"]')
    const passwordInput = page.locator('input[name="password"]')
    const submitButton = page.locator('button[type="submit"]')

    await page.goto("/login")
    await emailInput.fill(email)
    await passwordInput.fill(password)
    await submitButton.click()
    await page.waitForURL(/\/account/)
  }

  async function addToCartAndConfirm(
    page: Page,
    {
      productName,
      productSlug,
      variant,
    }: {
      productName: string
      productSlug: string
      variant?: string
    }
  ) {
    await page.goto("/shop")
    await expect(page).toHaveURL(/\/shop/)

    const productCard = page.locator(`a[href="/products/${productSlug}"]`).first()
    await productCard.waitFor({ state: "visible" })
    await productCard.click()

    if (variant) {
      const variantButton = page.getByRole("button", { name: variant })
      await variantButton.waitFor({ state: "visible" })
      await variantButton.click()
    }

    const addToCartButton = page.getByRole("button", { name: "Add to Cart" })
    await expect(addToCartButton).toBeVisible()
    await addToCartButton.click()

    const cartCount = page.locator('button[data-slot="sheet-trigger"] span').last()
    await expect(cartCount).toHaveText("1")
    await cartCount.click()

    const productInCart = page.getByRole("dialog").getByText(productName, { exact: false })
    await expect(productInCart).toBeVisible()
  }

  async function removeFromCartAndConfirm(page: Page) {
    const reduceQuantityButton = page.getByRole("button", { name: "Reduce item quantity" })
    await expect(reduceQuantityButton).toBeVisible()
    await reduceQuantityButton.click()

    const emptyCartMessage = page.getByText("Your cart is empty.")
    await expect(emptyCartMessage).toBeVisible()
  }

  /** Fills in the checkout up to its payment, and asks for that. */
  async function fillInCheckout(page: Page, guestEmail?: string | null): Promise<void> {
    await page.goto("/checkout")

    if (guestEmail) {
      const emailInput = page.locator('input[type="email"]')
      await emailInput.fill(guestEmail)

      const continueGuestBtn = page.getByRole("button", { name: /continue as guest/i })
      await continueGuestBtn.click()
    }

    await page.getByRole("button", { name: "Add a new address" }).click()
    const addressForm = page.getByRole("dialog", { name: "Add a new address" })
    await addressForm.getByLabel("First name").fill("Asha")
    await addressForm.getByLabel("Last name").fill("Sen")
    await addressForm.getByLabel("Address line 1").fill("12 Lake Road")
    await addressForm.getByLabel("City").fill("London")
    await addressForm.getByLabel("Zip Code").fill(testPaymentDetails.postcode)
    await addressForm.getByLabel("Country").click()
    await page.getByRole("option", { name: "United Kingdom" }).click()
    await addressForm.getByRole("button", { name: "Submit" }).click()

    await page.getByRole("button", { name: "Go to payment" }).click()
  }

  async function checkout(
    page: Page,
    paymentDetails: {
      cardNumber: string
      expiryDate: string
      cvc: string
      postcode: string
    },
    guestEmail?: string | null
  ): Promise<void> {
    await fillInCheckout(page, guestEmail)

    const { cardNumber, expiryDate, cvc, postcode } = paymentDetails

    const stripeIframe = page.frameLocator('iframe[title="Secure payment input frame"]')

    await stripeIframe.locator("#Field-numberInput").fill(cardNumber)
    await stripeIframe.locator("#Field-expiryInput").fill(expiryDate)
    await stripeIframe.locator("#Field-cvcInput").fill(cvc)
    await stripeIframe.locator("#Field-postalCodeInput").fill(postcode)

    const payNowButton = page.getByRole("button", { name: "Pay now" })
    await payNowButton.click()

    await page.waitForURL(/\/orders/)
    await expect(page).toHaveURL(/\/orders/)
  }

  async function expectOrderIsDisplayed(page: Page): Promise<void> {
    const orderHeader = await page.locator("h1.text-sm.uppercase.font-mono > span").textContent()
    expect(orderHeader).toContain("Order #")

    const orderNumber = orderHeader?.replace(/^Order #/, "").trim()
    const pageURL = page.url()

    expect(pageURL).toContain(`/orders/${orderNumber}`)
  }

  async function saveAndConfirmSuccess(page: Page) {
    const saveButton = page.locator("#action-save")
    await saveButton.click()

    const successMessage = page.locator("text=Updated successfully")
    await expect(successMessage).toBeVisible()
  }
})
