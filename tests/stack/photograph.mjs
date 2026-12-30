import sharp from "sharp"

const SIZE = { width: 1200, height: 1200, channels: 3 }

/** Gaussian grain, the same on every run: mulberry32 from a fixed seed, through Box and Muller. */
function grainFrom(seed) {
  let state = seed
  const next = () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32
  }
  // A Uint8ClampedArray rounds each number and keeps it from 0 to 255.
  return Uint8ClampedArray.from({ length: SIZE.width * SIZE.height * SIZE.channels }, () => {
    const spread = Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next())
    return 128 + 24 * spread
  })
}

/**
 * A photograph's worth of light and grain, so that a page weighs about what a real one does. It is the
 * same on every run, since the speed budget holds its weight to a limit: 285 KB as a phone gets it.
 */
export const photograph = (hue) =>
  sharp({ create: { ...SIZE, background: `hsl(${hue}, 45%, 60%)` } })
    .composite([{ input: grainFrom(1), raw: SIZE, blend: "soft-light" }])
    .webp({ quality: 80 })
    .toBuffer()
