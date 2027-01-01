import { renderToStaticMarkup } from "react-dom/server"

import { Loader } from "@/components/feedback/loader"
import { buttonVariants, type ButtonVariant } from "@/components/ui/button-variants"
import { LoadingSpinner } from "@/components/LoadingSpinner"
import { Spinner } from "@/components/ui/spinner"
import { centredSheet, pageContainer, textLink } from "@/lib/layout"

import { expect, test, type Page } from "../fixtures"
import { enlargeText, openAbout } from "./checks"

// The finish "paper on cloth" (docs/spec/01-store-frame.md, FRM-45 to FRM-63): what a button, a link and a
// sheet do under a pointer, a press and the keyboard. A part that no page of today holds is put into About.

type Part = {
  tag?: "button" | "a" | "div"
  words: string
  classes: string
  attributes?: Record<string, string>
  /** The classes of the ground that it stands on. */
  ground?: string
}

/** Puts a part at the top of the page, 40 px clear of everything, and gives it. */
async function put(page: Page, { tag = "button", words, classes, attributes = {}, ground }: Part) {
  await page.getByRole("main").evaluate(
    (main, part) => {
      const box = Object.assign(document.createElement("div"), { className: part.ground ?? "" })
      box.style.padding = "40px"
      const made = Object.assign(document.createElement(part.tag), {
        textContent: part.words,
        className: part.classes,
      })
      if (part.tag === "a") made.setAttribute("href", "#content")
      for (const [name, value] of Object.entries(part.attributes)) made.setAttribute(name, value)
      made.dataset["part"] = part.words
      box.append(made)
      main.prepend(box)
      window.scrollTo(0, 0)
    },
    { tag, words, classes, attributes, ground }
  )
  return page.locator(`[data-part="${words}"]`)
}

const COTTON = "rgb(255, 251, 244)"
const KHADI = "rgb(244, 233, 214)"
const HALDI_PRESS = "rgb(227, 155, 27)"
const KAJAL = "rgb(34, 28, 22)"
const HALO = "rgb(252, 231, 184) 0px 0px 0px 5px"

test.describe("a button", () => {
  test.beforeEach(({ page }) => openAbout(page))

  // FRM-52
  for (const [variant, colour] of [
    ["primary", HALDI_PRESS],
    ["outline", KHADI],
    ["ringed", KHADI],
  ] as const) {
    test(`gives under a press and washes: ${variant}`, async ({ page }) => {
      const button = await put(page, { words: "Press me", classes: buttonVariants({ variant }) })
      await expect(button).toHaveCSS("scale", "none")
      await button.hover()
      await page.mouse.down()
      await expect(button).toHaveCSS("scale", "0.97")
      await expect(button).toHaveCSS("background-color", colour)
      await page.mouse.up()
      await expect(button).toHaveCSS("scale", "none")
    })
  }

  test("gives more when it is an icon alone", async ({ page }) => {
    const icon = await put(page, {
      words: "x",
      classes: buttonVariants({ variant: "plain", size: "icon" }),
    })
    await icon.hover()
    await page.mouse.down()
    await expect(icon).toHaveCSS("scale", "0.92")
  })

  test("takes a press on its very edge, though it shrinks away from it", async ({ page }) => {
    const button = await put(page, { words: "On the edge", classes: buttonVariants() })
    await button.evaluate((each) => {
      each.addEventListener("click", () => (each.dataset["pressed"] = "yes"))
    })
    const { x, y, height } = (await button.boundingBox())!
    await page.mouse.move(x + 1, y + height / 2)
    await page.mouse.down()
    await expect(button).toHaveCSS("scale", "0.97")
    await page.mouse.up()
    await expect(button).toHaveAttribute("data-pressed", "yes")
  })

  for (const off of ["disabled", "aria-disabled"]) {
    test(`that is off doesn't answer: ${off}`, async ({ page }) => {
      const looks: Record<ButtonVariant, string> = {
        primary: KHADI,
        outline: "rgba(0, 0, 0, 0)",
        ringed: "rgba(0, 0, 0, 0)",
        plain: "rgba(0, 0, 0, 0)",
        onKajal: "rgba(0, 0, 0, 0)",
        link: "rgba(0, 0, 0, 0)",
      }
      for (const [variant, ground] of Object.entries(looks)) {
        const button = await put(page, {
          words: `Off ${variant}`,
          classes: buttonVariants({ variant: variant as ButtonVariant }),
          attributes: { [off]: "true" },
        })
        await button.hover({ force: true })
        await page.mouse.down()
        await expect(button, variant).toHaveCSS("scale", "none")
        await expect(button, variant).toHaveCSS("background-color", ground)
        await page.mouse.up()
      }
    })
  }

  // DESIGN.md, Buttons: the ring and the doing word say that it waits.
  test("that waits keeps its colours, and takes no press", async ({ page }) => {
    const button = await put(page, {
      words: "Saving",
      classes: buttonVariants(),
      attributes: { "aria-disabled": "true", "aria-busy": "true" },
    })
    await expect(button).toHaveCSS("background-color", "rgb(242, 176, 53)")
    await button.hover({ force: true })
    await page.mouse.down()
    await expect(button).toHaveCSS("scale", "none")
  })

  test("on khadi takes its ground, and washes cotton", async ({ page }) => {
    const button = await put(page, {
      words: "On khadi",
      classes: buttonVariants({ variant: "outline" }),
      ground: "bg-khadi",
    })
    await expect(button).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
    await button.hover()
    await page.mouse.down()
    await expect(button).toHaveCSS("background-color", COTTON)
  })

  // FRM-60
  test("has words that can be selected", async ({ page }) => {
    const button = await put(page, { words: "Copy me", classes: buttonVariants() })
    await expect(button).toHaveCSS("user-select", "auto")
  })
})

// FRM-53: a phone's browser keeps a tapped button under a pointer that isn't there.
test("a mouse pointer washes a button, and no look of one stays after a tap", async ({
  page,
  isMobile,
}) => {
  await openAbout(page)
  const button = await put(page, {
    words: "Point at me",
    classes: buttonVariants({ variant: "outline" }),
  })
  await button.hover()
  await expect(button).toHaveCSS("background-color", isMobile ? COTTON : KHADI)
})

// FRM-52
test("a link in a sentence turns kajal under a press, and its line thickens", async ({ page }) => {
  await openAbout(page)
  const link = await put(page, { tag: "a", words: "a link", classes: textLink })
  await expect(link).toHaveCSS("text-decoration-thickness", "1px")
  await link.hover()
  await page.mouse.down()
  await expect(link).toHaveCSS("color", KAJAL)
  await expect(link).toHaveCSS("text-decoration-thickness", "2px")
})

// FRM-51
for (const ground of ["bg-cotton", "bg-cloth", "bg-khadi"]) {
  test(`the focus line is there at once, over a button's own shadow, on ${ground}`, async ({
    page,
  }) => {
    await openAbout(page)
    const button = await put(page, { words: "Focus me", classes: buttonVariants(), ground })
    await expect(button).not.toHaveCSS("box-shadow", HALO)
    const [shadow, line] = await button.evaluate((each) => {
      each.focus({ focusVisible: true } as FocusOptions)
      const { boxShadow, outline } = getComputedStyle(each)
      return [boxShadow, outline]
    })
    expect(shadow).toBe(HALO)
    expect(line).toBe(`2px solid ${KAJAL}`)
  })
}

// FRM-56
test("for a shopper who asked for less motion nothing shrinks, and colours change in 120 ms", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openAbout(page)
  const button = await put(page, { words: "Hold still", classes: buttonVariants() })
  await button.hover()
  await page.mouse.down()
  await expect(button).toHaveCSS("background-color", HALDI_PRESS)
  await expect(button).toHaveCSS("scale", "none")
  await expect(button).toHaveCSS("transition-duration", /^0\.12s(, 0\.12s)*$/)
})

// FRM-57: a control's edge is one of the checks of every page.
test("a sheet has an edge in forced colours, which take its fill and its shadow away", async ({
  page,
}) => {
  await openAbout(page)
  await page.emulateMedia({ forcedColors: "active" })
  const paper = await put(page, {
    tag: "div",
    words: "A sheet",
    classes: centredSheet,
    ground: "bg-cloth",
  })
  await expect(paper).toHaveCSS("border-top-style", "solid")
  await expect(paper).toHaveCSS("border-top-width", /^1(\.5)?px$/)
  const drawn = await paper.evaluate((each) => {
    const { borderTopColor, backgroundColor } = getComputedStyle(each)
    return { edge: borderTopColor, ground: backgroundColor }
  })
  expect(drawn.edge).not.toBe(drawn.ground)
  expect(drawn.edge).toMatch(/^rgb\(/)
})

// FRM-59
test("small words stand further apart, and icons keep one weight beside them", async ({ page }) => {
  await openAbout(page)
  const footer = page.getByRole("contentinfo")
  const legal = footer.getByText(/^© /)
  await expect(legal).toHaveCSS("font-size", "14px")
  await expect(legal).toHaveCSS("word-spacing", "0.84px")
  await expect(footer.getByRole("heading").first()).toHaveCSS("word-spacing", "0.72px")
  await expect(footer.getByRole("listitem").first()).toHaveCSS("text-wrap-style", "pretty")
  const lines = await page
    .locator("svg.lucide")
    .evaluateAll((icons) =>
      icons.map((icon) => `${icon.getAttribute("width")}: ${getComputedStyle(icon).strokeWidth}`)
    )
  expect(lines).toEqual(expect.arrayContaining(["24: 1.75px", "16: 2.25px"]))
  expect(["24: 1.75px", "20: 2px", "16: 2.25px"]).toEqual(expect.arrayContaining(lines))
})

// FRM-72
test("a phone's margins stay 20 px with the text at 200%", async ({ page, isMobile }) => {
  test.skip(!isMobile, "a laptop has the room")
  await page.setViewportSize({ width: 390, height: 844 })
  await openAbout(page)
  const column = await put(page, { tag: "div", words: "The column", classes: pageContainer })
  await enlargeText(page, 200)
  await expect(column).toHaveCSS("padding-left", "20px")
  for (const part of [
    page.getByRole("contentinfo").getByRole("heading").first(),
    page.getByRole("main").getByRole("link", { name: "Back to Home" }).locator("svg"),
  ]) {
    expect((await part.boundingBox())!.x).toBeCloseTo(20, 0)
  }
})

// The drawing Buttons: the old words lift away as the new ones come up.
for (const [motion, place] of [
  ["no-preference", "0px -6px"],
  ["reduce", "none"],
] as const) {
  test(`a button's words change in their place, with ${motion} of motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion })
    await openAbout(page)
    const [old, next] = [
      await put(page, { tag: "div", words: "Save", classes: "label-in" }),
      await put(page, { tag: "div", words: "Saving", classes: "label-below invisible label-out" }),
    ]
    await expect(next).toHaveCSS("opacity", "0")
    await old.evaluate((each) => each.setAttribute("class", "invisible label-out"))
    await next.evaluate((each) => each.setAttribute("class", "label-below label-in"))
    await expect(next).toHaveCSS("opacity", "1")
    await expect(next).toHaveCSS("translate", "none")
    await expect(next).toHaveCSS("filter", "none")
    await expect(old).toHaveCSS("visibility", "hidden")
    await expect(old).toHaveCSS("translate", place)
  })
}

// FRM-56 and FRM-64. No page of the store's frame leads to another yet, so nothing draws the loader by itself:
// its own markup stands in About's place here, as a page change will put it there.
test.describe("the loader", () => {
  const markup = renderToStaticMarkup(Loader({}))
  /** Puts the loader in the page's place, and notes from the first frame on when it can be seen. */
  async function load(page: Page, motion: "no-preference" | "reduce") {
    await page.emulateMedia({ reducedMotion: motion })
    await openAbout(page)
    return page.evaluate(async (html) => {
      const main = document.querySelector("main")!
      const template = document.createElement("template")
      // eslint-disable-next-line store/no-raw-html -- it is the store's own part, drawn by this case
      template.innerHTML = html
      main.prepend(template.content)
      const box = main.querySelector("[role=status] > div")!
      const start = performance.now()
      const seen: { at: number; opacity: number; isSaid: boolean }[] = []
      while (performance.now() - start < 700) {
        const { opacity, visibility } = getComputedStyle(box)
        seen.push({
          at: performance.now() - start,
          opacity: Number(opacity),
          isSaid: visibility === "visible",
        })
        await new Promise(requestAnimationFrame)
      }
      return seen
    }, markup)
  }

  for (const [motion, takes] of [
    ["no-preference", 200],
    ["reduce", 120],
  ] as const) {
    test(`comes 0.2 s after the press, over ${takes} ms, with ${motion} of motion`, async ({
      page,
    }) => {
      const seen = await load(page, motion)
      const early = seen.filter(({ at }) => at < 180)
      expect(early.length).toBeGreaterThan(0)
      // A page that comes this soon shows no loader, and a screen reader says nothing of one.
      expect(early.every(({ opacity, isSaid }) => opacity === 0 && !isSaid)).toBe(true)
      const late = seen.filter(({ at }) => at > 200 + takes + 60)
      expect(late.every(({ opacity, isSaid }) => opacity === 1 && isSaid)).toBe(true)
    })
  }

  test("is the mark alone in the middle of the screen under the header, over the page it covers", async ({
    page,
  }) => {
    await load(page, "no-preference")
    const mark = page.getByRole("main").locator("[role=status] svg")
    const { x, y, width, height } = (await mark.boundingBox())!
    const screen = page.viewportSize()!
    const header = (await page.getByRole("main").boundingBox())!.y
    expect([width, height]).toEqual([72, 72])
    expect(Math.abs(x + 36 - screen.width / 2)).toBeLessThan(1)
    expect(Math.abs(y + 36 - (header + screen.height) / 2)).toBeLessThan(2)
    // The word is a screen reader's.
    const word = page.getByRole("status").getByText("Loading")
    expect((await word.boundingBox())!.width).toBe(1)
    await expect(page.getByRole("heading", { level: 1 })).toBeHidden()
  })

  test("stands still over its word for a shopper who asked for less motion", async ({ page }) => {
    await load(page, "reduce")
    const loader = page.getByRole("main").getByRole("status")
    const [mark, word] = [
      (await loader.locator("svg").boundingBox())!,
      (await loader.getByText("Loading").boundingBox())!,
    ]
    // LoaderPhone: 12 px under the mark, in the middle.
    expect(word.y - mark.y - 72).toBeCloseTo(12, 0)
    expect(Math.abs(word.x + word.width / 2 - mark.x - 36)).toBeLessThan(1)
    await expect(loader.getByText("Loading")).toHaveCSS("font-size", "14px")
    await expect(loader.getByText("Loading")).toHaveCSS("color", "rgb(107, 97, 87)")
    for (const stitch of await loader.locator("path").all()) {
      await expect(stitch).toHaveCSS("animation-name", "none")
      await expect(stitch).toHaveCSS("opacity", "1")
    }
  })
})

// FRM-56 and the drawing Buttons: once in 0.8 s, or a fade in its place.
for (const [motion, name, time] of [
  ["no-preference", "spin", "0.8s"],
  ["reduce", "breathe", "1.6s"],
] as const) {
  test(`the small spinner does the ${name}, with ${motion} of motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion })
    await openAbout(page)
    await page.getByRole("main").evaluate(
      (main, html) => {
        // eslint-disable-next-line store/no-raw-html -- it is the store's own part, drawn by this case
        main.insertAdjacentHTML("afterbegin", html)
      },
      renderToStaticMarkup(Spinner({}))
    )
    const spinner = page.locator("[data-slot=spinner]")
    await expect(spinner).toHaveCSS("animation-name", name)
    await expect(spinner).toHaveCSS("animation-duration", time)
    await expect(spinner).toHaveCSS("animation-iteration-count", "infinite")
    const drawn = await spinner.evaluate(async (each) => {
      const turned = new Set<string>()
      const shown: number[] = []
      for (const [run] = each.getAnimations(), at = [0, 200, 400, 800]; at.length > 0;) {
        run!.pause()
        run!.currentTime = at.shift()!
        turned.add(getComputedStyle(each).transform)
        shown.push(Number(getComputedStyle(each).opacity))
      }
      return { places: turned.size, least: Math.min(...shown) }
    })
    if (motion === "reduce") expect(drawn).toEqual({ places: 1, least: 0.45 })
    else expect(drawn).toEqual({ places: 3, least: 1 })
  })
}

// FRM-56. The pages that are still the template's have the store's small spinner under another stylesheet, and
// one of the template's own.
for (const [motion, name] of [
  ["no-preference", "spin"],
  ["reduce", "breathe"],
] as const) {
  test(`a spinner does the ${name} on a page of the template's too, with ${motion} of motion`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: motion })
    await page.goto("/login")
    await page.route("**/api/users/login", () => new Promise(() => {}))
    await page.getByLabel("Email").fill("asha@example.com")
    await page.getByLabel("Password").fill("not-for-production")
    await page.getByRole("button", { name: "Continue" }).click()
    const button = page.getByRole("button", { name: "Signing in" })
    const spinner = button.locator("[data-slot=spinner]")
    await button.evaluate(
      (each, html) => {
        // eslint-disable-next-line store/no-raw-html -- it is the template's own part, drawn by this case
        each.insertAdjacentHTML("afterend", html)
      },
      renderToStaticMarkup(LoadingSpinner({}))
    )
    for (const each of [spinner, page.locator("main .lucide-loader-circle")]) {
      await expect(each).toHaveCSS("animation-name", name)
      await expect(each).toHaveCSS("animation-iteration-count", "infinite")
    }
    const faintest = await spinner.evaluate((each) => {
      const [run] = each.getAnimations()
      run!.pause()
      run!.currentTime = Number(run!.effect!.getComputedTiming().duration) / 2
      return getComputedStyle(each).opacity
    })
    expect(faintest).toBe(motion === "reduce" ? "0.45" : "1")
  })
}
