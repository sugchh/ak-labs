import { randomUUID } from "node:crypto"

import type { Request } from "@playwright/test"

import { expect, type Page, test } from "./fixtures"
import { login } from "../helpers/login"
import { storeFaultsOf } from "./pages/checks"
import { photograph } from "../stack/photograph.mjs"
import { heading, line, linkWith, richText, say } from "../stack/rich-text"
import { KEYS } from "../stack/settings.mjs"

test.describe("Admin Panel", () => {
  // One after the other, since two of them change the footer: a category that one deletes fails the other's save.
  test.describe.configure({ mode: "default" })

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

  // Payload saves the first draft of these two while it draws the form, and Next.js refuses to have a page
  // drawn again from there (hooks/redrawFrame.ts).
  for (const collection of ["pages", "products"]) {
    test(`the form of a new document opens, in ${collection}`, async ({ page }) => {
      await page.goto(`/admin/collections/${collection}/create`)
      await expect(page).toHaveURL(new RegExp(`/admin/collections/${collection}/\\d+$`))
      await expect(page.locator("input#field-title")).toBeVisible()
    })
  }

  // About's own parts are there for its address alone, and a page takes its address from its title.
  test("the form of a page says that About's parts need its address", async ({ page }) => {
    await page.goto("/admin/collections/pages/create")
    await page.locator("input#field-title").fill("About our stall")
    await expect(page.locator("input#field-slug")).toHaveValue("about-our-stall")
    await expect(page.getByText("such as /about-the-stall for About the stall")).toBeVisible()
    const words = 'is there for About alone, whose Slug has to be "about".'
    await expect(page.getByText(`"Words beside photographs" ${words}`)).toBeVisible()
    await page.getByRole("main").getByRole("button", { name: "Content", exact: true }).click()
    await expect(page.getByText(`"Statements with icons" ${words}`)).toBeVisible()
  })

  /** Opens the live preview of a page beside its form. The list of pages may hold it on a later page of its own. */
  async function openPreview(page: Page, slug: string) {
    const { doc, address } = await addressOf(page, "pages", slug)
    await page.goto(`/admin/collections/pages/${doc.id}`)
    const frame = page.locator("iframe#live-preview-iframe")
    // The form stands in the page before its scripts run, and a press so early does nothing.
    await expect(async () => {
      if (!(await frame.isVisible()))
        await page.getByRole("button", { name: "Live Preview" }).click()
      await expect(frame).toBeVisible({ timeout: 2_000 })
    }).toPass()
    const preview = frame.contentFrame()
    // A draft over the page may have another title.
    await expect(preview.getByRole("heading", { level: 1 })).toBeVisible()
    return { doc, address, preview }
  }

  // The store's pages listen for the admin panel on a draft alone (src/app/(store)/layout.tsx).
  test("the live preview shows a draft as it saves itself", async ({ page }) => {
    const { preview } = await openPreview(page, "about")

    await page.locator('input[name="title"]').fill("A draft about the stall")
    await expect(preview.getByRole("heading", { name: "A draft about the stall" })).toBeVisible()
    await page.locator('input[name="hero.greeting"]').fill("Aaiye!")
    await expect(preview.getByText("Aaiye!")).toBeVisible()
  })

  test("the live preview of a page in the template's frame shows what is typed in its rich text", async ({
    page,
  }) => {
    const { preview } = await openPreview(page, "care-notes")
    await page.locator(".rich-text-lexical h1").first().click()
    await page.keyboard.press("ControlOrMeta+A")
    const words = `Care notes for silk, ${randomUUID().slice(0, 8)}`
    await page.keyboard.type(words)
    await expect(preview.getByText(words)).toBeVisible()
  })

  // The form saves a draft at each pause, with whatever nobody has filled in yet.
  test("the live preview shows a page whose title, button, heading and photograph aren't there yet", async ({
    page,
  }) => {
    const { doc, address, preview } = await openPreview(page, "about")
    const empty = { link: { type: "custom", url: "/shop", label: null, appearance: "default" } }
    const save = async (data: object) =>
      expect(await page.request.patch(`${address}?draft=true&autosave=true`, { data })).toBeOK()
    await save({
      title: null,
      hero: { ...doc.hero, greeting: "Aaiye, sab log!", links: [empty] },
      layout: [
        { blockType: "band", heading: null },
        { blockType: "mediaBlock", media: null },
        ...doc.layout,
      ],
    })
    // The preview reads the page again as its form saves itself, and here the store saved it.
    await page.locator("iframe#live-preview-iframe").evaluate((frame: HTMLIFrameElement) => {
      frame.contentWindow!.location.reload()
    })
    await expect(preview.getByText("Aaiye, sab log!")).toBeVisible()
    await expect(preview.getByText("Who runs the stall")).toBeVisible()
    await expect(
      preview.getByRole("main").getByRole("link", { name: "See what’s new" })
    ).toHaveCount(0)
    await save({ title: doc.title, hero: doc.hero, layout: doc.layout })
  })

  /** Saves a draft over About, and opens it as the admin panel's preview does. Visitors never see it. */
  async function previewAbout(page: Page, data: object) {
    const { address } = await addressOf(page, "pages", "about")
    await expect(await page.request.patch(`${address}?draft=true`, { data })).toBeOK()
    const { PREVIEW_SECRET: previewSecret } = KEYS
    await page.goto(`/next/preview?${new URLSearchParams({ path: "/about", previewSecret })}`)
    await expect(page).toHaveURL("/about")
    return page.getByRole("main")
  }

  // The X in either field empties it, and the form saves that as a draft before another is chosen.
  test("the preview shows a statement whose icon, and a notice whose style, was cleared", async ({
    page,
  }) => {
    const main = await previewAbout(page, {
      layout: [
        {
          blockType: "statements",
          heading: "How the stall works",
          statements: [{ icon: null, title: "Bought from the makers" }],
        },
        { blockType: "banner", style: null, content: richText(line(say("Closed on Friday"))) },
      ],
    })
    await expect(main.getByRole("heading", { name: "Bought from the makers" })).toBeVisible()
    await expect(main.getByRole("note").getByText("Closed on Friday")).toBeVisible()
    await expect(main.locator("svg.lucide-hand")).toBeVisible()
  })

  // The newest draft of a page says nothing of what a visitor can open.
  test("the preview keeps a link to a published page that has a newer draft, and shows none to an unpublished one", async ({
    page,
  }) => {
    const { doc } = await addressOf(page, "pages", "about")
    const make = async (title: string, _status: "published" | "draft") => {
      const data = {
        title: `${title}, ${randomUUID().slice(0, 8)}`,
        hero: { type: "none" },
        layout: [{ blockType: "content" }],
        _status,
      }
      const made = await page.request.post("/api/pages", { data })
      await expect(made).toBeOK()
      return (await made.json()).doc as { id: number; title: string; slug: string }
    }
    const [open, shut] = [await make("Open", "published"), await make("Shut", "draft")]
    // A visitor finds it at its old address until the draft is published.
    const newer = { title: "A draft", slug: `${open.slug}-moved` }
    await expect(
      await page.request.patch(`/api/pages/${open.id}?draft=true`, { data: newer })
    ).toBeOK()

    const button = ({ id, title }: typeof open) => ({
      link: {
        type: "reference",
        label: `To ${title}`,
        reference: { relationTo: "pages", value: id },
      },
    })
    const inWords = ({ id, title }: typeof open) =>
      linkWith(`Read ${title}`, {
        linkType: "internal",
        newTab: false,
        doc: { relationTo: "pages", value: id },
      })
    const main = await previewAbout(page, {
      hero: { ...doc.hero, links: [button(open), button(shut)] },
      layout: [
        {
          blockType: "content",
          columns: [{ size: "full", richText: richText(line(inWords(open)), line(inWords(shut))) }],
        },
      ],
    })
    await expect(main.getByText(`Read ${shut.title}`)).toBeVisible()
    for (const name of [`To ${open.title}`, `Read ${open.title}`]) {
      await expect(main.getByRole("link", { name })).toHaveAttribute("href", `/${open.slug}`)
    }
    await expect(main.getByRole("link", { name: shut.title })).toHaveCount(0)
    for (const { id } of [open, shut])
      await expect(await page.request.delete(`/api/pages/${id}`)).toBeOK()
  })

  // As far apart as they stand in About's own opening: 12 px on a phone, and 20 px on a laptop.
  for (const type of ["none", "lowImpact", "highImpact"]) {
    test(`the title stands apart from the first words in an opening of the kind ${type}`, async ({
      page,
    }) => {
      const { doc } = await addressOf(page, "pages", "about")
      const open = (...children: Parameters<typeof richText>) =>
        previewAbout(page, {
          title: "About the stall",
          hero: { type, media: doc.hero.photographs[0].id, richText: richText(...children) },
        })
      const first = line(say("We sell pieces from the crafts of India."))
      for (const [width, apart] of [
        [360, 12],
        [1280, 20],
      ] as const) {
        await page.setViewportSize({ width, height: 800 })
        const main = await open(first)
        const title = (await main.getByRole("heading", { level: 1 }).boundingBox())!
        const words = (await main.getByText("We sell pieces").boundingBox())!
        expect(words.y - title.y - title.height, `${width} px`).toBeCloseTo(apart, 0)
      }
      // Words that bring a title of their own keep the space that a heading has among them.
      const main = await open(heading("h1", "Our stall"), first)
      const title = (await main.getByRole("heading", { level: 1 }).boundingBox())!
      const words = (await main.getByText("We sell pieces").boundingBox())!
      expect(words.y - title.y - title.height).toBeCloseTo(16, 0)
    })
  }

  // CAT-63. Each section with nothing, one thing, as many as it is drawn with, and three times as many, but
  // for the photographs, of which there are six at most. Visitors never see the draft.
  for (const { many, photographs, paragraphs, statements } of [
    { many: "nothing", photographs: 0, paragraphs: 0, statements: 0 },
    { many: "one of each", photographs: 1, paragraphs: 1, statements: 1 },
    { many: "about half", photographs: 4, paragraphs: 2, statements: 2 },
    { many: "three times as much as drawn", photographs: 6, paragraphs: 9, statements: 9 },
  ]) {
    test(`About holds ${many} in its sections, on a phone and on a laptop`, async ({ page }) => {
      test.setTimeout(120_000)
      const { doc, address } = await addressOf(page, "pages", "about")
      const { docs: media } = await (await page.request.get("/api/media?limit=1")).json()
      const each = <Thing>(count: number, thing: (at: number) => Thing) =>
        Array.from({ length: count }, (_, at) => thing(at))
      const words = "It helps artisans from different regions of India earn a decent livelihood."
      const saved = await page.request.patch(`${address}?draft=true`, {
        data: {
          title: "About the stall",
          hero: {
            ...doc.hero,
            greeting: photographs > 0 ? "Namaskar!" : "",
            photographs: each(photographs, () => media[0].id),
          },
          layout: [
            {
              blockType: "band",
              heading: paragraphs > 0 ? "Everyone who runs the stall, and why they started it" : "",
              richText: richText(...each(paragraphs, () => line(say(words)))),
            },
            {
              blockType: "statements",
              heading: "How the stall works",
              statements: each(statements, (at) => ({
                icon: "box",
                title: at % 2 ? "Wrapped" : "Photographed by us just as each piece is",
                text: at % 3 ? words : "",
              })),
            },
          ],
        },
      })
      await expect(saved).toBeOK()
      const { PREVIEW_SECRET: previewSecret } = KEYS
      for (const width of [360, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 })
        await page.goto(`/next/preview?${new URLSearchParams({ path: "/about", previewSecret })}`)
        await expect(page).toHaveURL("/about")
        const main = page.getByRole("main")
        await expect(main.getByRole("img")).toHaveCount(photographs)
        await expect(main.getByRole("heading", { level: 3 })).toHaveCount(statements)
        // The opening, and each section that holds something.
        await expect(main.locator("section")).toHaveCount(
          [paragraphs, statements].filter(Boolean).length
        )
        expect(await storeFaultsOf(page), `${width} px`).toEqual([])
      }
    })
  }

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
    await expect(stall).toHaveText(["About the stall", old])
    await page.goto("/admin/globals/footer")

    expect(await save(changed, "/shop?sort=title")).toBe(200)
    await visitor.goto("/about")
    await expect(stall).toHaveText(["About the stall", changed])
    await expect(stall.last()).toHaveAttribute("href", "/shop?sort=title")

    // The form refuses an address that is no path of the store and no safe address, and says why.
    expect(await save(changed, "javascript:alert(1)")).toBe(400)
    await expect(page.getByText("Type a path of this store").first()).toBeVisible()

    expect(await save(old, "/shop?sort=-createdAt")).toBe(200)
    await visitor.goto("/about")
    await expect(stall).toHaveText(["About the stall", old])
  })

  // Any page may show it, in the store's frame and in the template's. No other case reads the name of About's.
  test("a photograph that is changed or deleted changes the pages that show it at the next visit", async ({
    page,
    browser,
  }) => {
    const visitor = await (await browser.newContext()).newPage()
    const shown = async (path: string) => {
      expect((await visitor.goto(path))?.status()).toBe(200)
      const photographs = visitor.getByRole("main").getByRole("img")
      return photographs.evaluateAll((all) => all.map((each) => (each as HTMLImageElement).alt))
    }
    const { doc: about } = await addressOf(page, "pages", "about")
    const { id: print, alt: old } = about.hero.photographs.at(-1) as { id: number; alt: string }
    const describe = async (id: number, alt: string) =>
      expect(await page.request.patch(`/api/media/${id}`, { data: { alt } })).toBeOK()

    expect(await shown("/about")).toContain(old)
    const changed = `A pen stand, ${randomUUID().slice(0, 8)}`
    await describe(print, changed)
    try {
      expect(await shown("/about")).toContain(changed)
    } finally {
      await describe(print, old)
    }
    expect(await shown("/about")).toContain(old)

    const name = randomUUID()
    const fileOf = async (hue: number, called = `${name}-${hue}.webp`) => ({
      name: called,
      mimeType: "image/webp",
      buffer: await photograph(hue),
    })
    const image = visitor.getByRole("main").getByRole("img")
    /** Whether the picture that the page shows, once it is there, is more red or more blue. */
    const colour = async () => {
      await expect
        .poll(() => image.evaluate((each: HTMLImageElement) => each.naturalWidth))
        .toBeGreaterThan(0)
      return image.evaluate((each: HTMLImageElement) => {
        const point = new OffscreenCanvas(1, 1).getContext("2d")!
        point.drawImage(each, 0, 0, 1, 1)
        const [red, , blue] = point.getImageData(0, 0, 1, 1).data
        return red! > blue! ? "red" : "blue"
      })
    }
    const red = await fileOf(10)
    const made = await page.request.post("/api/media", {
      multipart: { file: red, _payload: JSON.stringify({ alt: "A loom" }) },
    })
    await expect(made).toBeOK()
    const { id: loom } = (await made.json()).doc
    const data = {
      title: `The loom, ${name}`,
      hero: { type: "none" },
      layout: [{ blockType: "mediaBlock", media: loom }],
      _status: "published",
    }
    const saved = await page.request.post("/api/pages", { data })
    await expect(saved).toBeOK()
    const { id, slug } = (await saved.json()).doc
    expect(await shown(`/${slug}`)).toEqual(["A loom"])
    expect(await colour()).toBe("red")

    const replace = async (file: typeof red, alt: string) =>
      expect(
        await page.request.patch(`/api/media/${loom}`, {
          multipart: { file, _payload: JSON.stringify({ alt }) },
        })
      ).toBeOK()
    await replace(await fileOf(40), "A loom at work")
    expect(await shown(`/${slug}`)).toEqual(["A loom at work"])
    expect(await colour()).toBe("red")
    // The first file's name is free again, as it is kept when the store owner crops a photograph. A server and
    // a browser each keep the picture that they had under it.
    await replace(await fileOf(210, red.name), "A loom at rest")
    expect(await shown(`/${slug}`)).toEqual(["A loom at rest"])
    expect(await colour()).toBe("blue")

    await expect(await page.request.delete(`/api/media/${loom}`)).toBeOK()
    expect(await shown(`/${slug}`)).toEqual([])
    await expect(await page.request.delete(`/api/pages/${id}`)).toBeOK()
  })

  // The template's pages keep the footer with what its links lead to, and a draft is nowhere to lead.
  test("a link of the template's footer comes at the next visit once its page is published, and goes with it", async ({
    page,
    browser,
  }) => {
    const visitor = await (await browser.newContext()).newPage()
    const label = `Notes ${randomUUID().slice(0, 8)}`
    const link = visitor.getByRole("contentinfo").getByRole("link", { name: label })
    const data = {
      title: label,
      hero: { type: "none" },
      layout: [{ blockType: "content" }],
      _status: "draft",
    }
    const made = await page.request.post("/api/pages", { data })
    await expect(made).toBeOK()
    const { id } = (await made.json()).doc
    const footer = await (await page.request.get("/api/globals/footer?depth=0")).json()
    const saveLinks = async (navItems: object[]) =>
      expect(await page.request.post("/api/globals/footer", { data: { navItems } })).toBeOK()
    const reference = { relationTo: "pages", value: id }
    await saveLinks([...footer.navItems, { link: { type: "reference", label, reference } }])
    try {
      await visitor.goto("/find-order")
      await expect(
        visitor.getByRole("contentinfo").getByRole("link", { name: "Admin" })
      ).toBeVisible()
      await expect(link).toHaveCount(0)
      const published = { _status: "published" }
      await expect(await page.request.patch(`/api/pages/${id}`, { data: published })).toBeOK()
      await visitor.goto("/find-order")
      await expect(link).toBeVisible()
      await expect(await page.request.delete(`/api/pages/${id}`)).toBeOK()
      await visitor.goto("/find-order")
      await expect(link).toHaveCount(0)
    } finally {
      await saveLinks(footer.navItems)
    }
  })

  // A moment after each change the form asks the store about its fields, and it gives a save no wait. So the
  // question can leave before the save, and its answer, which knows of no refusal, can come after one.
  for (const { what, open, field, wrong, right, words } of [
    {
      what: "a setting",
      open: (page: Page) => page.goto("/admin/globals/header"),
      field: "links.0.link.url",
      wrong: "javascript:alert(1)",
      right: "/shop",
      words: /^Type a path of this store/,
    },
    {
      what: "a collection",
      open: async (page: Page) => {
        await page.goto("/admin/collections/categories")
        await page.getByRole("link", { name: "Jewellery", exact: true }).click()
      },
      field: "title",
      wrong: "",
      right: "Jewellery",
      words: /^This field is required/,
    },
  ]) {
    test(`the reason for a refused save stays beside its field in ${what}, whatever answer comes late`, async ({
      page,
    }) => {
      await open(page)
      const input = page.locator(`input[name="${field}"]`)
      await expect(input).toHaveValue(right)
      const isQuestion = (request: Request) =>
        request.method() === "POST" && Boolean(request.postData()?.includes('"form-state"'))
      const { promise: isRefused, resolve: answer } = Promise.withResolvers<void>()
      await page.route(
        (url) => url.pathname.startsWith("/admin/"),
        async (route) => {
          if (isQuestion(route.request())) await isRefused
          await route.continue()
        }
      )
      const asked = page.waitForRequest(isQuestion)
      const answered = page.waitForResponse((late) => isQuestion(late.request()))
      await input.fill(wrong)
      await asked
      await page.locator("#action-save").click()
      const reason = page.getByText(words)
      await expect(reason).toBeVisible()

      answer()
      await (await answered).finished()
      await page.waitForTimeout(500)
      await expect(reason).toBeVisible()

      // It goes with what it was about.
      await input.fill(right)
      await expect(reason).toBeHidden()
    })
  }

  // The links of a column that the seed keeps for the two cases below, with a page, a category and a product.
  /** The names of the fair's links, as a visitor's next page shows them. */
  const fairLinks = async (visitor: Page) => {
    await visitor.goto("/about")
    const fair = visitor.getByRole("contentinfo").getByRole("navigation", { name: "The fair" })
    return fair.getByRole("link").allTextContents()
  }
  const addressOf = async (page: Page, collection: string, slug: string) => {
    const found = await page.request.get(`/api/${collection}?where[slug][equals]=${slug}&depth=1`)
    const [doc] = (await found.json()).docs
    return { doc, address: `/api/${collection}/${doc.id}` }
  }

  // FRM-3: the one product of Fair finds is sold as options, so its stock is theirs.
  test("a link to a category leaves the store's pages at the next visit once nothing of it can be bought, and comes back", async ({
    page,
    browser,
  }) => {
    const visitor = await (await browser.newContext()).newPage()
    const { doc, address } = await addressOf(page, "products", "fair-lamp")
    const option = `/api/variants/${doc.variants.docs[0].id}`
    const save = async (at: string, data: object) =>
      expect(await page.request.patch(at, { data })).toBeOK()

    expect(await fairLinks(visitor)).toEqual(["Fair dates", "Fair finds"])
    await save(option, { inventory: 0 })
    expect(await fairLinks(visitor)).toEqual(["Fair dates"])
    await save(option, { inventory: 1 })
    expect(await fairLinks(visitor)).toEqual(["Fair dates", "Fair finds"])
    // With a draft over it, as the form keeps one by itself while the store owner types.
    await save(`${address}?draft=true`, { title: "Fair lamp, a draft" })
    expect(await fairLinks(visitor)).toEqual(["Fair dates", "Fair finds"])
    await save(address, { _status: "draft" })
    expect(await fairLinks(visitor)).toEqual(["Fair dates"])
    await save(address, { _status: "published" })
    expect(await fairLinks(visitor)).toEqual(["Fair dates", "Fair finds"])
  })

  test("a link leaves the store's pages at the next visit once its page is unpublished or its category deleted, and comes back", async ({
    page,
    browser,
  }) => {
    const visitor = await (await browser.newContext()).newPage()
    const { address: dates } = await addressOf(page, "pages", "fair-dates")
    const publish = async (_status: "draft" | "published") =>
      expect(await page.request.patch(dates, { data: { _status } })).toBeOK()

    expect(await fairLinks(visitor)).toEqual(["Fair dates", "Fair finds"])
    // With a draft over it, as the form keeps one by itself while the store owner types.
    const draft = await page.request.patch(`${dates}?draft=true`, { data: { title: "Fairs" } })
    await expect(draft).toBeOK()
    expect(await fairLinks(visitor)).toEqual(["Fair dates", "Fair finds"])
    await publish("draft")
    expect(await fairLinks(visitor)).toEqual(["Fair finds"])
    const { address: finds } = await addressOf(page, "categories", "fair-finds")
    await expect(await page.request.delete(finds)).toBeOK()
    expect(await fairLinks(visitor)).toEqual([])
    await publish("published")
    expect(await fairLinks(visitor)).toEqual(["Fair dates"])
  })
})
