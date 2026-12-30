// The tests' databases, on the server of docker-compose.yml's `test-postgres`.
import { drizzle } from "@payloadcms/db-postgres/drizzle/node-postgres"

import { POSTGRES } from "./settings.mjs"

/** The address of a database. Payload makes it when it first connects. */
export const addressOf = (name) => `${POSTGRES}/${name}`

/** Runs that work with the server's own database open, and closes it. */
async function onServer(work) {
  const server = drizzle(addressOf("postgres"))
  try {
    return await work((...query) => server.$client.query(...query))
  } finally {
    await server.$client.end()
  }
}

/** The databases whose name starts with that word. */
export const namesOfDatabases = (start) =>
  onServer(async (query) => {
    const { rows } = await query("select datname from pg_database where starts_with(datname, $1)", [
      start,
    ])
    return rows.map(({ datname }) => datname)
  })

/** Drops every database whose name starts with that word, whoever is still connected. */
export async function dropDatabases(start) {
  const names = await namesOfDatabases(start)
  await onServer(async (query) => {
    for (const name of names) await query(`drop database if exists "${name}" with (force)`)
  })
}
