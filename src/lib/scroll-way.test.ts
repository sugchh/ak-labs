import { describe, expect, it } from "vitest"

import { followScroll } from "./scroll-way"

describe("followScroll", () => {
  it("says which way the page went since the last time", () => {
    const follow = followScroll(0)
    expect(follow(120, 1000)).toBe("down")
    expect(follow(121, 1000)).toBe("down")
    expect(follow(90, 1000)).toBe("up")
  })

  // FRM-73: a thumb that rests on the page shakes it a little.
  it("takes no turn of less than 6 px for one, however often the page shakes", () => {
    const follow = followScroll(300)
    expect(follow(305, 1000)).toBeNull()
    expect(follow(296, 1000)).toBeNull()
    expect(follow(500, 1000)).toBe("down")
    expect(follow(495, 1000)).toBeNull()
    expect(follow(499, 1000)).toBeNull()
    expect(follow(494, 1000)).toBe("up")
    expect(follow(499, 1000)).toBeNull()
  })

  it("adds up a slow scroll until it is one, from the furthest that the page went the other way", () => {
    const follow = followScroll(0)
    expect(follow(3, 1000)).toBeNull()
    expect(follow(6, 1000)).toBe("down")
    expect(follow(7, 1000)).toBe("down")
    expect(follow(4, 1000)).toBeNull()
    expect(follow(1, 1000)).toBe("up")
  })

  it("says nothing while the page stands still", () => {
    const follow = followScroll(300)
    expect(follow(300, 1000)).toBeNull()
  })

  // Safari lets a page bounce past its ends and reports each position on the way back.
  it("takes the bounce back from the page's foot for no way up", () => {
    const follow = followScroll(900)
    expect(follow(1000, 1000)).toBe("down")
    expect(follow(1060, 1000)).toBeNull()
    expect(follow(1020, 1000)).toBeNull()
    expect(follow(1000, 1000)).toBeNull()
  })

  it("takes the bounce back from the page's top for no way down", () => {
    const follow = followScroll(40)
    expect(follow(0, 1000)).toBe("up")
    expect(follow(-50, 1000)).toBeNull()
    expect(follow(-10, 1000)).toBeNull()
    expect(follow(0, 1000)).toBeNull()
  })
})
