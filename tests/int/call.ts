import { GET, PATCH, type POST } from "@/app/(payload)/api/[...slug]/route"

import { STORE } from "../stack/settings.mjs"

/** Asks Payload's own API for something, as a browser does, with the token of whoever is signed in. */
export const call = async (
  handler: typeof POST,
  route: string,
  { body, token }: { body?: object; token?: string | undefined } = {}
) => {
  const url = new URL(`${STORE}/api/${route}`)
  const request = new Request(url, {
    method: handler === GET ? "GET" : handler === PATCH ? "PATCH" : "POST",
    headers: {
      "content-type": "application/json",
      ...(token && { authorization: `JWT ${token}` }),
    },
    ...(body && { body: JSON.stringify(body) }),
  })
  const slug = url.pathname.split("/").slice(2)
  const answer = await handler(request, { params: Promise.resolve({ slug }) })
  return { status: answer.status, body: await answer.json() }
}
