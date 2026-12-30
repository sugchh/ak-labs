// The one server of the fake services (DEV-30). It answers the health check that Playwright waits for,
// sends each request to the fake its first path segment names, and listens on this machine only. Each
// fake's own calls have their own test beside it.
import assert from "node:assert/strict"
import { get } from "node:http"
import { after, before, test } from "node:test"

import { startFakes } from "./server.mjs"

let server
let base
before(async () => {
  server = await startFakes(0)
  base = `http://127.0.0.1:${server.address().port}`
})
after(() => server.close())

test("answers the health check that Playwright waits for", async () => {
  const response = await fetch(`${base}/health`)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { status: "ok" })
})

test("listens on this machine only", () => {
  assert.equal(server.address().address, "127.0.0.1")
})

test("sends each request to the fake its first path segment names", async () => {
  const script = await fetch(`${base}/stripe/v3`)
  assert.match(script.headers.get("content-type"), /^text\/javascript/)
  assert.match(await script.text(), /window\.Stripe = /)
})

test("answers 404 for a path no fake answers", async () => {
  const response = await fetch(`${base}/razorpay/orders`)
  assert.equal(response.status, 404)
  assert.deepEqual(await response.json(), { error: "no fake answers this path" })
})

// Every test of a run shares the server, so one bad request must fail alone. fetch() mends such a path.
test("a path that is no address is refused, and the server stays up", async () => {
  const { port } = server.address()
  const status = await new Promise((resolve, reject) => {
    const request = get({ host: "127.0.0.1", port, path: "//", timeout: 2_000 }, (answer) => {
      answer.resume()
      resolve(answer.statusCode)
    })
    request.on("error", reject)
    request.on("timeout", () => request.destroy(new Error("the server never answered")))
  })
  assert.equal(status, 400)
  assert.equal((await fetch(`${base}/health`)).status, 200)
})
