import { describe, expect, it } from "vitest"

import {
  buttonVariants,
  lightboxClose,
  lightboxStep,
  onKajalLink,
  pillLink,
  stepButton,
  stepperFrame,
} from "@/components/ui/button-variants"

// Sutli edges every control, and a disabled
// control is dust on khadi inside a sutli edge, never jute. These hold the
// controls' finished class strings, and what the shared ones render, to it,
// so a jute edge or a jute disabled state cannot come back unnoticed. The
// lint rule (scripts/store-styles.mjs) catches the same in one class string; these
// hold the pills whose classes are joined from several.

describe("controls are edged in sutli and never jute", () => {
  it("draws a disabled filled button as dust on khadi inside a sutli edge", () => {
    const classes = buttonVariants({ variant: "primary" })
    for (const state of ["disabled:", "aria-disabled:"]) {
      expect(classes).toContain(`${state}bg-khadi`)
      expect(classes).toContain(`${state}border-sutli`)
      expect(classes).toContain(`${state}text-dust`)
    }
    expect(classes).not.toMatch(/\bjute\b/)
  })

  it("turns a disabled outline's edge sutli and its words dust, and rings the icon button in sutli", () => {
    const outline = buttonVariants({ variant: "outline" })
    expect(outline).toContain("aria-disabled:border-sutli")
    expect(outline).toContain("aria-disabled:text-dust")
    expect(buttonVariants({ variant: "ringed", size: "icon" })).toContain("border-sutli")
  })

  it("edges a filter pill that is a link in sutli on cotton, its words in kajal", () => {
    expect(pillLink).toContain("border-sutli")
    expect(pillLink).toContain("bg-cotton")
    expect(pillLink).toContain("text-kajal")
    expect(pillLink).not.toMatch(/\bjute\b/)
  })

  it("draws the lightbox's Close as the one jute edge, and an arrow at its end as a sutli ring", () => {
    // On the kajal backdrop a sutli edge would be lost, so Close takes jute, and the focus is cotton.
    expect(lightboxClose).toContain("border-jute")
    expect(lightboxClose).toContain("focus-visible:outline-cotton")
    expect(lightboxStep).toContain("aria-disabled:border-sutli")
    expect(lightboxStep).toContain("aria-disabled:text-sutli")
    expect(lightboxStep).not.toMatch(/\bjute\b/)
  })

  it("draws the stepper in a sutli edge, a button at its stop in dust", () => {
    expect(stepperFrame).toContain("border-sutli")
    expect(stepButton).toContain("aria-disabled:text-dust")
    expect(stepButton).not.toMatch(/\bjute\b/)
  })
})

// A link drawn as a button is an <a> with the variant's classes, and
// the global link rule underlines every <a>. Each pill variant but
// the link names its own "no underline", so the ringed Change password and an
// address's Edit read as buttons, as the outline Write a review does.
describe("a link drawn as a button carries no underline but the link variant's", () => {
  it("takes the global link underline away in every pill variant, the ringed one included", () => {
    for (const variant of ["primary", "outline", "ringed"] as const) {
      expect(buttonVariants({ variant })).toMatch(/(^| )no-underline( |$)/)
    }
    expect(buttonVariants({ variant: "link" })).toMatch(/(^| )underline( |$)/)
  })
})

// The toast's two buttons: on the kajal slip the focus line is
// cotton, as on the lightbox's dark ground.
describe("DESIGN.md's Toast: the buttons on the kajal slip", () => {
  it("draws Close as a cotton icon and Undo as haldi-soft words, each with a cotton focus line", () => {
    const close = buttonVariants({ variant: "onKajal", size: "icon" })
    expect(close).toContain("text-cotton")
    expect(onKajalLink).toContain("text-haldi-soft")
    for (const classes of [close, onKajalLink]) {
      expect(classes).toContain("focus-visible:outline-cotton")
    }
  })
})
