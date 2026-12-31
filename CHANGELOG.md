# Changelog

What changed in the store for its shoppers and its owner, in the form of [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). A pull request whose change a shopper or the store owner can see adds its line under `[Unreleased]`, in the section that fits (DEV-20).

## [Unreleased]

### Added

- About opens in the store's own design, with its header, phone menu and footer. The other pages keep the template's until each is replaced.
- You edit the links of the header, the phone menu and the footer in the admin panel, and the sentences of the bar over the header. A link shows only while its page exists, and a saved change shows at the next visit.
- Business details, a new setting in the admin panel, holds what the footer says of the seller: the names, the GSTIN, what the store is, and when someone answers. An emptied field shows nothing.
- A link typed by hand has to be a path of this store, or a web, email or phone address. The admin panel refuses anything else.
- A change reaches `main` only through a pull request whose `check` is green, for you too. GitHub refuses a direct push, a force push and a deletion.
- Each pull request becomes one commit on `main`, named after its title.
- GitHub emails you when a package on `main` gets a serious security advisory. It looks once a day.
- Dependabot proposes package updates every Monday at 09:00, in up to three pull requests: Payload's packages, all others, and the Postgres image. A new major version is left to you.
- Each pull request is tested on a real database, in a browser at a phone's and a laptop's width, and for speed on a slow phone. One that changes only docs skips these.

### Changed

- About takes four of the page builder's blocks for now: Content, Call to Action, Banner and Media Block. The others show products or a form, which the store's design doesn't draw yet.
- The shop's pages show the store's own icon in the browser's tab. The template's icon never came through.

### Fixed

- A link that leads nowhere shows the page not found and stays there. In a production build that page loaded itself again for ever.
- A new shopper's first page shows about half a second sooner on a phone. The browser asked for it twice.
- The home page's heading stays inside a narrow phone's screen. Its longest word ran past the edge.
