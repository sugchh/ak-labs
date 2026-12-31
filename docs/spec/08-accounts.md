# 8. Accounts

## What comes over unchanged

- An account is needed to order. Sign-in lasts 30 days, and a new password ends every older session.
- A 6-digit code confirms an email address. It lasts 10 minutes and takes 5 tries. A new one can be asked for after a minute, at most 5 an hour for one address.
- A password link lasts 15 minutes. The page never says whether an address has an account.
- Google sign-in joins an account with a password only for Gmail addresses, and is hidden inside Instagram's and Facebook's browsers.
- Cloudflare's security check guards the forms that send email, and stays out of sight unless it is needed.
- The bag comes back at sign-in, and keeps what was added before it (BAG-13, BAG-18).
- The store owner can close an account, which erases it. Orders and invoices stay.

## Signing up and in

- **ACC-1** A new shopper gives an email, gets a code, and is signed in once the code is right. No password or name is asked for first: the name comes from the address at the checkout. A password can be set after the first order, or in Your details. Someone with a password can still use it. Under the button stands "Privacy says what we keep and why.", with the link. Fixes: U1. Interface gap 178.
- **ACC-2** "New here? Create an account" stands straight under the heading of Sign in, on the first screen of a phone and a laptop, on the way to the checkout too. It is the page's only way there. Fixes: G3. Interface gap 24.
- **ACC-3** Pressing Confirm email twice acts once and leads where the first press leads. A shopper on the way to pay lands on the checkout. Fixes: G4.
- **ACC-4** The way back to the checkout survives every turn: Change the email, Forgot your password, Google, and a new code. Fixes: G37.
- **ACC-5** After a refusal, the reason stands above the form where the page opens, and the focus moves to it. Check at a page height of 620 px. Fixes: G15.
- **ACC-6** The security check opens under a form's button, in room kept from the start, so no button moves when a form is first touched. Fixes: G43. Interface gap 235.
- **ACC-7** A shopper who returns before typing the code reads "We sent a code to meera@… Enter it", with a way to use another address. Fixes: U18.

## Codes

- **ACC-8** The code field keeps only digits as they are typed or pasted, with no length limit on what is pasted. "416 489" works. Fixes: G38.
- **ACC-9** The wait for a new code counts down: "Send a new code in 0:42". Fixes: U46.
- **ACC-10** After too many tries, the page says so and how long to wait. It never blames the account. Fixes: G39.
- **ACC-11** A sign-up begun again on another device says so on the first: "You started again on another device. Finish there, or start again here." The field for the code goes, since the old code no longer works. "Start again here" sends a new code to the same email, and the field is back. Fixes: G107.

## Limits on tries

- **ACC-12** Limits for one internet address leave room for a crowd, because many phones share one: 100 sign-ups an hour and 100 wrong passwords in 15 minutes. The tight limits are those of ACC-32. A sign-up and its first code count once. Fixes: G95.
- **ACC-13** After five wrong passwords the page says "Wait up to 15 minutes, or set a new password now", with the link. Fixes: U41.

## Passwords and Google

- **ACC-14** Someone who joined with Google and asks for a password link gets an email that says "You sign in with Google", with a button to do so. The page's words don't change. Fixes: G40.
- **ACC-15** Forgot password opens with the email already typed on Sign in. Fixes: U39.
- **ACC-16** A password of spaces alone is refused. The list of common passwords covers simple endings, such as "password123". Fixes: G76.
- **ACC-17** A shown password isn't capitalised, corrected or spell-checked by the phone. A press on the eye leaves the cursor in the field. Fixes: G90. Interface gap 234.

## Your details and addresses

- **ACC-18** After a refusal, Your details keeps everything that was typed. Fixes: G41.
- **ACC-19** Every account form carries the account it was opened for. If someone else is signed in when it is sent, nothing is saved, and the page says who is signed in. Fixes: G106.
- **ACC-20** If the session has ended, the page says "You've been signed out. Sign in again to carry on.", and the form comes back filled in after signing in. An address form then says "Your address isn't saved yet. Check it, then press Save address." until it is saved. Fixes: G42.
- **ACC-21** Add an address starts with the account's name and mobile number. Fixes: U39.
- **ACC-22** Saving an address the account already has adds nothing and says it is saved. Fixes: G118.
- **ACC-23** Saving an address that was deleted in another tab says it is gone and offers to add it again. Fixes: G76.
- **ACC-24** One rule for names holds on every form. A name needs at least one character that can be seen. The last name is optional everywhere. Fixes: G76, U78.
- **ACC-25** Invisible marks that change the reading direction are taken out of every address line. Fixes: G133.
- **ACC-26** A long word in an address wraps inside its card at 360 px. Fixes: G75.
- **ACC-27** Deleting an address, making one the default, connecting Google and saving a password each say what happened, where it happened, and the focus goes there. Fixes: U40.
- **ACC-28** The bin on a saved address stays where it is when it is pressed. "Yes, delete" never opens under that press, and "Keep it" stands beside it. Fixes: U43. Interface gaps 22, 161.
- **ACC-29** When an account is closed, one last email says that it is closed, what was erased, what stays of its reviews (RVW-28), and which invoices the law has the store keep. Fixes: U62.
- **ACC-44** Names and addresses are typed in English letters, accents included, with digits and ordinary marks. A field that gets another script or an emoji keeps what was typed and says "Type this in English letters." In the list at the top of a refused form, each such line names its field: "First name: type this in English letters." A name that Google gives in another script is asked for again before the first order.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **ACC-30** Signing up with an email that already has an account reads like any other: a code goes, and it signs that account in, an account made with Google included. An unknown email, a wrong password and a locked account read the same and take as long. Old issues 46, 49, 206, 210, 287.
- **ACC-31** Sign out ends the session on the server, so a copied cookie opens nothing. Other devices stay signed in. Back then shows no account, order or checkout page, and nothing typed at the checkout stays in the tab. Old issues 49, 122, 214, 235.
- **ACC-32** A stranger can't lock a shopper out: the tight limit on wrong passwords counts the email and the internet address together, and a higher one counts the email alone. Tries are counted only after the security check passes. Old issues 208, 212, 289.
- **ACC-33** The internet address is read only from a header that a visitor can't set. Without one, the email or the account alone is counted, never one count that everyone shares. Old issues 208, 227.
- **ACC-34** Counts hold a keyed hash, never the email or address itself, and are deleted when their time ends. Old issue 208.
- **ACC-35** A sign-up that is never finished is erased after 7 days. Old issue 46.
- **ACC-36** Codes and password links are never stored in a form that can be read, and never pass through a job, because Payload keeps a job's input. A send that the store gives up on is cancelled. Old issues 279, 284.
- **ACC-37** What a form keeps in a cookie is cut to its field's limit, lasts 10 minutes, and goes at sign-in and at sign-out. Old issues 204, 210.
- **ACC-38** Sign in shows one reason at a time. A password that holds the part of the email before the @ is refused in words that name that part. Old issues 204, 210, 212.
- **ACC-39** Google sign-in starts only from the store's own pages, uses PKCE, returns to an address fixed in the settings, and has a limit for one internet address. A signed-in shopper is sent on. Old issues 287, 291.
- **ACC-40** Inside any app's own browser, Google's button gives way to a line about opening the page in a browser. The button draws Google's current G, and a name from Google is cut to 60 characters. Old issue 287.
- **ACC-41** Your details can disconnect Google, because a code always works. Old issue 291.
- **ACC-42** While the security check runs, the button shows its doing words, at the checkout too, and the row says "Running a security check. We'll carry on as soon as it's done." When Cloudflare's box needs a tick, the row says "Tick the box above to finish". A screen reader hears "complete" once, and the box is drawn again when its column changes width. If the check can't load or doesn't finish, what was typed stays, the page says "The security check didn't finish. Reload the page and try again.", and Sign in and sign-up offer Google. Old issue 289. Interface gaps 49, 54.
- **ACC-43** An account keeps at most 20 addresses, and says so. Two saves of one address at the same moment keep one copy. When an address can't be made the default, its form opens and says what it needs. Old issues 218, 291.

## From the interface review

These come from the review of the old store's interface on 31 December 2026, and from the design drawn from it. Interface gap 105 names one of its 255 gaps.

- **ACC-45** From 1,024 px the account's side menu, with the links of the header's (FRM-76) and Sign out, stands beside its pages. It stays while the next page comes, with that page marked at once. Interface gap 81.
- **ACC-46** Once a code or a password link has gone, its page is headed "Check your email", in the browser's tab too. When none could be sent, the page says so and offers to send it, without a word about spam. The page of an old or a used link offers "Ask for a new link". Interface gaps 85, 179, 180.
- **ACC-47** When Google can't join an account that has the same email, Sign in says that this account opens with a code or its password, and keeps the email filled in. Interface gap 93.
- **ACC-48** On a laptop, Sign in and the pages of signing up hold the form alone, centred, with no photograph beside it.
- **ACC-49** Sign in offers "No password? Send me a code". It sends a code to the email typed there, keeping that email, and the code signs the shopper in (ACC-30). It is offered beside the password for everyone, so it tells nobody whether an account has one.
