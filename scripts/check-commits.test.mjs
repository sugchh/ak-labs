import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { GIT_ENV } from "./git-env.mjs"

const SCRIPT = fileURLToPath(new URL("check-commits.mjs", import.meta.url))

/** A throwaway repository with one commit on main, which `use` changes and runs the script in. */
function repository(use) {
  const repo = mkdtempSync(path.join(tmpdir(), "check-commits-"))
  const git = (...args) =>
    execFileSync("git", args, { cwd: repo, env: GIT_ENV, encoding: "utf8", stdio: "pipe" })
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
  const link = (target, file) => {
    rmSync(path.join(repo, file), { force: true })
    if (target) symlinkSync(target, path.join(repo, file))
  }
  const run = (...args) => runIn(repo, ...args)
  const runIn = (folder, ...args) => {
    const ran = spawnSync(process.execPath, [SCRIPT, ...args], {
      cwd: folder,
      env: GIT_ENV,
      encoding: "utf8",
    })
    return { status: ran.status, said: ran.stdout + ran.stderr }
  }
  try {
    git("init", "-q", "-b", "main")
    commit("chore: start", { "README.md": "one\n" })
    return use({ repo, git, write, commit, link, run, runIn })
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
}

// Each is made up, and put together here so that no scanner takes this file for a leak.
const KEYS = {
  "a private key": "-----BEGIN RSA " + "PRIVATE KEY-----",
  "a PGP private key": "-----BEGIN PGP " + "PRIVATE KEY BLOCK-----",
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
      `const secret = process.env.PAYLOAD_SECRET || "${UNNAMED}"`,
      `const secret = process.env.PAYLOAD_SECRET ?? "${UNNAMED}"`,
      `{ token: "a short one", secret: "${UNNAMED}" }`,
      `headers: { Authorization: "Bearer ${HEX}" }`,
      `{ site: process.env.NEXT_PUBLIC_SITE_KEY, secret: "${UNNAMED}" }`,
      "DATABASE_URL=postgres://owner:a-plain-word" + "@db.example.com/store",
      `const razorpaySecret: string = "${UNNAMED}"`,
      `  private apiSecret?: string | undefined = "${UNNAMED}"`,
      `SMTP_PASS=${UNNAMED}`,
      `  auth: { user: "store", pass: "${UNNAMED}" },`,
      `NEXT_PUBLIC_RAZORPAY_KEY_SECRET=${UNNAMED}`,
      `api_token: ${UNNAMED} region=a-plain-long-name`,
      `SECRET:${HEX}=a-plain-long-name`,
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

// Prettier puts a long value on a line of its own.
test("a random value on the line after its name stops a commit", () => {
  repository(({ git, write, commit, run }) => {
    const line = `  "${UNNAMED}"`
    for (const name of [
      "const webhookSecret =",
      "  smtpPass:",
      "  process.env.PAYLOAD_SECRET ||",
    ]) {
      write("src/pay.ts", `${name}\n${line}\n`)
      git("add", "src/pay.ts")
      const { status, said } = run("--staged")
      assert.equal(status, 1, name)
      assert.match(said, /src\/pay\.ts:2 holds/, name)
      assert.doesNotMatch(said, /src\/pay\.ts:1 holds/, name)
    }
    // The name was there before, and the commit changes the value alone.
    commit("feat: pay", { "src/pay.ts": "one\n\nconst secret =\n  read()\n" })
    write("src/pay.ts", `one\n\nconst secret =\n${line}\n`)
    git("add", "src/pay.ts")
    assert.match(run("--staged").said, /src\/pay\.ts:4 holds/)
    // Nor is a key that was there before this commit's, though the line it stands in runs on.
    const legacy = `const secret = "${UNNAMED}", other =\n`
    commit("feat: other", { "src/pay.ts": `${legacy}  read()\n` })
    write("src/pay.ts", `${legacy}  write()\n`)
    git("add", "src/pay.ts")
    assert.equal(run("--staged").status, 0)
    // A line is held to the name right above it, and to no other line's value.
    write("src/pay.ts", `one\n\nconst secret =\n  read()\nconst id =\n${line}\n`)
    git("add", "src/pay.ts")
    assert.equal(run("--staged").status, 0)
  })
})

// The base64 of a lockfile's hash holds every letter, so it can hold a Turnstile key's shape by chance.
test("a hash in the lockfile that reads like a Turnstile key passes, and the key itself doesn't", () => {
  const key = KEYS["Cloudflare, Turnstile's"]
  repository(({ git, write, run }) => {
    for (const before of ["q7Rb2Lm", "q7Rb2L+", "q7Rb2L/"]) {
      write("pnpm-lock.yaml", `    resolution: {integrity: sha512-${before}${key}XyZ==}\n`)
      git("add", "-A")
      const { status, said } = run("--staged")
      assert.equal(status, 0, said)
    }
    for (const line of [`sitekey=${key}`, `<div data-sitekey='${key}'>`, key]) {
      write("pnpm-lock.yaml", `${line}\n`)
      git("add", "-A")
      assert.equal(run("--staged").status, 1, line)
    }
  })
})

// Without a limit on a name's length, one such line took more than 20 seconds.
test("a long line that only repeats a secret's name is read at once", () => {
  repository(({ git, write, run }) => {
    write("src/long.js", `${"secret".repeat(40_000)}\n`)
    git("add", "-A")
    const start = performance.now()
    assert.equal(run("--staged").status, 0)
    assert.ok(performance.now() - start < 5_000)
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
      "DATABASE_URL=postgres://ak-labs:ak_labs_dev_only@127.0.0.1:5435/ak-labs",
      "DATABASE_URL=postgres://store:store@postgres:5432/store",
      "DATABASE_URL=postgres://${USER}:${PASSWORD}@db.example.com/store",
      "  access_key_id: config.s3.accessKeyId,",
      "  accessKeyId: values.S3_ACCESS_KEY_ID,",
      "  token: ${{ steps.app-token.outputs.token }}",
      'const label = "Set a new password, of 8 characters or more"',
      `  resolution: {integrity: sha512-${UNNAMED}${UNNAMED}==}`,
      `      - uses: actions/checkout@${HEX}`,
      "const siteSecret: string = process.env.SITE_SECRET",
      "  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },",
      "const secret =",
      "  process.env.PAYLOAD_SECRET ||",
      '  "a-secret-for-development"',
      "NEXT_PUBLIC_RAZORPAY_KEY_SECRET=",
      "S3_ACCESS_KEY_ID=",
      "S3_SECRET_ACCESS_KEY=",
      "S3_REGION=ap-south-1",
      "exports.enterPassiveModeIPv6 = enterPassiveModeIPv6;",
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

test("a subject is the message's first line, and only a merge may call itself one", () => {
  for (const words of [["#12 a wrong subject", "feat: x"], ["Merge stuff I wrote"]]) {
    repository(({ git, run }) => {
      git("switch", "-q", "-c", "branch")
      git("commit", "-q", "--allow-empty", ...words.flatMap((each) => ["-m", each]))
      const { status, said } = run("main", "branch")
      assert.equal(status, 1, words[0])
      assert.match(said, /the subject must read/, words[0])
    })
  }
})

// `git commit -v` puts the whole diff into the message file, below a line of its own, and drops both.
test("what git shows of the diff below its scissors line is no part of the message", () => {
  repository(({ repo, git, write, commit }) => {
    const held = `const id = "${KEYS.GitHub}"\n`
    commit("feat: pay", { "src/pay.ts": held })
    write(
      ".git/hooks/commit-msg",
      `#!/bin/sh\nexec "${process.execPath}" "${SCRIPT}" --message "$1"\n`
    )
    chmodSync(path.join(repo, ".git/hooks/commit-msg"), 0o755)
    /** Commits with an editor that writes those words at the top of what git shows it. */
    const commitWith = (words, ...settings) => {
      write(".git/words", `${words}\n`)
      write(".git/editor", '#!/bin/sh\ncat .git/words "$1" >.git/both && mv .git/both "$1"\n')
      const env = { ...GIT_ENV, GIT_EDITOR: "sh .git/editor" }
      const args = [...settings, "commit", "-q", "-v", "--allow-empty"]
      return spawnSync("git", args, { cwd: repo, env, encoding: "utf8" })
    }
    write("src/pay.ts", "one\n")
    git("add", "-A")
    assert.match(git("diff", "--cached"), new RegExp(KEYS.GitHub))
    const removed = commitWith("fix: read the key from the settings")
    assert.equal(removed.status, 0, removed.stderr)
    write("src/pay.ts", held)
    git("add", "-A")
    assert.equal(commitWith("feat: pay", "-c", "core.commentChar=;").status, 0)
    // The message itself is read as before.
    assert.equal(commitWith(`feat: pay\n\nWith ${KEYS.GitHub}`).status, 1)
    assert.equal(commitWith("A wrong subject").status, 1)
    // git commit -m shows no diff, and keeps every line: one that starts with "#", and those below one
    // that reads like git's own.
    const scissors = `# ${"-".repeat(24)} >8 ${"-".repeat(24)}`
    for (const body of [`# With ${KEYS.GitHub}`, `${scissors}\nWith ${KEYS.GitHub}`]) {
      assert.throws(() => git("commit", "--allow-empty", "-m", `feat: pay\n\n${body}`), /a key/)
    }
  })
})

// GitHub's runner obeys a line of the log that starts with "::", and "##[" anywhere in one.
test("a file's name can't write a command into the log", () => {
  repository(({ git, commit, run }) => {
    git("switch", "-q", "-c", "branch")
    commit("feat: a setting", { "a\n::error::b ##[error]c/.env": "A=1\n" })
    const { status, said } = run("main", "branch")
    assert.equal(status, 1)
    assert.equal(said.trim().split("\n").length, 1, said)
    assert.doesNotMatch(said, /##\[/)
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
    "a file after a test, with a line's end in its name": ({ commit }) =>
      commit("feat: pay", { "a.test.ts": "1\n", "b\u2028.ts": held }),
    "a file in place of a link": ({ git, commit, link }) => {
      link("README.md", "pay.ts")
      git("add", "-A")
      git("commit", "-q", "-m", "feat: a link")
      link(null, "pay.ts")
      commit("feat: pay", { "pay.ts": held })
    },
    "a message": ({ git }) =>
      git("commit", "-q", "--allow-empty", "-m", "feat: pay", "-m", `With ${KEYS.GitHub}`),
    "a message, on the line after its name": ({ git }) =>
      git("commit", "-q", "--allow-empty", "-m", "feat: pay", "-m", `secret:\n"${UNNAMED}"`),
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

// git shows no change of its own for a merge of three branches or more.
test("a merge that git can't show the changes of is refused", () => {
  repository(({ git, commit, run }) => {
    for (const name of ["one", "two", "branch"]) {
      git("switch", "-q", "-c", name, "main")
      commit(`feat: ${name}`, { [`${name}.ts`]: "1\n" })
    }
    git("merge", "-q", "--no-edit", "one", "two")
    const { status, said } = run("main", "branch")
    assert.equal(status, 1, said)
    assert.match(said, /merges more than two branches/)
  })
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

// A clone of a few commits deep ends where it was cut, so a commit before that would go unread.
test("a clone that doesn't hold the whole history fails", () => {
  repository(({ repo, git, commit, run, runIn }) => {
    git("switch", "-q", "-c", "branch")
    commit("feat: one", { "a.ts": "1\n" })
    commit("feat: two", { "a.ts": "2\n" })
    assert.equal(run("main", "branch").status, 0)
    git("clone", "-q", "--depth=2", "--no-single-branch", `file://${repo}`, ".git/shallow")
    const { status, said } = runIn(path.join(repo, ".git/shallow"), "origin/main", "HEAD")
    assert.equal(status, 1, said)
    assert.match(said, /no whole range of commits/)
  })
})
