import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

const SCRIPT = fileURLToPath(new URL("check-commits.mjs", import.meta.url))

// git of the test's own: no inherited GIT_DIR, and no config of the machine's.
const ENV = {
  ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_"))),
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "test",
  GIT_AUTHOR_EMAIL: "test@example.invalid",
  GIT_COMMITTER_NAME: "test",
  GIT_COMMITTER_EMAIL: "test@example.invalid",
}

/** A throwaway repository with one commit on main, which `use` changes and runs the script in. */
function repository(use) {
  const repo = mkdtempSync(path.join(tmpdir(), "check-commits-"))
  const git = (...args) =>
    execFileSync("git", args, { cwd: repo, env: ENV, encoding: "utf8", stdio: "pipe" })
  const write = (file, text) => {
    mkdirSync(path.dirname(path.join(repo, file)), { recursive: true })
    writeFileSync(path.join(repo, file), text)
  }
  const commit = (subject, files) => {
    for (const [file, text] of Object.entries(files)) write(file, text)
    git("add", "-A", "-f")
    git("commit", "-q", "-m", subject)
    return git("rev-parse", "--short=10", "HEAD").trim()
  }
  const run = (...args) => {
    const ran = spawnSync(process.execPath, [SCRIPT, ...args], {
      cwd: repo,
      env: ENV,
      encoding: "utf8",
    })
    return { status: ran.status, said: ran.stdout + ran.stderr }
  }
  try {
    git("init", "-q", "-b", "main")
    commit("chore: start", { "README.md": "one\n" })
    return use({ git, write, commit, run })
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
}

// Each is made up, and put together here so that no scanner takes this file for a leak.
const KEYS = {
  "a private key": "-----BEGIN RSA " + "PRIVATE KEY-----",
  Amazon: "AKIA" + "QWERTYUIOPASDFGH",
  "Razorpay, live": "rzp_" + "live_A1b2C3d4E5f6G7",
  "Razorpay, test": "rzp_" + "test_A1b2C3d4E5f6G7",
  "Stripe, secret": "sk_" + "live_51H8xYzA1b2C3d4E5f6G7h8",
  "Stripe, restricted": "rk_" + "test_51H8xYzA1b2C3d4E5f6G7h8",
  "Stripe, a webhook's": "whsec_" + "A1b2C3d4E5f6G7h8I9j0K1l2",
  "Google, an API key": "AIza" + "SyA1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q",
  "Google, a client secret": "GOCSPX-" + "A1b2C3d4E5f6G7h8I9j0K1l2M3n4",
  GitHub: "ghp_" + "A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8",
  "GitHub, fine-grained": "github_" + "pat_11ABCDEFG0A1b2C3d4E5f6",
  Sentry: "sntrys_" + "eyJpYXQiOjE3MDAwMDAwMDAuMH0abcdef",
  "Sentry, a person's": "sntryu_" + "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4",
  Cloudflare: "cfut_" + "A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8S9t01a2b3c4d",
  "Cloudflare, Turnstile's": "0x4AAAAAAA" + "DnPIDROrmt1WwjA1b2C3d4E5f6",
}

test("a key of each service stops a commit, and is named by its file and line alone", () => {
  repository(({ git, write, run }) => {
    for (const [service, key] of Object.entries(KEYS)) {
      write("src/keys.ts", `// one\n// two\nconst it = "${key}"\n`)
      git("add", "src/keys.ts")
      const { status, said } = run("--staged")
      assert.equal(status, 1, service)
      assert.match(said, /src\/keys\.ts:3\b/, service)
      assert.ok(!said.includes(key.slice(0, 12)), `${service}: the key is on the screen`)
    }
  })
})

// A service that gives its keys no shape, such as Razorpay's secrets, Amazon's and Shiprocket's.
const UNNAMED = "q7Rb2LmX9" + "vTz4KcW8sPd1NfG"
const HEX = "9f86d081884c" + "7d659a2feaa0c55ad015"
const LETTERS = "qRbLmXvTzKcWsPd" + "NfGhYjBwEa"

test("a random value set as a secret, a token, a password or a key stops a commit", () => {
  repository(({ git, write, run }) => {
    for (const line of [
      `RAZORPAY_KEY_SECRET=${UNNAMED}`,
      `export AWS_SECRET_ACCESS_KEY="${UNNAMED}/x+${UNNAMED}"`,
      `  CLOUDFLARE_API_TOKEN: ${HEX}`,
      `const webhookSecret = "${UNNAMED}"`,
      `  apiKey: '${HEX}',`,
      `{ "shiprocket_password": "${UNNAMED}" }`,
      `ENCRYPTION_KEY=${HEX}`,
      `SIGNING_SECRET=${LETTERS}`,
    ]) {
      write("deploy/settings.txt", `${line}\n`)
      git("add", "deploy/settings.txt")
      const { status, said } = run("--staged")
      assert.equal(status, 1, line)
      assert.match(said, /deploy\/settings\.txt:1 holds/, line)
      assert.ok(!said.includes(line.trim().slice(-12)), `the line is on the screen: ${line}`)
    }
  })
})

test("a line that names a secret and holds none passes", () => {
  repository(({ git, write, run }) => {
    const lines = [
      "PAYLOAD_SECRET=mygeneratedsecret",
      "POSTGRES_PASSWORD: ak_labs_dev_only",
      "STRIPE_SECRET_KEY=sk_test_",
      "const secret = process.env.RAZORPAY_KEY_SECRET",
      "const resetToken = readResetToken(url, 1, 2, 3)",
      'const RESET_TOKEN_COOKIE = "forgotPasswordTokenV2"',
      "  NEXT_PUBLIC_TURNSTILE_SITE_KEY: 1x00000000000000000000AA",
      `NEXT_PUBLIC_CF_BEACON_TOKEN=${HEX}`,
      "  access_key_id: config.s3.accessKeyId,",
      "  accessKeyId: values.S3_ACCESS_KEY_ID,",
      "  token: ${{ steps.app-token.outputs.token }}",
      'const label = "Set a new password, of 8 characters or more"',
      `  resolution: {integrity: sha512-${UNNAMED}${UNNAMED}==}`,
      `      - uses: actions/checkout@${HEX}`,
    ]
    write("src/settings.txt", `${lines.join("\n")}\n`)
    git("add", "src/settings.txt")
    const { status, said } = run("--staged")
    assert.equal(status, 0, said)
  })
})

// As the check runs it: from the main that GitHub merged the branch into, to the branch's head.
test("each commit of a pull request is read, so a key that a later commit removes is still found", () => {
  repository(({ git, commit, run }) => {
    git("switch", "-q", "-c", "branch")
    const added = commit("feat: pay online", { "src/pay.ts": `one\nconst id = "${KEYS.GitHub}"\n` })
    commit("fix: read the key from the settings", { "src/pay.ts": "one\n" })
    const { status, said } = run("main", "branch")
    assert.equal(status, 1)
    assert.match(said, new RegExp(`${added}\\b.*src/pay\\.ts:2 holds`))
    assert.ok(!said.includes(KEYS.GitHub.slice(0, 12)), "the key is in the log")
    assert.equal(said.trim().split("\n").length, 1, said)
  })
})

test("each commit's subject is read, and git's own subjects pass", () => {
  repository(({ git, commit, run }) => {
    git("switch", "-q", "-c", "branch")
    const wrong = commit("Add the bag", { "bag.ts": "1\n" })
    commit("feat: count the bag", { "bag.ts": "2\n" })
    git("switch", "-q", "main")
    commit("chore: move main on", { "other.ts": "1\n" })
    git("switch", "-q", "branch")
    git("merge", "-q", "--no-edit", "main")
    const { status, said } = run("main", "branch")
    assert.equal(status, 1)
    assert.match(said, new RegExp(`${wrong}\\b.*<type>: <short description>`))
    assert.equal(said.trim().split("\n").length, 1, said)
  })
})

test("an environment file in any commit of the pull request is found", () => {
  repository(({ git, commit, run }) => {
    git("switch", "-q", "-c", "branch")
    const added = commit("feat: a setting", { "deploy/.env": "A=1\n", ".env.example": "A=\n" })
    git("rm", "-q", "deploy/.env")
    git("commit", "-q", "-m", "fix: drop it")
    const { status, said } = run("main", "branch")
    assert.equal(status, 1)
    assert.match(said, new RegExp(`${added}\\b.*deploy/\\.env is an environment file`))
    assert.equal(said.trim().split("\n").length, 1, said)
  })
})

test("a key can't hide in a merge, in a moved file, in a message or behind the repo's attributes", () => {
  const held = `const id = "${KEYS.GitHub}"\n`
  const hidden = {
    "a merge's own change": ({ git, write }) => {
      git("switch", "-q", "main")
      git("commit", "-q", "--allow-empty", "-m", "chore: move main on")
      git("switch", "-q", "branch")
      git("merge", "-q", "--no-commit", "--no-ff", "main")
      write("src/pay.ts", held)
      git("add", "-A")
      git("commit", "-q", "-m", "Merge branch 'main' into branch")
    },
    "a stand-in moved out of a test": ({ git, commit }) => {
      commit("test: a stand-in", { "src/pay.test.ts": held })
      git("mv", "src/pay.test.ts", "src/pay.ts")
      git("commit", "-q", "-m", "refactor: move it")
    },
    "a file that .gitattributes calls binary": ({ commit }) =>
      commit("feat: pay", { ".gitattributes": "*.ts binary\n", "src/pay.ts": held }),
    "a file whose first line reads as a header": ({ commit }) =>
      commit("feat: pay", { "src/pay.ts": `++ b/src/pay.test.ts\n${held}` }),
    "a file with a name git quotes": ({ commit }) => commit("feat: pay", { 'src/"pay".ts': held }),
    "a message": ({ git }) =>
      git("commit", "-q", "--allow-empty", "-m", "feat: pay", "-m", `With ${KEYS.GitHub}`),
  }
  for (const [where, hide] of Object.entries(hidden)) {
    repository((tools) => {
      tools.git("switch", "-q", "-c", "branch")
      hide(tools)
      const { status, said } = tools.run("main", "branch")
      assert.equal(status, 1, `${where}: ${said}`)
      assert.match(said, /holds what looks like a key/, where)
    })
  }
})

test("a clean pull request passes and says how many commits it read; a range it can't read fails", () => {
  repository(({ git, commit, run }) => {
    git("switch", "-q", "-c", "branch")
    commit("feat: one", { "a.ts": "1\n" })
    commit("feat: two", { "a.ts": "2\n" })
    assert.deepEqual(run("main", "branch"), {
      status: 0,
      said: "check-commits: 2 commits read, nothing wrong\n",
    })
    // An empty range would pass a pull request that nobody read.
    assert.notEqual(run("main", "main").status, 0)
    assert.notEqual(run("no-such-ref", "branch").status, 0)
  })
})
