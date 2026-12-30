import { existsSync, readdirSync } from "node:fs"
import path from "node:path"

import config from "@payload-config"
import { getPayload } from "payload"
import sharp from "sharp"
import { expect, it } from "vitest"

/**
 * The cases that two test files run at the same time (DEV-30). In one database the second would find
 * the first one's user and photograph, and in one folder its photograph would get another name.
 */
export function describeOwnStore() {
  it("starts on an empty database, where the first user becomes the store's admin", async () => {
    const payload = await getPayload({ config })
    const data = { email: "owner@artisankatha.test", password: "not-for-production" }
    const user = await payload.create({ collection: "users", data })
    expect(user.roles).toContain("admin")
    expect((await payload.count({ collection: "users" })).totalDocs).toBe(1)
  })

  it("keeps its photographs in a folder of its own, never beside the store's", async () => {
    const payload = await getPayload({ config })
    const name = "own-store-test.png"
    const pixel = { width: 1, height: 1, channels: 3, background: "white" } as const
    const data = await sharp({ create: pixel }).png().toBuffer()
    const photograph = await payload.create({
      collection: "media",
      data: { alt: "A white pixel" },
      file: { name, data, mimetype: "image/png", size: data.length },
    })
    expect(photograph.filename).toBe(name)
    expect(readdirSync(process.env.MEDIA_DIR!)).toEqual([name])
    expect(existsSync(path.resolve("public/media", name))).toBe(false)
  })
}
