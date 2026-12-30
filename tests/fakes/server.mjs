// The fake services that the automated tests talk to in place of the real ones (DEV-13), from the old
// store's tests/fakes. Playwright starts it before the store (playwright.config.ts), and the tests on
// Postgres start it once a run (tests/int/global-setup.ts), so both share each fake (DEV-30). Each one
// answers under its own first path segment. A service that joins the store brings its fake here.
import { createServer } from "node:http"

import { stripe } from "./stripe/index.mjs"

const FAKES = new Map(Object.entries({ stripe }))

function json(response, status, body) {
  response.writeHead(status, { "content-type": "application/json" })
  response.end(JSON.stringify(body))
}

async function answer(request, response) {
  if (!URL.canParse(request.url, "http://fakes"))
    return json(response, 400, { error: "no address" })
  const url = new URL(request.url, "http://fakes")
  if (url.pathname === "/health") return json(response, 200, { status: "ok" })
  const fake = FAKES.get(url.pathname.split("/")[1])
  if (!fake) return json(response, 404, { error: "no fake answers this path" })
  try {
    await fake(request, response, url)
  } catch (error) {
    // A fake's own bug fails its one request, and the server stays up for every other test.
    console.error(error)
    if (response.headersSent) response.end()
    else json(response, 500, { error: "the fake failed: read the fakes' log" })
  }
}

/** Starts the fakes on 127.0.0.1, out of reach of other machines. */
export function startFakes(port) {
  const server = createServer(answer)
  return new Promise((resolve, reject) => {
    server.once("error", reject)
    server.listen(port, "127.0.0.1", () => resolve(server))
  })
}

// Run as a script, as Playwright runs it, which gives PORT.
if (import.meta.main) {
  const server = await startFakes(Number(process.env.PORT))
  console.log(`fakes listening on ${server.address().port}`)
}
