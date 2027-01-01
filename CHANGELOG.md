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
- A page that couldn't load says so in the store's own words, and in the browser's tab, with another try and a way home. One that couldn't load at all has the logo too, where the screen stayed white. Only the checkout and the pages that follow it ask about a payment.
- About shows as it was drawn: a greeting, the title, a sentence and a button beside six photographs, then "Who runs the stall" on a band of cloth, and "How the stall works" on green with its icons.
- You edit every word and photograph of About in the admin panel, and the form says under each field where it shows, and that About's own parts need the address "about". It has a new opening, "Words beside photographs", and two new parts, "Band of words" and "Statements with icons". Each takes as many or as few things as you give it, with six photographs at most.
- The store has its new finish, "paper on cloth": soft shadows in the store's own dark brown, a button that gives a little under a press, and nothing that moves for a shopper who asked for less motion. The pages that are still the template's keep the old look until each is replaced.
- Each icon of the header has its word under it, such as "Sign in" or "Account". Where a screen or larger text has no room for every word, they all go together.
- "Skip to content" is the first link of a page in the store's own design, for someone at a keyboard.
- A finger can drag the phone menu shut.
- A browser with JavaScript off reads that the store needs it, and the WhatsApp number to write to. You edit the number in Business details.

### Changed

- About takes six of the page builder's blocks for now: Band of words, Statements with icons, Content, Call to Action, Banner and Media Block. The others show products or a form, which the store's design doesn't draw yet.
- A link to a category shows in the header, the menu and the footer only while something in it can be bought, so Art waits for its first piece. When you change a piece, the link follows at the next visit.
- The page and its links are called "About the stall". A new store's footer starts with that name.
- The straight quotation marks and apostrophes that you type in a page, a link, the bar over the header or Business details show as curly ones, round bold words and links too. Feet and inches, such as 5'6", stay as you type them.
- A button that sends something says what it does while it works, such as "Signing in", takes one press and keeps the keyboard's place. So do Add to cart, the cart's plus, minus and remove, "Go to payment", and the form on a page that you write.
- A phone's Back closes the open menu, cart or dialog first. A second Back leaves the page.
- A name typed with capital letters, for a page, a product or a category, is saved in small letters.
- Only the first link of a page that you write is a yellow button, whatever look the others are given. The rest have an outline.
- The phone menu ends in Help on cloth. A press on the row of the page that is open goes to its top.
- The header stays as it is while the page moves less than 6 px, and at the top of a page it stands whole at once.
- With large text, a phone's side margins stay as narrow as they are, so the words have the room.
- The menu's button keeps its pressed look until the menu is there, on a slow phone too. The menu slides in for a finger or a mouse, and is there at once for someone at a keyboard.
- On a tablet, the photographs of About reach both edges of the page's column, as what stands under them does.
- A page that couldn't load, a page that couldn't load at all and a browser with JavaScript off each show one sheet in the store's design. "Try again" says "Trying again", and after a second failure the page says "It still didn't load." The bar over the header stays on an error page.
- A press that gets no answer in ten seconds ends, and says what didn't come: the page, the menu or a form's answer. Everything typed is still there. A payment waits for half a minute.
- A form says in the store's own words what a field needs, such as "Enter your email, like name@example.com.", and the browser's own bubble never comes. The words go as soon as the field is changed, and what the form said of the last press goes with any change.
- For a shopper who asked for less motion, the small spinner stands still and fades on every page, and the loader says "Loading".
- A shopper who opens an order without being signed in is sent to Sign in, and back to the order after it.
- The shop's pages show the store's own icon in the browser's tab. The template's icon never came through.

### Fixed

- A double press on the phone menu's button opens the menu, by Enter or Space too. The second press landed in it, and took the shopper to another page or closed it again. A press on the page works as soon as the menu starts to close.
- When a form is refused, its reason takes the keyboard's place, so a screen reader reads it, after a second refusal in the same words too. A refused field and its whole message are on the screen together. So do the words that a link is on its way, after Forgot password and Find my order.
- The form for a new page opens in the admin panel. It stayed empty.
- A link leaves the store's pages when you unpublish its page while a newer draft of it stands. It stayed for up to a day.
- A link in the header or the footer of the pages that are still the template's comes as soon as you publish its page. It stayed away until the settings were saved again.
- After a link, the keyboard goes on from the top of the new page, and a screen reader hears its heading. The focus stayed on the pressed link or was lost, and the shop's page had no heading. It is called "All pieces" now, as the menu calls it.
- An address with capital letters opens the page. It was a page not found.
- An address is saved right after signing in. The form said to check the connection until the page was loaded again.
- What a guest put in the cart goes to the account when they sign in, and into the account's own cart if it has one. It does so however slow the line is, once, and the browser keeps the cart until the account has it. A quick sign-in lost it, and so could a product added at the same moment.
- A cart that holds a product or an option you deleted or put in the trash still opens, changes and goes to an account, without that line. The store refused the whole cart. A line goes too when you start to sell its product in options, since it names none.
- Many changes to one cart at the same moment are saved one after the other, and a change that can't be saved in a few seconds says so. They could make every page of the store wait.
- A photograph's new description or new file shows on every page at its next visit, and a deleted one leaves it. The pages kept the old one for up to a day, or showed a broken picture.
- "Click here" to shop after a sign-out, and "Continue shopping?" in an empty checkout, open the shop. Both led to a page that isn't there.
- Nobody can put a cart on another shopper's account.
- Add to cart no longer says that it worked when the connection is lost. After a payment that went through, another press of "Pay now" asks for the order and pays nothing.
- An error of the store's own says so. It read as a wrong password on Sign in, and as being signed out on Sign out.
- A shopper whose account can't be read stays on its page, and is never told to sign in.
- A phone number, a count and a date stay on one line in the bar over the header, the footer, a button and a caption too, as do "5–7 days", a date with its year, and a bold number with its word.
- A link, a filter, a sort or a search pressed without a connection leaves the page as it is and says "You're offline." Its button "Try again" presses the same thing again, and the message stays until you close it or the page changes. The browser's own error page took the store's place. The menu says so too when it can't be fetched, where the page loaded itself again. A page that was waited for says nothing once the shopper has gone back or on to another.
- What the checkout says of a refused payment goes as soon as the cart changes. Its button "Try again" is gone, since it asked for no payment: "Go to payment" over the words does.
- Sign in, Create account, Forgot password, the account's details, an address, Sign out and Find my order keep what was typed when no answer comes, and say to check the connection. Sign in took a lost connection for a wrong password, and Sign out for being signed out. Sent again, none makes a second account or a second address.
- "Try again" on an error page asks the store for the page again. It drew the same error.
- A search in the shop finds products by their titles. Every search ended on the error page.
- A hidden NUL character in an address, a search or a form is no server error any more.
- A link that leads nowhere shows the page not found and stays there. In a production build that page loaded itself again for ever.
- A new shopper's first page shows about half a second sooner on a phone. The browser asked for it twice.
- The home page's heading stays inside a narrow phone's screen. Its longest word ran past the edge.
