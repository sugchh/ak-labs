// The sandbox of every test's process (DEV-13): the tests on Postgres, the browser's, the speed
// budget's, and the store that the last two open. Importing it is enough, and each process started
// from there loads it by itself, through NODE_OPTIONS.
//
// - The environment holds the short list below and the made-up keys of settings.mjs. Whatever else the
//   shell holds is taken out, so a setting that nobody listed is missing, never this machine's.
// - An environment file reads as missing, but for .env.example.
// - No connection leaves this machine, and none reaches the development database.
// - A call to a service whose package takes no other address goes to its fake, at FAKES.
import fs from "node:fs"
import http from "node:http"
import https from "node:https"
import { syncBuiltinESMExports } from "node:module"
import net from "node:net"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { DEVELOPMENT_POSTGRES_PORT, KEYS } from "./settings.mjs"

/**
 * What passes from the shell: where programs and the browser are, how to write, and which part of the
 * tests to run. Each is named whole, since a tool such as Lighthouse CI reads keys by its own prefix.
 */
const PASSES =
  /^(PATH|HOME|USER|LOGNAME|SHELL|TMPDIR|TZ|LANG|LC_\w+|TERM|COLORTERM|FORCE_COLOR|NO_COLOR|CI|GITHUB_ACTIONS|NODE_ENV|NODE_OPTIONS|NODE_TEST_CONTEXT|NEXT_TELEMETRY_DISABLED|PLAYWRIGHT_BROWSERS_PATH|E2E_PROJECTS|LHCI_PART)$/

/** The services that are answered here, by their host: the name of each one's fake. */
const FAKED = new Map([["api.stripe.com", "stripe"]])

// A process that a test started has its environment from the test, so it keeps it.
if (process.env.AK_SANDBOX !== "on") {
  for (const name of Object.keys(process.env)) if (!PASSES.test(name)) delete process.env[name]
  Object.assign(process.env, KEYS, { AK_SANDBOX: "on" })
}
const LOADS_THIS = `--import=${import.meta.url}`
const options = process.env.NODE_OPTIONS ?? ""
if (!options.includes(LOADS_THIS)) process.env.NODE_OPTIONS = `${options} ${LOADS_THIS}`.trim()

hideEnvironmentFiles()
stayOnThisMachine()
answerWithFakes()
// So that `import { readFileSync } from "node:fs"` has the same functions.
syncBuiltinESMExports()

function hideEnvironmentFiles() {
  const isHidden = (file) => {
    if (typeof file !== "string" && !(file instanceof URL) && !Buffer.isBuffer(file)) return false
    const name = path.basename(file instanceof URL ? fileURLToPath(file) : String(file))
    return /^\.env(\..+)?$/.test(name) && name !== ".env.example"
  }
  const missing = (file) =>
    Object.assign(new Error(`ENOENT: no such file or directory: the tests don't read '${file}'`), {
      code: "ENOENT",
      path: String(file),
    })
  /** Puts `hidden` in the place of a function of `on` when it is asked for such a file. */
  const wrap = (on, name, hidden) => {
    const real = on[name]
    on[name] = (...args) => (isHidden(args[0]) ? hidden(...args) : Reflect.apply(real, on, args))
  }
  const refuse = (file) => {
    throw missing(file)
  }

  wrap(fs, "existsSync", () => false)
  for (const name of ["readFileSync", "openSync", "accessSync", "copyFileSync"]) {
    wrap(fs, name, refuse)
  }
  wrap(fs, "statSync", (file, asked) =>
    asked?.throwIfNoEntry === false ? undefined : refuse(file)
  )
  // lstat() still sees the file: Node's own rmSync() asks it, and it tells nothing of what is inside.
  for (const name of ["readFile", "open", "access", "stat", "copyFile"]) {
    wrap(fs, name, (file, ...rest) => process.nextTick(rest.at(-1), missing(file)))
    wrap(fs.promises, name, async (file) => refuse(file))
  }
  const loadEnvFile = process.loadEnvFile
  process.loadEnvFile = (file = ".env") =>
    isHidden(file) ? refuse(file) : loadEnvFile.call(process, file)
}

function stayOnThisMachine() {
  const connect = net.Socket.prototype.connect
  const isHere = (host) => /^(localhost|.+\.localhost|127(\.\d+){3}|::1)$/.test(host)
  /** Fails a socket as a real refusal does, a tick later: a TLS socket is still being set up. */
  const refuse = (socket, words) => {
    socket.connecting = true
    process.nextTick(() => socket.destroy(new Error(words)))
    return socket
  }

  net.Socket.prototype.connect = function (...args) {
    // net.connect() hands over its arguments as one list, and a caller hands over what it likes.
    const [first, second] = Array.isArray(args[0]) ? args[0] : args
    const to =
      typeof first === "object" && first !== null
        ? first
        : { port: first, host: typeof second === "string" ? second : undefined }
    const isFile = to.path != null || (typeof first === "string" && Number.isNaN(Number(first)))
    if (isFile) return connect.apply(this, args)
    const host = to.host ?? "localhost"
    if (!isHere(host)) {
      const asked = `${host}:${to.port}`
      return refuse(
        this,
        `The tests reach nothing outside this machine, and this asked for ${asked}`
      )
    }
    if (Number(to.port) === DEVELOPMENT_POSTGRES_PORT) {
      return refuse(this, "The tests never reach the development database")
    }
    return connect.apply(this, args)
  }
}

function answerWithFakes() {
  /** The fake's address for a call to a faked service, and undefined for any other call. */
  const fakeOf = (url) => {
    const fake = FAKED.get(url.hostname)
    if (!fake) return undefined
    if (!process.env.FAKES) throw new Error(`${url.hostname} was asked, and no FAKES is set`)
    return new URL(`/${fake}${url.pathname}${url.search}`, process.env.FAKES)
  }

  const realFetch = globalThis.fetch
  globalThis.fetch = (input, init) => {
    const asked = input instanceof Request ? input.url : String(input)
    const fake = URL.canParse(asked) ? fakeOf(new URL(asked)) : undefined
    if (!fake) return realFetch(input, init)
    return realFetch(input instanceof Request ? new Request(fake, input) : fake, init)
  }

  const realRequest = https.request
  https.request = (...args) => {
    const from =
      typeof args[0] === "string" || args[0] instanceof URL ? new URL(args.shift()) : null
    const asked = typeof args[0] === "object" ? args.shift() : {}
    const host = asked.hostname ?? asked.host ?? from?.hostname ?? "localhost"
    const target = asked.path ?? (from ? `${from.pathname}${from.search}` : "/")
    const fake = fakeOf(new URL(target, `https://${host}`))
    if (!fake) return realRequest(...(from ? [from] : []), asked, ...args)
    // The caller's agent speaks HTTPS, and the fakes speak HTTP.
    const plain = {
      protocol: "http:",
      host: fake.hostname,
      hostname: fake.hostname,
      port: fake.port,
    }
    const path = `${fake.pathname}${fake.search}`
    const request = http.request({ ...asked, ...plain, path, agent: undefined }, ...args)
    // Stripe's package sends nothing before the event of an HTTPS connection that is ready.
    request.once("socket", (socket) => {
      if (socket.connecting) socket.once("connect", () => socket.emit("secureConnect"))
    })
    return request
  }
  https.get = (...args) => {
    const request = https.request(...args)
    request.end()
    return request
  }
}
