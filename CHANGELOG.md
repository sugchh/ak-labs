# Changelog

What changed in the store for its shoppers and its owner, in the form of [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). A pull request whose change a shopper or the store owner can see adds its line under `[Unreleased]`, in the section that fits (DEV-20).

## [Unreleased]

### Added

- A change reaches `main` only through a pull request whose `check` is green, for you too. GitHub refuses a direct push, a force push and a deletion.
- Each pull request becomes one commit on `main`, named after its title. GitHub offers no other way to merge.
- GitHub emails you when a package on `main` gets a serious security advisory. It looks once a day.
- Dependabot proposes package updates every Monday at 09:00, in two pull requests: Payload's packages, and all others. A new major version is left to you.
