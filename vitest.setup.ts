// Before each test file on Postgres: a database and a folder for photographs of the file's own, so the
// files that run together share nothing (DEV-30). tests/int/global-setup.ts takes both away.
import { randomBytes } from "node:crypto"
import path from "node:path"

import { addressOf } from "./tests/stack/database.mjs"

const file = randomBytes(6).toString("hex")
process.env.DATABASE_URL = addressOf(`${process.env.AK_RUN}_${file}`)
process.env.MEDIA_DIR = path.join(process.env.AK_RUN_FOLDER ?? "", file)
