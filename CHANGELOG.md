# Changelog

What changed in the store for its shoppers and its owner, in the form of [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). A pull request whose change a shopper or the store owner can see adds its line under `[Unreleased]`, in the section that fits (DEV-20).

## [Unreleased]

### Added

- A change reaches `main` only through a pull request whose `check` is green, for you too. GitHub refuses a direct push, a force push and a deletion.
- Each pull request becomes one commit on `main`, named after its title.
- GitHub emails you when a package on `main` gets a serious security advisory. It looks once a day.
- Dependabot proposes package updates every Monday at 09:00, in up to three pull requests: Payload's packages, all others, and the Postgres image. A new major version is left to you.
- Each pull request is tested on a real database, in a browser at a phone's and a laptop's width, and for speed on a slow phone. One that changes only docs skips these.

### Fixed

- A link that leads nowhere shows the page not found and stays there. In a production build that page loaded itself again for ever.
- A new shopper's first page shows about half a second sooner on a phone. The browser asked for it twice.
- The home page's heading stays inside a narrow phone's screen. Its longest word ran past the edge.
