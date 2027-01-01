// @vitest-environment node
import { readFileSync, readdirSync } from "node:fs"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

// The brand card is Next's opengraph-image metadata file in
// this directory: the social image of every route that names none of its
// own. Its pixels are the render from the canvas "ArtisanKatha brand marks";
// what is read here is that it is the 1200 × 630 JPEG the board draws, that
// its alt text is the board's line as Next writes it into og:image:alt, byte
// for byte, so with no newline after it, and that no other segment has a
// card of its own.
const STORE = fileURLToPath(new URL(".", import.meta.url))
const APP = fileURLToPath(new URL("..", import.meta.url))

// A JPEG's width and height sit in its frame header, the first SOFn segment
// (C0 to CF, but for C4, C8 and CC): after the marker, the segment's length
// and the sample precision come the height and the width. Every segment
// before it names its own length.
function sizeOfJpeg(jpeg: Buffer) {
  expect(jpeg.subarray(0, 2)).toEqual(Buffer.from([0xff, 0xd8]))
  for (let offset = 2; offset < jpeg.length; offset += 2 + jpeg.readUInt16BE(offset + 2)) {
    const marker = jpeg.readUInt8(offset + 1)
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { width: jpeg.readUInt16BE(offset + 7), height: jpeg.readUInt16BE(offset + 5) }
    }
  }
  throw new Error("no frame header")
}

describe("the brand card", () => {
  it("is a 1200 × 630 JPEG", () => {
    expect(sizeOfJpeg(readFileSync(`${STORE}opengraph-image.jpg`))).toEqual({
      width: 1200,
      height: 630,
    })
  })

  it("is described by the board's line alone", () => {
    expect(readFileSync(`${STORE}opengraph-image.alt.txt`, "utf8")).toBe(
      "artisankatha: Crafts of India, made by hand"
    )
  })

  it("is the only social image file in the app", () => {
    const cards = readdirSync(APP, { recursive: true, encoding: "utf8" }).filter((file) =>
      /(^|\/)(opengraph|twitter)-image[.\d]/.test(file)
    )

    expect(cards.sort()).toEqual(["(store)/opengraph-image.alt.txt", "(store)/opengraph-image.jpg"])
  })
})
