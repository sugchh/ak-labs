// The tests' databases, on the server of docker-compose.yml's `test-postgres`.
import { drizzle } from "@payloadcms/db-postgres/drizzle/node-postgres"

import { POSTGRES } from "./settings.mjs"

/** The address of a database. Payload makes it when it first connects. */
export const addressOf = (name) => `${POSTGRES}/${name}`

/** Drops every database whose name starts with that word, whoever is still connected. */
export async function dropDatabases(start) {
  const server = drizzle(addressOf("postgres"))
  try {
    const { rows } = await server.$client.query(
      "select datname from pg_database where starts_with(datname, $1)",
      [start]
    )
    for (const { datname } of rows) {
      await server.$client.query(`drop database "${datname}" with (force)`)
    }
  } finally {
    await server.$client.end()
  }
}
