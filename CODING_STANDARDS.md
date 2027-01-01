# Coding standards

The judgement rules that code keeps to and a review applies, beside `CONSTRAINTS.md`, the records in `docs/adr/` and `GLOSSARY.md`. A rule that a check can hold belongs in the check, as a lint rule, a hook or a test, and not here. They come from the old store, and so do their lessons.

## Stand-ins answer as the real tool does

A stand-in is a script on a test's `PATH` in place of a real command, such as `docker`, `git`, `ssh`, `gh` or `curl`, so that no test reaches an outside service. It answers what the real command answers, line for line.

- Where the real command runs on this machine with no network and no daemon, such as `git` or `docker compose config`, a test runs it once and holds the stand-in's answer to the real one.
- Where the real command can't run here, the stand-in answers as its manual says, and the case names the manual.
- Where code can run under stand-ins, the test runs it. A case that reads a script's text checks what the script says, and only a run checks what it does.

The lesson: a stand-in for Docker answered `config --images backend` with one name, where the real Compose prints three, so a bug that stopped every release passed every test.

## Each step of an unattended run survives the run's end

An unattended run is one that nobody watches: a Payload job, a run over SSH or from CI, or one as root on the server. Each of its steps survives a cancelled run, a timeout, a lost connection, and a second run starting beside it. For each step, a review asks what happens when the run ends right there, and when a second run starts right then.

- A step that must finish once it starts runs apart from the connection that started it.
- A step that two runs must not share takes a lock, and says that it waits.
- The run tried again reaches the same end from whatever a stopped run left.

The lessons: a deploy died at its next write after its connection dropped, halfway through the store's step, and two deploys migrated the database at once.

## A type says what is true

The store's own code has the strictest types that TypeScript and its lint can hold, by the store owner's word of 1 January 2027. `tsconfig.json` has every strict flag on, for every file. `scripts/strict-types.mjs` refuses what gets round the types in the store's own files: an `any`, a `!`, an `as` that nothing proves, a promise that nobody waits for, and a `switch` that forgets a case. What is left to a review is whether a type is true.

- What comes from outside, such as an answer, a form, an address or `JSON.parse`, is `unknown` until the code has looked. A function that says `value is Page` looks at all that it claims.
- A state that can't be is one that can't be written: a union with a name for each case, and no object of optional fields that mean something only together. A `switch` over it has no `default`, so a new case is a type error at each place that has to know it.
- A field that may be missing says so, and `undefined` is written out where it may be handed on.
- A rule is switched off for one line, with the reason why the type is true all the same. "TypeScript doesn't know" is no reason, and what it doesn't know is.
- Payload's types say that a field is there, and a draft in the live preview may lack it. So a guard that looks needless on a page's field stays.

The lesson: the lint found 25 checks of the browser tests that nobody waited for. A failure of one came late, and could land on another step or another case.

## A slow case has a time limit of its own

A case that loads a part's code on a press, or draws a PDF, names its own limit, with room for a busy runner: 60 seconds for a PDF, as in the old store. The limits in the configs are for every other case.

The lesson: in the old store, such a case ran out of Vitest's own 5 seconds on a busy machine.

## A review keeps the old cases

A case that a change didn't set out to change stays as it was, and a case from the old store changes only where `docs/spec` says the behaviour does. On a pull request, the quick job lists the old cases that it touched: open the job's run, and read "Old test cases that this pull request changes" on its summary. To see the list before that, run:

```sh
node scripts/changed-cases.mjs <base>
```

- `<base>` is the commit the change started from, such as `$(git merge-base main HEAD)`.
- It prints one line for each case that `<base>` holds and the working tree changed or removed: changed or removed, the file and line, and the case's name. No line means no old case changed.
- A review holds each line to the cases that the ticket names. The job passes whatever the list holds, so only a review does this.
- When it can't read a file's cases, it names the file and exits 1, and the job fails. Mend the file, or mend the script first, in a pull request of its own: the job runs `main`'s copy.

## A record says why, and stays true

A record is an ADR in `docs/adr/`.

- It says what was decided and why, and what was turned down. How the code is built and which tests hold it are read in the code: a record names the file, once.
- A change that makes a sentence of a record untrue changes that sentence in the same pull request. A review looks for the changed rule's words in `docs/` and `GLOSSARY.md`.

The lesson: in one round of work the records grew from 189,000 words to 250,000, and both reviews found paragraphs that were no longer true.
