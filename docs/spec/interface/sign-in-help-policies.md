# Interface gaps: Sign in, help and policies

The 44 gaps on these pages, from the review of the old store's interface on 31 December 2026, the first to fix first. [The index](../interface.md) says how to read them.

## 23. After a refused sign-in or registration, the words that explain it land just under the edge of the screen

- **Priority:** Fix first. **Kind:** interface, layout.
- **Rules:** [FRM-68](../01-store-frame.md)
- **Why it matters:** The shopper sees a pink box and no reason, so they type the same thing again or give up on the account they need to order. A focused element's message must not land outside the view (content bleeds, controls float; never let scrolling clip critical content).
- **In the old store:** The refused field takes the focus, and the browser scrolls only until the field itself shows, 16 px above the edge. The message starts 8 px under the field, so it falls past the edge. The shared field's classes hold no room for it.
- **Change:** Add `aria-invalid:scroll-mb-24` to STATES in input-styles.ts. The browser then keeps 96 px free under a refused field, enough for a two-line hint and a two-line message.
- **In the new store:** When a field is refused, the page scrolls far enough to show the field, its hint and the message under it.
- **How it was seen:** Live pages opened at the address a refusal comes back to. In a 1366 by 622 window (a 768 px tall laptop less the browser's bars) the message stands at 614 to 654 px, for a wrong password and for an email that has an account. At 390 by 664 (a phone with Safari's bars) a common password's message stands at 704 to 744 px. At 360 by 560 it is 552 to 592 px. With the After added to the page the four cases measured moved wholly into view: 518 to 558 of 622 (twice), 608 to 648 of 664, 456 to 496 of 560.
- **Pages:** Sign in, Sign in, from the checkout, Create an account. **Widths:** 360, 390, 1366 px.
- **Old files:** `apps/storefront/src/components/ui/input-styles.ts:10`, `apps/storefront/src/components/ui/field-error.tsx:12`, `apps/storefront/src/components/auth/sign-in-form.tsx:108`, `apps/storefront/src/components/auth/password-field.tsx:68`, `apps/storefront/src/app/register/page.tsx:161`, `apps/storefront/src/app/register/page.tsx:187`, `apps/storefront/src/app/register/page.tsx:199`, `apps/storefront/src/components/auth/sign-in-form.tsx:113`

## 24. A first-time buyer sent to sign in from the checkout can't see the way to make an account

- **Priority:** Fix first. **Kind:** interface, layout.
- **Rules:** [ACC-2](../08-accounts.md)
- **Why it matters:** Every order needs an account, so this page is where a new shopper decides to go on. They see a form asking for a password they don't have. What most visitors of a view need belongs near its top (order by importance).
- **In the old store:** "Create an account" is the last thing on the page, an outline button under Google, both fields, Forgot your password and Sign in.
- **Change:** For the checkout's visit, put the way in under the heading's line and drop the button at the foot: `<p className="mt-2">New here? <Link href={registerHref}>Create an account</Link></p>` after the lead.
- **Drawings:** `SignInCheckoutLaptop`, `SignInCheckoutPhone`, `SignInGooglePhone`, `SignInLaptop`, `SignInPhone`, `SignInTriesPhone`
- **How it was seen:** Live /login?next=/checkout. The button stands at 792 to 844 px in a 1366 px wide window, so it is out of view both at 622 px tall and at 768 px tall; at 723 to 775 px on a phone, out of view at 390 by 664 and at 360 by 560. It shows whole at 1440 by 900 and 390 by 844. The code says the button was drawn for this very shopper, because "a new shopper arrives there mid-purchase". With the After in the page the link stands at 335 to 354 px on the laptop and at 266 to 285 px at 390 and 320 px, and Sign in moves down 33 px.
- **Pages:** Sign in, from the checkout, Sign in to check out. **Widths:** 320, 360, 390, 1366 px.
- **Old files:** `apps/storefront/src/components/auth/sign-in-page.tsx:90`, `apps/storefront/src/components/auth/sign-in-page.tsx:133`, `apps/storefront/src/components/auth/sign-in-page.tsx:132`

## 25. Forgot password promises a link to people who joined with Google, and none is ever sent

- **Priority:** Fix first. **Kind:** interface, writing.
- **Rules:** [ACC-14](../08-accounts.md)
- **Why it matters:** For an account made with Google the sentence isn't true: there is an account, and no link comes. Sign in had just told them to "set a new password", so they look in spam, send it again and never get in. An answer must be true for everyone who reads it.
- **In the old store:** "If there's an account with meera@example.com, a link to choose a new password is on its way. It works for 15 minutes." Then: "Nothing after a few minutes? Look in spam, or send it again."
- **Change:** Keep the first sentence, and change the line under it, for everyone alike: "Nothing after a few minutes? Look in spam. If you joined with Google, there's no password to reset: go back and press Continue with Google." It names no account, so it gives nothing away.
- **Drawings:** `ForgotSentPhone`
- **How it was seen:** backend lib/password.ts sendPasswordLink returns without sending when the email has no password sign-in, which is so for an account that Google made. Saw the page's words in Storybook (Link Sent) and on the live store at /forgot-password?sent=1.
- **Pages:** Forgot your password, Sign in, Forgot your password?. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/auth/forgot-password-page.tsx:59`, `apps/storefront/src/components/auth/forgot-password-page.tsx:71`, `packages/shared/src/errors.ts:56`

## 26. Create account and Confirm email look dead while they work, and take a second press

- **Priority:** Fix first. **Kind:** accessibility, interaction, interface.
- **Rules:** [FRM-16](../01-store-frame.md)
- **Why it matters:** A shopper who sees nothing happen presses again. A second Create account sends a second code, which makes the first one useless, and an earlier test found that a second Confirm email drops the way back to the checkout. It breaks DESIGN.md's Loading rule for buttons, which Sign in, Send the link and Save password on the neighbouring pages all keep.
- **In the old store:** \<button type="submit" className=\{rowButton()\}\>Create account\</button\>, and the same plain button for Confirm email and Send a new code. Nothing changes after a press.
- **Change:** Use the button the store already has, as Forgot and Reset do: \<SubmitButton waiting="Creating account" className=\{rowButton()\}\>Create account\</SubmitButton\>, \<SubmitButton waiting="Confirming" …\>Confirm email\</SubmitButton\>, and \<SubmitButton waiting="Sending" className=\{flushLink\}\>Send a new code\</SubmitButton\>.
- **Drawings:** `RegisterWaitingPhone`
- **How it was seen:** Checked twice. Checked again: the button stayed "Create account" and never turned off or said it was busy. In this run the second press did not send the form again, though it did in the agent's.In Storybook I filled each form and pressed its button twice. Register: 2 submissions, 0 changes to the button (never disabled, no aria-busy). The code step: the same. Forgot's button on the same test went to "Sending", disabled and aria-busy. The lost way back is from the earlier report (g4, g153); I did not repeat it, since it needs a real account.
- **Pages:** Create an account, Check your email (the code step), Confirm your email. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/register/page.tsx:204`, `apps/storefront/src/app/register/confirm/page.tsx:113`, `apps/storefront/src/components/auth/resend-code.tsx:32`

## 27. When registering fails as a whole, the page scrolls down to the password and the reason is off the top of the screen

- **Priority:** Fix first. **Kind:** layout.
- **Rules:** [ACC-5](../08-accounts.md)
- **Why it matters:** The shopper presses Create account, and the same form comes back with an empty password, nothing red and no word of what happened. "That's a lot of tries. Wait up to an hour" is exactly what they need to read before pressing again. The most important content must be where the page lands.
- **In the old store:** `<Notice kind="danger" id="register-failed">` stands above Continue with Google, while the focus goes to the empty password at the foot of the form (`failed ? "password" : undefined`; on Sign in `focusPassword={refusal === "failed"}`).
- **Change:** Draw the refusal with the store's own `<FocusedNotice kind="danger" id="register-failed">`, and take `(failed ? "password" : undefined)` out of Register's focus and `focusPassword` out of Sign in, so the words take the focus, as they already do on Your details.
- **Drawings:** `RegisterFailedPhone`
- **How it was seen:** Checked twice. Checked again on the live store at 390 by 664: the reason stands 37 to 121 px above the screen.Live /register?error=wait. At 390 by 664 the page is scrolled 400 px and the notice stands at -121 to -37 px; at 360 by 640, -133 to -49; at 1366 by 622, -112 to -53. Live /login?error=failed is cut in half under the header at 360 by 640 (-33 to 51 px, the header ends at 57) and at 1366 by 622 (-37 to 47). On taller windows (390 by 844, 1366 by 768, 1440 by 900) the notice shows. With the focus put on the notice instead, it stood wholly in view in all five failing cases: 279 to 363 px on the phones, 303 to 387 and 316 to 375 on the laptop. The same happens for the security check's refusal and for "We couldn't create your account just now", which use the same notice. A comment in the code chose the password because it comes back empty; that holds only while the notice is in view too.
- **Pages:** Create an account, Sign in. **Widths:** 360, 390, 1366 px.
- **Old files:** `apps/storefront/src/app/register/page.tsx:77`, `apps/storefront/src/app/register/page.tsx:93`, `apps/storefront/src/components/auth/sign-in-page.tsx:95`, `apps/storefront/src/components/auth/sign-in-page.tsx:129`

## 28. Register says "This email signs in with Google." and stops there

- **Priority:** Fix first. **Kind:** writing.
- **Rules:** [ACC-30](../08-accounts.md)
- **Why it matters:** The shopper has an account and isn't told so, or how to get in. In Instagram, where much of the traffic arrives, the page sends them to their email and then refuses the email. An error must say what to do next.
- **In the old store:** Under the email: "This email signs in with Google." No next step and no link. Inside Instagram the same page also says, higher up: "Google sign-in doesn't work inside Instagram. Use your email, or open this page in your browser."
- **Change:** errors.ts:233: "This email already has an account, made with Google. Press Continue with Google above to sign in." Inside Instagram's or Facebook's browser, where that button is missing: "This email already has an account, made with Google. Open this page in your browser to sign in with it."
- **In the new store:** Create an account asks for an email alone and sends a code. The code opens an account made with Google too, so nobody is stopped here.
- **How it was seen:** Checked twice. Checked again on the live store: the sentence has no link and nothing after it.Opened /register?error=signs\_in\_with\_google on the live store at 390 px, and again with Instagram's user agent: both sentences stand on one screen, about 280 px apart. page.tsx:167 draws its two links for account\_exists alone. Tried the new words in the page at 390 and 320 px: two lines at 390 px, and nothing overflows at either width. ADR 0134 records the words, not a reason for leaving the next step out.
- **Pages:** Create an account. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `packages/shared/src/errors.ts:233`, `apps/storefront/src/lib/register-form.ts:34`, `apps/storefront/src/app/register/page.tsx:167`, `apps/storefront/src/lib/in-app-browser.ts:44`

## 83. Three pages make three different claims about the photographs, and the pictures don't bear them out

- **Priority:** Fix next. **Kind:** interface, writing.
- **Rules:** [HOM-7](../03-home.md), [PRD-8](../05-product-page.md), [WRT-3](../07-written-pages.md)
- **Why it matters:** Someone about to pay a store they don't know reads "daylight" and "grey card" under a saree lit by a spotlight in a teal room. One claim that is plainly untrue makes the true ones doubtful.
- **In the old store:** About: "a small-batch piece shows its batch … Nothing is computer-generated or from a stock library." Home: "each one shows the piece it's listed with." Every piece: "Photographed in daylight against a grey card."
- **Change:** about-piece.tsx:6: delete the first sentence and keep "Your screen may shift the colour slightly." Home: "We take every photograph ourselves. Each one shows the piece, or the batch it comes from." About's last sentence stays only if the owner can stand behind it for every photograph in the shop.
- **Drawings:** `AboutLaptop`, `AboutPhone`
- **How it was seen:** Set the live pages side by side: the magenta saree stands in a teal room with brass vases and a beam of light, and About's six photographs have black, teal, yellow and pink sets. The daylight sentence is fixed text on every piece. The earlier report's g96, that most source files carry an AI label, can't be seen from the pages, so I neither confirm nor repeat it.
- **Pages:** About, Home, A piece's page, A sold piece's page, Home in Google's results. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/content/about.md:28`, `apps/storefront/content/home.md:13`, `apps/storefront/src/components/piece/about-piece.tsx:6`, `apps/storefront/src/components/piece/about-piece.tsx:5`, `apps/storefront/src/app/page.tsx:15`

## 84. The code page says "Wait a moment" when the wait can be an hour

- **Priority:** Fix next. **Kind:** interface, writing.
- **Rules:** [ACC-10](../08-accounts.md)
- **Why it matters:** The shopper is in the middle of paying. They try again a minute later, are refused again, and nothing says that only time helps. The second message also names the wrong cause.
- **In the old store:** A sixth code within an hour: "That's a lot of tries. Wait a moment, then try again." An eleventh typed code within an hour: "We couldn't create your account just now. Please try again in a moment."
- **Change:** Both: "That's a lot of tries. Wait up to an hour, then try again.", the words Register already has at register-form.ts:41. In pathAfterConfirm, answer a rate limit with `wait`, not `failed`.
- **Drawings:** `RegisterCodeTriesPhone`
- **How it was seen:** Read from the code: EMAIL\_CODE.sends\_per\_hour is 5 (contracts/registration.ts:35), code\_confirm:email is 10 in 60 minutes (backend lib/rate-limit.ts:44), and pathAfterConfirm turns every refusal but verification\_required into `failed`. ADR 0091 changed "a moment" to "up to an hour" on Register because the shared words were wrong for an hour's wait; the code step still has the shared words. Not reached in a browser, since that needs a real registration.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Register, the code step, Check your email (the code step). **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/register-form.ts:56`, `apps/storefront/src/lib/register-form.ts:60`, `apps/storefront/src/lib/actions/register.ts:145`, `packages/shared/src/errors.ts:74`

## 85. When the code's email fails, the page still says to look for it in spam

- **Priority:** Fix next. **Kind:** interface, writing.
- **Rules:** [ACC-46](../08-accounts.md)
- **Why it matters:** Four lines tell the shopper that a code is coming or waiting, and one says that it isn't. No code comes unless they press the last link, whose name suggests that an older code exists.
- **In the old store:** "Check your email", "We'll send a 6-digit code to meera@example.com. It works for 10 minutes.", then "We couldn't send the email just now. Please try again in a few minutes.", then "Nothing yet? Look in spam or promotions." and "Send a new code"
- **Change:** While no code has gone (no sent\_at): heading "Confirm your email" (the browser tab says so already), line "We haven't sent a code to meera@example.com yet.", no spam line, and the button "Send the code".
- **Drawings:** `RegisterCodeUnsentPhone`
- **How it was seen:** Storybook's Code Could Not Go at 390 px shows all five at once. The page knows the difference already: line 64 picks "We'll send" when sent\_at is missing. Tried the new words in the story: they fit, with two lines fewer.
- **Pages:** Register, the code step, Check your email (the code step). **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/register/confirm/page.tsx:61`, `apps/storefront/src/app/register/confirm/page.tsx:64`, `apps/storefront/src/app/register/confirm/page.tsx:118`, `apps/storefront/src/components/auth/resend-code.tsx:33`, `apps/storefront/src/app/register/confirm/page.tsx:82`, `apps/storefront/src/app/register/confirm/page.tsx:117`

## 86. Help's "Where's my order?" never says to sign in and open Your orders

- **Priority:** Fix next. **Kind:** interface, writing.
- **Rules:** [WRT-10](../07-written-pages.md)
- **Why it matters:** Every order belongs to an account, so Your orders always has it. A shopper who lost the email, or whose 7 days are over, is sent to spam or to WhatsApp, and the store gets a message that it didn't need. The answer also promises the invoice at once, and the order's page says "We'll issue it when we pack your order."
- **In the old store:** "Open the link in your order email. It shows where your order is, with its invoice … You can open it without signing in. The link works for 7 days from our latest email …" and "Can't find the email? Check your spam folder, or write to us …"
- **Change:** "Sign in and open \[Your orders\](/account). It shows where each order is, and the courier's tracking once the parcel is on its way. The invoice is there once we've packed the order." Then: "The link in your order email opens the same page without signing in. It works for 7 days from our latest email, and every new email about the order brings a fresh one."
- **Drawings:** `HelpLaptop`, `HelpPhone`
- **How it was seen:** Read the live answer, open by default and linked from the footer and the phone menu. The order email does say it: "After that, sign in to see it in Your orders" (order-parts.tsx:132), as does the expired link's page (lib/order.ts:552). The invoice's words are at lib/order.ts:474.
- **Pages:** Help and contact, Check your email (the code step). **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/content/help.md:13`, `apps/storefront/content/help.md:15`, `apps/storefront/src/app/register/confirm/page.tsx:118`

## 87. Sign in's notices name a way out but give no link to it

- **Priority:** Fix next. **Kind:** interface, writing.
- **Rules:** [ACC-13](../08-accounts.md), [ACC-30](../08-accounts.md)
- **Why it matters:** On a phone the link that the first notice asks for is below the screen, at the foot of the form. The second says to wait, though a new password lets the shopper in at once. Register answers "There's already an account" with the two links right there, so the same kind of refusal works in two ways.
- **In the old store:** "You haven't finished creating this account. Create an account again with this email to get a new code." and "That's a lot of tries. Wait up to 15 minutes, then try again." Both are plain sentences.
- **Change:** Under the notice's sentence, draw the links Register's own refusal already has (flushLink): "Create an account" to registerHref for not\_confirmed, and "Set a new password" to /forgot-password for rate\_limited, with the words "Wait up to 15 minutes, or set a new password now."
- **Drawings:** `SignInTriesPhone`
- **How it was seen:** On the live page at 390 by 664, /login?error=rate\_limited has its notice at 252 to 336 px and Create an account at 807, below the window. At 1366 by 768, /login?error=not\_confirmed has them at 320 to 404 and 875. That a new password clears the wait is ADR 0093's own statement; I didn't try it.
- **Pages:** Sign in. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/auth/sign-in-page.tsx:95`, `apps/storefront/src/lib/password-form.ts:15`, `apps/storefront/src/lib/password-form.ts:22`, `apps/storefront/src/lib/password-form.ts:17`

## 88. The privacy page is more than nine phone screens long with no list of what is in it

- **Priority:** Fix next. **Kind:** layout.
- **Rules:** [WRT-12](../07-written-pages.md)
- **Why it matters:** Someone who wants to delete their account or know about cookies has to scroll past everything else to find the heading, and can't tell that it is there. A long view should offer a short way to its parts (prefer a short view that links deeper).
- **In the old store:** The lead and the date, then thirteen sections in one run. Every h2 already has its own address (`#cookies`, `#your-choices`), and nothing on the page links to them.
- **Change:** Under the date, on a policy with more than eight sections, draw one closed native `<details>` in the policy menu's field look, "On this page", with a 44 px link to each h2 (`#${sectionAnchor(heading)}`). The two other long policies have five and seven sections and can do without.
- **Drawings:** `PrivacyLaptop`, `PrivacyListLaptop`, `PrivacyListPhone`, `PrivacyPhone`
- **How it was seen:** Measured on the live page: 2,010 words and 13 headings; the article runs 7,833 px at 390 px wide (9.3 screens of 844 px) and 5,362 px at 1440. "Your choices", with how to delete your details, starts at 6,600 px on the phone. There are 0 links to a section in the article. Delivery and returns has 5 sections, Terms of sale 7. The After was not drawn.
- **Pages:** Privacy. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/information/policy-page.tsx:44`, `apps/storefront/src/components/editorial/markdown.tsx:41`

## 89. Get it wrong the same way twice, and a screen reader hears nothing the second time

- **Priority:** Fix next. **Kind:** accessibility.
- **Rules:** [FRM-68](../01-store-frame.md)
- **Why it matters:** The first wrong code is explained and the field gets the focus. After the second the field is emptied and the message stays as it was, so a blind shopper hears nothing and can't tell whether the press arrived. A second "Your details are saved." is silent in the same way. WCAG 4.1.3 Status Messages (AA).
- **In the old store:** autoFocus=\{answer !== null\}: the browser moves the focus only when the field is first drawn. A second wrong code or password comes back to the same address (/register/confirm?error=code), so Next.js keeps the page, the field isn't drawn again, and the focus stays on the button.
- **Change:** One small client part inside each of these forms: const \{ pending \} = useFormStatus(); when it goes from true to false, find the form's \[aria-invalid=true\] field, or the notice over it, and focus it. Where the focus is there already, blur() it first so that the field and its message are read again.
- **In the new store:** After each try the focus goes to the field that is wrong, so its message is read again.
- **How it was seen:** Live Sign in, opened at ?error=invalid\_credentials by the store's own router (no form was sent): with the focus on Sign in, the same address drawn again left the focus on the button, and no status or alert region changed. A refresh gave the same. (Opened this way the first answer didn't take the focus either; the repo's browser test shows that it does after a real press.) Next.js 16.5.1 keeps a page under a key made from its address, and React runs autoFocus only as a field is mounted. The other five forms are the same by their source. The repo's browser tests look only at a first refusal.
- **Pages:** Sign in, Create an account, Confirm your email, Forgot password, Reset password, Your details. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/auth/sign-in-form.tsx:108`, `apps/storefront/src/app/register/page.tsx:187`, `apps/storefront/src/app/register/confirm/page.tsx:95`, `apps/storefront/src/components/auth/forgot-password-page.tsx:104`, `apps/storefront/src/components/auth/reset-password-page.tsx:196`, `apps/storefront/src/components/account/account-details-page.tsx:160`, `apps/storefront/src/components/account/account-details-page.tsx:191`

## 90. "Check your email" and "We've sent a new code" can go unheard, and the keyboard loses its place

- **Priority:** Fix next. **Kind:** accessibility.
- **Rules:** [FRM-68](../01-store-frame.md)
- **Why it matters:** After Send the link or Send a new code, a blind shopper may hear nothing, or the wrong page's name, and starts again from the top. The store's own comment in focused-notice.tsx says that a status region drawn with its words in it often goes unheard. WCAG 4.1.3 (AA) and 2.4.3 (A).
- **In the old store:** \<Notice kind="success"\>: a status region that arrives on the page with its words already in it, while the button that was pressed goes away. Your details' "We couldn't save your details" is a plain Notice too, and leaves the focus on nothing.
- **Change:** \<FocusedNotice kind="success"\> in both, and \<FocusedNotice kind="danger"\> for a refusal of Your details that is about no field. The part exists: Your details uses it for "Your details are saved." and for the sent password link.
- **In the new store:** Each notice takes the focus when it arrives, so it is read out and the keyboard keeps its place.
- **How it was seen:** Live Forgot, opened at ?sent=1 by the store's router: the region was inserted with its text, and the focus was on the body. Storybook's New Code Sent, Link Sent and Not Saved: focus on the body. Storybook's Password Link Sent, which uses FocusedNotice: the focus is on the notice, so the After works.
- **Pages:** Forgot password, Confirm your email, Your details. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/auth/forgot-password-page.tsx:54`, `apps/storefront/src/app/register/confirm/page.tsx:77`, `apps/storefront/src/components/account/account-details-page.tsx:165`

## 91. When the security check wants a tick from the shopper, the page still says it is running

- **Priority:** Fix next. **Kind:** accessibility.
- **Rules:** [ACC-42](../08-accounts.md)
- **Why it matters:** A blind shopper presses Create account and hears only that a check is running. Nothing says that a box now waits above the button, so they may wait for good and never get an account. WCAG 4.1.3 Status Messages (AA).
- **In the old store:** The status row knows three states: running, complete, couldn't load. Cloudflare's box can appear over it and wait for a tick, and the row goes on saying "Running a quick security check" with its spinner. A press of Create account is held meanwhile.
- **Change:** Pass Cloudflare's "before-interactive-callback" and "after-interactive-callback" to render(), and give the row a fourth state while the box waits: "Tick the box above to carry on.", with no spinner.
- **Drawings:** `RegisterCheckPhone`
- **How it was seen:** Source: appearance is "interaction-only", and the options carry only callback, expired-callback, timeout-callback and error-callback, so nothing tells the row that the box has appeared. On the live Register, with Cloudflare's script blocked, the row was announced as it should be when the check couldn't load. The waiting box itself wasn't seen: it shows only when Cloudflare doubts a visitor.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Create an account, Forgot password, Your details, Check out. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/turnstile-widget.tsx:95`, `apps/storefront/src/components/commerce/turnstile-widget.tsx:145`

## 92. Two links on the way to paying forget that the shopper was checking out

- **Priority:** Fix next. **Kind:** interface.
- **Rules:** [ACC-4](../08-accounts.md)
- **Why it matters:** Somebody who mistypes their email, or forgets their password, in the middle of buying ends on an empty Your orders and has to find the bag and the checkout again. ADR 0130 says that the code step keeps the way back, and this link doesn't.
- **In the old store:** "Change the email" is \<Link href="/register"\>, and "Forgot your password?" is \<Link href="/forgot-password"\>. A saved password always ends on return "/account".
- **Change:** Change the email: href=\{registerPath(registration.next)\}, which the cookie already holds. Forgot: carry next in its link, keep it for the hour beside the typed email's cookie, and return it from pathAfterReset in place of "/account" (still through safeReturnPath).
- **In the new store:** Both links remember the checkout, and the shopper comes back to it.
- **How it was seen:** In Storybook the checkout's sign-in page gives Google and Create an account ?next=%2Fcheckout, and Forgot your password? plain /forgot-password. The code step's link is plain /register. Register reads the way back from its address alone (page.tsx, returnTo), so without it the hidden field says /account.
- **Pages:** Check your email (the code step), Sign in to check out, Forgot your password?, Choose a new password. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/register/confirm/page.tsx:55`, `apps/storefront/src/components/auth/sign-in-form.tsx:115`, `apps/storefront/src/app/register/page.tsx:172`, `apps/storefront/src/lib/actions/password.ts:202`

## 93. After Google sends a shopper back, Sign in tells them to "Sign in"

- **Priority:** Fix next. **Kind:** writing.
- **Rules:** [ACC-47](../08-accounts.md)
- **Why it matters:** The shopper pressed Continue with Google to sign in, and is told to sign in. The words were written for Register. Nothing says that Google was refused or why, so the likely next press is Google again. An error must say what failed and how to go on.
- **In the old store:** "There's already an account with this email. Sign in, or set a new password."
- **Change:** Give this key words of its own in password-form.ts:36: "This email's account signs in with a password, not Google. Enter the email and password below, or press Forgot your password."
- **Drawings:** `SignInGooglePhone`
- **How it was seen:** The callback route sends a Google sign-in here when the email is not at Gmail and already has a password account (ADR 0134). Opened /login?error=account\_exists on the live store: the line stands over Continue with Google, and the email field is empty. Tried the new words at 390 and 320 px: four lines, no overflow.
- **Pages:** Sign in. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/password-form.ts:36`, `packages/shared/src/errors.ts:39`

## 94. A password is refused for holding "your email" when it only holds the name before the @

- **Priority:** Fix next. **Kind:** writing.
- **Rules:** [ACC-38](../08-accounts.md)
- **Why it matters:** asha@example.com types weaving-asha-2026 and reads that it contains her email. It doesn't, so she can't see what to change. Many people put their name in a password, and their name is their email. An error must name the real cause.
- **In the old store:** Error: "Choose a password that doesn't contain your email." Hint: "8 to 128 characters. Avoid common passwords and your email."
- **Change:** Error: "Take out the part of your email before the @." Hint: "8 to 128 characters. Avoid common passwords and the first part of your email."
- **Drawings:** `NewPasswordPhone`
- **How it was seen:** auth.ts:64-65 refuses any password that holds the part before the @, once that has 4 characters. auth.test.ts:54 shows weaving-asha-2026 refused for asha@example.com. Saw the words on the live store at /register?error=password\_contains\_email.
- **Pages:** Create an account, Choose a new password. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `packages/shared/src/auth.ts:44`, `packages/shared/src/auth.ts:37`, `packages/shared/src/auth.ts:65`

## 95. Help, the policies and the Terms give different rules for the same thing

- **Priority:** Fix next. **Kind:** writing.
- **Rules:** [WRT-8](../07-written-pages.md), [WRT-9](../07-written-pages.md)
- **Why it matters:** A shopper who read Help's "Yes" meets the refusal at the checkout. Where two pages disagree, nobody can tell which one holds, and the delivery page is part of the terms.
- **In the old store:** 1. Help on cash: "Yes, at no extra cost, on bags up to ₹5,000." The policy adds that some PIN codes can't, and no page names the checkout's limit of 3 cash orders on their way. 2. Terms: "we own every piece before we list it". Delivery: "Made-to-order pieces are made after you order". 3. Delivery: "Once an order is packed it can't be cancelled". Terms: after a flood, a strike or a shutdown you can cancel "even one that's packed".
- **Change:** 1. Help: "Yes, at no extra cost, on bags up to ₹5,000, where the courier collects cash. Checkout tells you for your PIN code." On the cash page: "You can have up to 3 cash orders on their way at one time.", its number read from the business record. 2 and 3 are the owner's to settle, since they are terms: decide which sentence holds, then have the other page say the same or link to it.
- **Drawings:** `CashOnDeliveryLaptop`, `CashOnDeliveryPhone`, `DeliveryLaptop`, `DeliveryPhone`, `HelpLaptop`, `HelpPhone`, `TermsLaptop`, `TermsPhone`
- **How it was seen:** Read all five policies and Help whole on the live store. The limit is open\_cash\_orders: 3 in business.ts:145, and its sentence shows only as a refusal at the checkout.
- **Pages:** Help and contact, Cash on delivery, Delivery and returns, Terms of sale. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/content/help.md:27`, `apps/storefront/content/policies/cash-on-delivery.md:11`, `packages/shared/src/pay-limits.ts:19`, `apps/storefront/content/policies/terms.md:9`, `apps/storefront/content/policies/delivery-and-returns.md:19`, `apps/storefront/content/policies/delivery-and-returns.md:27`, `apps/storefront/content/policies/terms.md:29`

## 96. Six questions that shoppers ask have no answer on Help

- **Priority:** Fix next. **Kind:** writing.
- **Rules:** [WRT-13](../07-written-pages.md)
- **Why it matters:** These are the questions that stop someone from paying, or make them panic after it. The answers are in the Terms and Privacy, where few people look, or nowhere. Each one missing is a WhatsApp message.
- **In the old store:** Help has seven questions. None is about an account, a payment that left no order, a changed address, a parcel that is late or never came, closing an account, or who Nanritam is.
- **Change:** Answered elsewhere, so only to bring over: "Do I need an account to order?" (Terms:13), "How can I pay online?" (Terms:19), "Money left my account, but I have no order. What now?" (Terms:23), "How do I close my account?" (Privacy:92; Your details should link to /policies/privacy#your-choices, not to Help). Needing the owner's answer first: "Can I change the address after I order?", "My parcel is late, or it says delivered and I don't have it". On About, one sentence on what Nanritam is, in the owner's words.
- **Drawings:** `DetailsLaptop`, `DetailsPhone`, `DetailsWrongNumberPhone`, `HelpLaptop`, `HelpPhone`
- **How it was seen:** Read Help, About and the five policies whole, and searched the content and the order pages. No page says what to do about a wrong address on an order, or a parcel that hasn't come; Delivery:35 covers only one that arrived late. Two of these are in the earlier report too: g77 (closing the account) and u86 (delivered, but never came).
- **Pages:** Help and contact. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/content/help.md:37`, `apps/storefront/content/policies/terms.md:13`, `apps/storefront/content/policies/terms.md:19`, `apps/storefront/content/policies/terms.md:23`, `apps/storefront/content/policies/privacy.md:92`, `apps/storefront/src/components/account/account-details-page.tsx:110`, `apps/storefront/content/about.md:18`

## 97. Privacy is written in plain words, but some of its sentences can't be followed

- **Priority:** Fix next. **Kind:** writing.
- **Rules:** [WRT-11](../07-written-pages.md)
- **Why it matters:** This page is where someone checks whether to trust the store with an address. In line 103 a reader can't tell what the 90 days count from. One idea to a sentence, and the subject named again, keeps every fact.
- **In the old store:** Such as line 103: "A scrambled form of your email … It goes after a day. While a cash order of yours is on its way, it goes once that order has ended, and if a cash parcel came back to us, 90 days after that." Line 74: "how many unpaid payments, refunds for a changed bag and cash orders". Line 64: "The few notes that stay name nobody, and go within the hour." Line 94: "what your bags say of you".
- **Change:** Same facts, for the owner to check: 103: "A scrambled form of your email, for the limits under 'Stopping misuse'. We keep it for a day. If a cash order of yours is on its way, we keep it until that order ends. If a cash parcel came back to us, we keep it for 90 more days." 74: "payments you started and didn't finish, payments we sent back because the bag changed, and cash orders on their way". 64: "A few cookies stay for up to an hour. None of them says who you are." 94: "your details in your bags". 24: end the sentence after "stop before it's done", and start again with "We keep".
- **Drawings:** `PrivacyLaptop`, `PrivacyPhone`
- **How it was seen:** Counted on the live page: 2,010 words, 15 sentences of more than 25 words, the longest 42. The other four policies run from 137 to 476 words.
- **Pages:** Privacy. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/content/policies/privacy.md:103`, `apps/storefront/content/policies/privacy.md:74`, `apps/storefront/content/policies/privacy.md:64`, `apps/storefront/content/policies/privacy.md:54`, `apps/storefront/content/policies/privacy.md:24`, `apps/storefront/content/policies/privacy.md:94`

## 98. Browser autofill turns the store's fields pale blue, and hides the pink of a field that is wrong

- **Priority:** Fix next. **Kind:** ui.
- **Rules:** [FRM-71](../01-store-frame.md)
- **Why it matters:** A shopper whose browser fills in their details meets blue boxes on a cream page at sign-in and checkout, in the store's two most trusted places. A wrong field loses its pink fill as well. DESIGN.md's Browser Surfaces Rule: nothing the browser draws keeps its default.
- **In the old store:** No rule for `:autofill` anywhere in the storefront. Every field asks for autofill (`autoComplete="email"`, `"current-password"`, `"address-level1"` and so on), and the browser then paints its own fill over `bg-cotton` and `aria-invalid:bg-rani-soft`.
- **Change:** In theme.css's base layer: `:is(input, select):autofill { box-shadow: inset 0 0 0 4rem var(--color-cotton); -webkit-text-fill-color: var(--color-kajal) }`, the same with `var(--color-rani-soft)` for `[aria-invalid="true"]`, and on `:focus-visible` the halo first: `box-shadow: 0 0 0 3.5px var(--color-haldi-soft), inset 0 0 0 4rem var(--color-cotton)`.
- **In the new store:** A field filled by the browser keeps the store's own ground, and a wrong one stays pink.
- **How it was seen:** `:autofill` forced on the live sign-in page's two fields in Chromium: the fill goes from #FFFBF4 to Chrome's pale blue and the words to rgb(0, 0, 0) (upper picture). Chrome's own rule is `!important`, so a fill class can't win. Tested the After on the same page: cotton again, with the focus line and halo intact (lower picture).
- **Pages:** Sign in, Register, Forgot and Reset password, Checkout, An address's form, Your details. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/theme.css:457`, `apps/storefront/src/components/ui/input-styles.ts:10`, `apps/storefront/src/components/auth/password-field.tsx:58`, `apps/storefront/src/components/commerce/address-fields.tsx:238`

## 233. A field stays pink and goes on saying it is wrong while the shopper is putting it right

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [FRM-70](../01-store-frame.md)
- **Why it matters:** The shopper has done what was asked and the page still says no, so they can't tell an old answer from a new one: a second wrong password changes nothing they can see. The store does this two ways: the checkout's and the address form's sentences go with the first change.
- **In the old store:** The refusal is drawn with the page and nothing takes it away: `aria-invalid` and `FieldError` stay until the next press has been answered. So "That code is wrong or has expired." stands under a new code, and a good new password sits on rani-soft over "That password is too common."
- **Change:** Do what the address form already does (`markEdited`, components/account/address-form.tsx:120): the first change to a field takes its own sentence and its pink away. One small client field for these five pages: `const [edited, setEdited] = useState(false)`, `<TextField error={edited ? undefined : error} onChange={() => setEdited(true)} />`, keyed by the answer so that a new refusal shows again; PasswordField, already an island, takes the same line. The field's own 120 ms colour change does the rest.
- **In the new store:** The pink and the message go with the first change to the field.
- **Drawings:** `RegisterFixedPhone`, `Fields`
- **How it was seen:** Storybook at 390 px, all six refused stories (wrong password, admin's email, common password, missing name, Forgot's email, Reset's password) and the wrong code: after a good value and a blur the field is still aria-invalid=true on rgb(251, 227, 234) with its sentence. Things To Fix in the address form: aria-invalid gone, ground back to cotton, sentence gone. Taking both away on the first input was tried on the code step (right half of the picture for the code finding).
- **Pages:** Sign in, Create an account, Confirm your email, Forgot your password, Choose a new password. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/auth/sign-in-form.tsx:96`, `apps/storefront/src/components/auth/password-field.tsx:68`, `apps/storefront/src/app/register/page.tsx:146`, `apps/storefront/src/app/register/page.tsx:166`, `apps/storefront/src/app/register/page.tsx:198`, `apps/storefront/src/app/register/confirm/page.tsx:111`, `apps/storefront/src/components/auth/forgot-password-page.tsx:112`, `apps/storefront/src/components/auth/reset-password-page.tsx:207`

## 234. Pressing the password's eye takes the cursor out of the field, and Enter then hides the password instead of signing in

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [ACC-17](../08-accounts.md)
- **Why it matters:** People press the eye in the middle of typing, to check a letter. The next letter goes nowhere, Enter turns the password back into dots, and on an Android phone the keyboard is likely to close and open again. A control inside a field should serve the field and not take its place.
- **In the old store:** `<button type="button" aria-label="Show password" onClick={() => setShown((value) => !value)}>`: a press moves the focus from the field to the button.
- **Change:** Add `onMouseDown={(event) => event.preventDefault()}` to the button. A press by finger or mouse then leaves the focus and the caret in the field, and Tab, Space and Enter work on the button as they do now.
- **In the new store:** The eye never takes the cursor out of the password.
- **Drawings:** `Fields`
- **How it was seen:** Storybook, Sign in's form at 390 px. Caret put at letter 9 of "kantha-9-lives", eye pressed: focus on BUTTON "Show password", and typing X changed nothing, by mouse and by touch. Eye, then Enter: type went text to password and 0 submits. With preventDefault on mousedown tried in the page: focus stayed on the field, X landed at 9 ("kantha-9-Xlives"), and Enter gave 1 submit. Chromium only: no iPhone or Android phone was at hand.
- **Pages:** Sign in, Create an account, Choose a new password. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/auth/password-field.tsx:72`

## 235. Send the link and Create account jump 66 px down as the security check arrives, out from under the finger

- **Priority:** Fix next. **Kind:** interaction.
- **Rules:** [ACC-6](../08-accounts.md)
- **Why it matters:** A shopper who comes to Forgot after a refused sign-in finds the email already filled in, so the first thing they touch is the button. It slides away as they press, and a second press lands on the grey row. ADR 0135 turned down another way of loading this check at checkout because it "moved Place order under the shopper's pointer"; these two forms do that.
- **In the old store:** `<FormSecurityCheck />` stands between the last field and the button, and its row is drawn at the first touch or at the first press: the 52 px button moves 66 px. Cloudflare's own box, when it wants a tick, comes in above the row and moves it about 65 px more.
- **Change:** Put `<FormSecurityCheck />` after the button: on Forgot under `SubmitButton`, on Register after the div with "We'll email you a 6-digit code". The button never moves; the row, and the box when it is needed, open in the empty space below. A press made too early is still held and sent once the check is done. When a tick is needed the words should then say "Tick the box below" (gap 91).
- **In the new store:** The security check opens under the button, so the button never moves.
- **How it was seen:** Storybook with a stand-in for Cloudflare. Forgot at 390 px: button at y 334, 400 once the field is touched, 465 with a 300 by 65 px box. Forgot with its email filled in: tapped at y 388, button went 362 to 428, and the finger's place then held "Running a quick security check". Register: 634 to 700 at 390 px, 726 to 792 at 320, 600 to 666 at 1,440. The live Forgot page with the typed email's cookie opens filled in and with no row. Check under the button, tried in the page: button stayed at 362. Cloudflare's real box was not called up.
- **Pages:** Forgot your password, Create an account. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/commerce/turnstile-widget.tsx:246`, `apps/storefront/src/components/auth/forgot-password-page.tsx:114`, `apps/storefront/src/app/register/page.tsx:202`

## 167. The store's email address breaks in the middle of a word on Help and in the policies

- **Priority:** Polish. **Kind:** layout, typography.
- **Rules:** [FRM-22](../01-store-frame.md)
- **Why it matters:** An address cut inside "gmail.com" is easy to copy wrongly by eye, and looks careless on the page that asks for trust. A row of cards should hold its longest value or let it break at a natural place (plan for growth).
- **In the old store:** `{value}` and `{officer.email}` with `wrap-anywhere` alone, and three cards with 24 px side padding from 768 px. The card shows "…@gmail.co" and an "m" on the next line.
- **Change:** Write both with the store's own `breakBeforeAt(...)`, and in markdown.tsx a link whose words hold an "@" too. Give the cards `md:max-lg:px-5` so the address keeps one line on a tablet.
- **Drawings:** `HelpPhone`
- **How it was seen:** Live Help. At 768 px each card has 174 px for the address and it takes two lines, the last holding one letter; from 800 px it fits. With 20 px side padding the card has 182 px and the address takes one line. At 390 px the grievance officer's address reads "…@g / mail.com"; with a break allowed before the @ it reads "… / @gmail.com". In Delivery and returns at 390 px and 200% text it reads "…@gmail.c / om".
- **Pages:** Help and contact, Delivery and returns, A piece's page, Order confirmation, Check out (time ran out), Your details, Check your email, Forgot password, Choose a new password. **Widths:** 320, 390, 768 px.
- **Old files:** `apps/storefront/src/components/information/help-page.tsx:71`, `apps/storefront/src/components/information/help-page.tsx:260`, `apps/storefront/src/components/information/help-page.tsx:64`, `apps/storefront/src/components/editorial/markdown.tsx:49`, `apps/storefront/src/components/piece/piece-record.tsx:83`, `apps/storefront/src/components/piece/piece-record.tsx:88`, `apps/storefront/src/components/editorial/markdown.tsx:51`, `apps/storefront/src/components/commerce/hold-ended-dialog.tsx:64`, `apps/storefront/src/components/order/order-detail.tsx:250`, `apps/storefront/src/components/order/order-detail.tsx:255`, `apps/storefront/src/components/account/account-details-page.tsx:131`, `apps/storefront/src/components/account/account-details-page.tsx:207`, `apps/storefront/src/components/account/account-details-page.tsx:342`, `apps/storefront/src/components/account/account-details-page.tsx:356`, `apps/storefront/src/app/register/confirm/page.tsx:66`, `apps/storefront/src/components/auth/forgot-password-page.tsx:61`, `apps/storefront/src/components/auth/reset-password-page.tsx:169`

## 168. Links inside sentences are bold on some pages and light on others

- **Priority:** Polish. **Kind:** interface, typography.
- **Rules:** [FRM-41](../01-store-frame.md)
- **Why it matters:** "Create an account" and "Sign in" are the only other way on from these forms, and they are the faintest links on the page, beside a bold "Forgot your password?". DESIGN.md says that links in running text are neem at 700.
- **In the old store:** New here? \<Link href=\{registerHref\}\>Create an account\</Link\>, at weight 400.
- **Change:** Add className="font-bold" to these five, as the policies' and the crafts' links have it (components/editorial/markdown.tsx, line 50).
- **Drawings:** `ForgotSentPhone`, `HelpPhone`, `LinkExpiredPhone`, `RegisterBackPhone`, `RegisterCheckPhone`, `RegisterFailedPhone`, `RegisterLaptop`, `RegisterPhone`, `RegisterRefusedPhone`, `RegisterWaitingPhone`, `SignInCheckoutLaptop`, `SignInCheckoutPhone`, `SignInGooglePhone`, `SignInLaptop`, `SignInPhone`, `SignInTriesPhone`
- **How it was seen:** Measured on the live store at 1440 px: the links on /login, /register and /reset-password and the grievance officer's email on /help are 400; every link in /policies/terms, /crafts/kantha and Help's answers is 700. The base rule for a in theme.css sets no weight.
- **Pages:** Sign in, Create an account, Forgot your password?, Reset password, Help and contact, Forgot password, Your details, Your orders, Check out. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/auth/sign-in-page.tsx:138`, `apps/storefront/src/app/register/page.tsx:216`, `apps/storefront/src/components/auth/forgot-password-page.tsx:72`, `apps/storefront/src/components/auth/reset-password-page.tsx:151`, `apps/storefront/src/components/information/help-page.tsx:257`, `apps/storefront/src/components/account/account-details-page.tsx:110`, `apps/storefront/src/components/account/account-orders-page.tsx:48`, `apps/storefront/src/components/account/account-orders-page.tsx:49`, `apps/storefront/src/app/checkout/page.tsx:113`, `apps/storefront/src/components/information/help-page.tsx:258`

## 169. On a computer the policies' menu scrolls away and leaves an empty column beside the words

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-63](../01-store-frame.md)
- **Why it matters:** After one screen of reading, the way to another policy and to Help is gone, and 280 px of the page hold nothing. The bag's summary, a piece's buy column and a craft's opening already stay in view, so the policies are the odd ones out.
- **In the old store:** `<nav aria-labelledby="policies-side" className="hidden w-70 shrink-0 lg:block">`
- **Change:** Add the classes the bag's summary uses, at the menu's own height: `lg:top-[calc(var(--header-row-height)+--spacing(6))] lg:[@media(min-height:36rem)]:sticky`.
- **In the new store:** The policies' menu stays beside the words while they scroll.
- **Drawings:** `PolicyScrolled`
- **How it was seen:** At 1440 by 900 the menu and its help card end at 721 px, while Privacy's article runs to 5,640 px and Delivery and returns' page to about 2,200 px. With `position: sticky` tried in the page, the menu stood at 93 to 536 px with Privacy scrolled 2,400 px at 1440 by 900, and at the same place in a 1366 by 622 window, so it fits a laptop.
- **Pages:** Delivery and returns, Cash on delivery, Terms of sale, Privacy, Grievance redressal. **Widths:** 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/information/policy-menu.tsx:42`

## 170. On a phone the three contact cards fill more than a whole screen before the first question

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [WRT-14](../07-written-pages.md)
- **Why it matters:** "Where's my order?" is what most people open Help for, and it is the second screen down. The disc repeats the icon in the button under it, so its row can go without losing anything (order by importance).
- **In the old store:** Each card stacks its 48 px disc, the name, the value, the line and the button, 267 to 287 px tall, one card to a row.
- **Change:** Below 768 px set the disc beside the words: `max-md:grid max-md:grid-cols-[auto_minmax(0,1fr)] max-md:gap-4` on the card, and `max-md:col-start-2 max-md:justify-self-start` on its button. DESIGN.md's Channel cards entry gets the same sentence.
- **Drawings:** `HelpPhone`
- **How it was seen:** Live Help at 390 by 844: "Ways to reach us" takes 925 px and "Common questions" starts at 1,406 px, 1.7 screens down. With the After in the page each card is 215 px and the questions start at 1,210 px. DESIGN.md asks for one column here, which this keeps. The footer's "Where's my order?" does lead straight to the question. Not tried with the text at 200%, where the disc's column would need to give way.
- **Pages:** Help and contact. **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/components/information/help-page.tsx:64`, `apps/storefront/src/components/information/help-page.tsx:74`

## 171. Short pages end in a screen of nothing, with no sign that the footer is below

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-62](../01-store-frame.md)
- **Why it matters:** Someone whose password link has expired is a little stuck already. The page looks finished after one button, and the help links in the footer have no visible sign of being there (hint at hidden content).
- **In the old store:** `<main id="content" tabIndex={-1} className="min-h-svh">`: the page's middle is a whole screen tall, and the header comes on top of that, so the footer always starts past the edge.
- **Change:** `min-h-[calc(100svh-11rem)] md:min-h-[calc(100svh-15rem)] lg:min-h-[calc(100svh-14.5rem)]`: the loader's own heights less 4rem, so the footer's edge shows. The loader is taller than that, so it still keeps the footer off while a page loads.
- **Drawings:** `ForgotPhone`, `ForgotSentPhone`, `LinkExpiredPhone`, `NewPasswordPhone`, `RegisterCodeLaptop`, `RegisterCodePhone`, `RegisterCodeTriesPhone`, `RegisterCodeUnsentPhone`, `RegisterLaptop`, `RegisterPhone`, `SignInCheckoutLaptop`, `SignInCheckoutPhone`, `SignInLaptop`, `SignInPhone`
- **How it was seen:** At 1440 by 900 Reset's last line ends at 448 px and the footer starts at 1,070: 622 px of empty ground, 452 of them on the first screen. Forgot leaves 516 px. At 390 by 664 Reset ends at 377 and the footer starts at 777. With the After in the page the footer starts at 838 of 900 and at 601 of 664, and Sign in's at 839 of 900. It is one rule for every page, so look at the bag, the search start and the account with it too: they were not tried.
- **Pages:** Forgot your password, Reset password, Sign in. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/layout.tsx:37`

## 172. With large text on a phone, Help's questions are squeezed to a word or two a line

- **Priority:** Polish. **Kind:** layout.
- **Rules:** [FRM-72](../01-store-frame.md)
- **Why it matters:** A shopper who enlarges the text reads "When / will my / order / reach / me?" down five lines, and each answer in a column half the screen wide. It is the one panel on the page that misses the store's own rule for a phone's side padding (plan for growth).
- **In the old store:** `px-6` on each question's card, which doubles to 48 px a side at 200% text. The contact cards and the grievance panel on the same page carry `phoneInset6`, which stops that.
- **Change:** Add `${phoneInset6}` to the question's classes, as on the other two.
- **In the new store:** The questions keep narrow margins, so their words get the width.
- **Drawings:** `HelpLargeText`
- **How it was seen:** Live Help at 390 px and 200% text: a question has 212 px inside a 390 px screen and stands 207 to 312 px tall. With the After in the page it has 256 px and stands 154 to 260 px tall; "When will my order reach me?" goes from five lines to three. Nothing is cut off either way.
- **Pages:** Help and contact. **Widths:** 390 px.
- **Old files:** `apps/storefront/src/components/information/help-page.tsx:103`

## 173. Sign in's place for spoken messages is switched off until the message arrives

- **Priority:** Polish. **Kind:** accessibility.
- **Rules:** [FRM-69](../01-store-frame.md)
- **Why it matters:** On a page left open across a release, "This page is out of date. Refresh it to carry on." may not be read out. The lost-connection message is safe, since it takes the focus. WCAG 4.1.3 Status Messages (AA).
- **In the old store:** \<div role="status" aria-atomic="true" className="empty:hidden"\>: empty, it is display: none, so a screen reader doesn't know that it is there.
- **Change:** className="empty:absolute": the empty region stays on the page and takes no room in the form's column. The address's form keeps its region drawn already.
- **In the new store:** The place for messages is always there, so the first one is read out.
- **How it was seen:** Live Sign in and Storybook's Empty: the region's computed display was none. After tested in the story: with position: absolute it was display: block, and the Email field stayed at 76 px from the top.
- **Pages:** Sign in. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/auth/sign-in-form.tsx:73`

## 174. A password that is shown is treated as ordinary writing

- **Priority:** Polish. **Kind:** accessibility.
- **Rules:** [ACC-17](../08-accounts.md)
- **Why it matters:** A shopper who shows the password so as to type it correctly may have a phone change its first letter to a capital, and a browser's online spell-check may send the password away. The email field already turns spell-checking off, and a shown password needs it more.
- **In the old store:** type=\{shown ? "text" : "password"\} with nothing that turns off capitals, correction or spell-checking.
- **Change:** Add autoCapitalize="none", autoCorrect="off" and spellCheck=\{false\} to the field.
- **In the new store:** A password that is shown isn't corrected, capitalised or spell-checked.
- **How it was seen:** Live Register, Space pressed on the eye: the field's type became text, and autocapitalize, autocorrect and spellcheck were all absent. The button itself is sound: 44 px, a visible ring, one steady name, and aria-pressed changed to true.
- **Pages:** Sign in, Create an account, Reset password. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/auth/password-field.tsx:60`

## 175. A link to one question on Help opens the page with that answer shut

- **Priority:** Polish. **Kind:** interface.
- **Rules:** [WRT-14](../07-written-pages.md)
- **Why it matters:** These links are handy to send on WhatsApp, and whoever opens one still has to find and press the question they were sent.
- **In the old store:** /help#how-do-i-return-a-piece scrolls to the question and leaves it closed, with "Where's my order?" still open above it.
- **Change:** In LandOnPart, open the part before landing on it: const part = document.getElementById(location.hash.slice(1)); if (part instanceof HTMLDetailsElement) \{ part.open = true; part.scrollIntoView() \}
- **In the new store:** The question named in the link opens by itself.
- **How it was seen:** On the live store at 390 px the question landed at 97 px from the top with open = false, and the only open one was wheres-my-order. Run in the page, the After opened it, closed the other and kept it at 97 px.
- **Pages:** Help and contact. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/layout/land-on-part.tsx:13`, `apps/storefront/src/components/information/help-page.tsx:101`

## 176. On a phone, a question on Help or in Privacy is a long scroll away

- **Priority:** Polish. **Kind:** interface.
- **Rules:** [WRT-12](../07-written-pages.md), [WRT-14](../07-written-pages.md)
- **Why it matters:** Most people come to Help with a question the page already answers, and first pass three invitations to message the stall. In Privacy, how to close an account or get your data is far down with nothing to say it's there.
- **In the old store:** Help draws three tall contact cards before the first question. Privacy is 13 sections with no list of them.
- **Change:** Help: move the Common questions section above Ways to reach us. Privacy: under "Last updated", a native \<details\> "On this page" with a link to each section; the sections already have their own addresses.
- **Drawings:** `HelpLaptop`, `HelpPhone`, `PrivacyLaptop`, `PrivacyListLaptop`, `PrivacyListPhone`, `PrivacyPhone`
- **How it was seen:** At 390 by 844 on the live store Common questions starts at 1,406 px, 1.7 screens down. With the two sections swapped in the page it starts at 442 px and the contact cards at 1,414. Privacy is 8,834 px tall at 390 px, and "Your choices" starts at 6,600 px.
- **Pages:** Help and contact, Privacy. **Widths:** 320, 390 px.
- **Old files:** `apps/storefront/src/components/information/help-page.tsx:187`, `apps/storefront/src/components/information/policy-page.tsx:43`

## 177. A new password is saved without a word

- **Priority:** Polish. **Kind:** interface.
- **Rules:** [ACC-27](../08-accounts.md)
- **Why it matters:** The shopper has just changed something that matters and lands on an unrelated page, often an empty list. They can't tell whether it worked, and some will ask for another link.
- **In the old store:** Save password goes straight to Your orders, which says nothing of it: return "/account".
- **Change:** Return to the page with a key, as Forgot's ?sent=1 does, and draw the success notice above the orders: "Your new password is saved, and you're signed in." The used link's page already has nearly those words.
- **In the new store:** It says "Your new password is saved, and you're signed in."
- **Drawings:** `PasswordSavedPhone`
- **How it was seen:** Read in the code: pathAfterReset returns "/account" with nothing in the address, and Your orders reads only its page number from there. I didn't save a password, so the landing itself isn't seen.This one was read in the code. Nobody has seen it on a page.
- **Pages:** Choose a new password. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/lib/actions/password.ts:202`

## 178. Create an account asks for a name and email without pointing to Privacy

- **Priority:** Polish. **Kind:** interface.
- **Rules:** [ACC-1](../08-accounts.md)
- **Why it matters:** A shopper who doesn't know the shop hands over their details and has to look for the policy in the footer's smallest line.
- **In the old store:** Under Create account: "We'll email you a 6-digit code to confirm the address." Neither Privacy nor the Terms are named by the form.
- **Change:** Add a sentence to that line: "\[Privacy\](/policies/privacy) says what we keep and why."
- **Drawings:** `RegisterBackPhone`, `RegisterCheckPhone`, `RegisterFailedPhone`, `RegisterLaptop`, `RegisterPhone`, `RegisterRefusedPhone`, `RegisterWaitingPhone`
- **How it was seen:** I read the form in Storybook and on the live page at 390 and 1440 px: no "privacy" or "terms" in it. The footer's last line has the link.
- **Pages:** Create an account. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/register/page.tsx:207`

## 179. Forgot keeps asking "Forgot your password?" after the link is sent

- **Priority:** Polish. **Kind:** writing.
- **Rules:** [ACC-46](../08-accounts.md)
- **Why it matters:** The biggest words on the page ask a question that the shopper has just answered, so the page looks as if nothing happened. On the form, "a new one" comes right after "account" and "link", and never says password.
- **In the old store:** Heading "Forgot your password?" over a small bold "Check your email", while the browser tab says "Check your email". On the form: "we'll send you a link to choose a new one."
- **Change:** Once sent, make the heading "Check your email", as Register's code step does, and drop the bold line in the notice. On the form: "we'll send you a link to set a new password."
- **Drawings:** `ForgotPhone`, `ForgotSentPhone`
- **How it was seen:** Live store, /forgot-password?sent=1 at 390 px: the tab's title is "Check your email", the h1 "Forgot your password?". The page's own comment says that the title tells what to do next "as the page now does".
- **Pages:** Forgot your password. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/auth/forgot-password-page.tsx:44`, `apps/storefront/src/components/auth/forgot-password-page.tsx:57`, `apps/storefront/src/components/auth/forgot-password-page.tsx:48`

## 180. "Send a new link" and "send it again" don't send anything

- **Priority:** Polish. **Kind:** writing.
- **Rules:** [ACC-46](../08-accounts.md)
- **Why it matters:** The button says that the link is sent. It opens a form that asks for the email and has its own Send the link. Someone in a hurry goes to their inbox and waits. A label must name what its press does.
- **In the old store:** Main button "Send a new link", and the link "send it again"
- **Change:** "Ask for a new link" and "ask for it again", which match the line above the button: "Ask for a new one and use it soon."
- **Drawings:** `ForgotSentPhone`, `LinkExpiredPhone`
- **How it was seen:** Pressed Send a new link on the live /reset-password: it opened /forgot-password, headed "Forgot your password?", with the email field empty and nothing sent. ADR 0215 settled these words with the owner, so this is a finding against the record.
- **Pages:** This link has expired, This link has already been used, This link has been replaced, Forgot your password. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/auth/reset-password-page.tsx:82`, `apps/storefront/src/components/auth/forgot-password-page.tsx:72`

## 181. Four things have two names each

- **Priority:** Polish. **Kind:** writing.
- **Rules:** [WRT-15](../07-written-pages.md)
- **Why it matters:** The returns list decides whether a piece can come back, and its words should be the ones the shopper read on the piece. For the rest, a link that has the name of its page tells people that they arrived.
- **In the old store:** "Ready-to-send pieces" in the returns list, "Ready to ship." on the piece. "About us" in the footer, "About the stall" on the page. "Set a new password" on Register, Sign in and in the email, "Choose a new password" on Forgot and Reset. "Grievance redressal policy" on Help, "Grievance redressal" everywhere else.
- **Change:** "Ready-to-ship pieces". "About the stall" in the footer. "Set a new password" everywhere. "Grievance redressal" on Help.
- **Drawings:** `AboutLaptop`, `AboutPhone`, `AccountHintLaptop`, `AccountHintPhone`, `AccountMenuLaptop`, `AddRefusedPhone`, `BatchPhone`, `CashOnDeliveryLaptop`, `CashOnDeliveryPhone`, `CraftNothingPhone`, `CraftsLaptop`, `CraftsManyLaptop`, `CraftsManyPhone`, `CraftsPhone`, `CraftsTablet`, `DeliveryLaptop`, `DeliveryPhone`, `DetailsLaptop`, `DetailsPhone`, `DetailsWrongNumberPhone`, `ErrorLaptop`, `ErrorPhone`, `ErrorTryingPhone`, `FiltersCountingPhone`, `FiltersOpeningPhone`, `FiltersPhone`, `FiltersSideways`, `FindingPhone`, `ForgotPhone`, `ForgotSentPhone`, `FullScreenPhotoLaptop`, `FullScreenPhotoPhone`, `GrievanceLaptop`, `GrievancePhone`, `HairPinLaptop`, `HelpLaptop`, `HelpLargeText`, `HelpPhone`, `HomeLargeText`, `HomeNoBatchLaptop`, `HomePhone`, `HomeSmallLaptop`, `JewelleryLaptop`, `JewelleryPhone`, `KanthaLaptop`, `KanthaPhone`, `KanthaStoryLaptop`, `KanthaStoryPhone`, `Main`, `MenuPhone`, `MenuSignedInPhone`, `NewPasswordPhone`, `NoMatchLaptop`, `NoMatchPhone`, `NotFoundLaptop`, `NotFoundPhone`, `OfflinePhone`, `PausedPhone`, `PhotoSideways`, `PieceLargeText`, `PieceScrolled`, `PieceSideways`, `PieceTablet`, `PoliciesListPhone`, `PolicyScrolled`, `PrivacyLaptop`, `PrivacyListLaptop`, `PrivacyListPhone`, `PrivacyPhone`, `RegisterBackPhone`, `RegisterCheckPhone`, `RegisterFailedPhone`, `RegisterFixedPhone`, `RegisterLaptop`, `RegisterPhone`, `RegisterRefusedPhone`, `RegisterWaitingPhone`, `SareeLaptop`, `SareePhone`, `SareesPriceLaptop`, `SareesPricePhone`, `SearchFindingLaptop`, `SearchLargeText`, `SearchNoMatchLaptop`, `SearchNoMatchPhone`, `SearchPartPhone`, `SearchResultsLaptop`, `SearchResultsPhone`, `SearchStartLaptop`, `SearchStartPhone`, `SearchWordLargeText`, `ShareCopiedLaptop`, `ShareMenuLaptop`, `SharePhone`, `ShopFilteringLaptop`, `ShopLaptop`, `ShopLastPageLaptop`, `ShopPageFailedPhone`, `ShopPageTwoLaptop`, `ShopPhone`, `ShopScrolled`, `ShopTurningLaptop`, `ShopTurningPhone`, `SignInCheckoutLaptop`, `SignInCheckoutPhone`, `SignInGooglePhone`, `SignInLaptop`, `SignInPhone`, `SignInTriesPhone`, `SortLaptop`, `SortLargeText`, `SortPhone`, `SpectacleCaseLaptop`, `SpectacleCasePhone`, `TermsLaptop`, `TermsPhone`, `ThreadAndBeadLaptop`, `ThreadAndBeadPhone`, `TypesPhone`, `WishlistSavedPhone`
- **How it was seen:** Compared the live pages' words with the code and the password email (password-reset.tsx: "Set a new password").
- **Pages:** Delivery and returns, A piece's page, About, Forgot your password, Choose a new password, Help and contact. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/components/information/policy-blocks.tsx:55`, `apps/storefront/src/lib/product.ts:209`, `apps/storefront/src/components/layout/navigation.ts:76`, `apps/storefront/content/about.md:2`, `apps/storefront/src/components/auth/reset-password-page.tsx:70`, `apps/storefront/src/components/auth/forgot-password-page.tsx:65`, `apps/storefront/src/app/register/page.tsx:173`, `apps/storefront/src/components/information/help-page.tsx:247`

## 182. Lists and choice cards leave one short word alone on the last line

- **Priority:** Polish. **Kind:** typography.
- **Rules:** [FRM-59](../01-store-frame.md)
- **Why it matters:** "A secure payment window opens over this / page." looks unfinished on the page where a shopper decides to pay. DESIGN.md asks for this wrapping, and it reaches only one kind of block.
- **In the old store:** `p { text-wrap: pretty; }` covers paragraphs alone. List items, facts and the small lines in cards wrap without it.
- **Change:** In theme.css: `p, li, dd, dt, summary { text-wrap: pretty; }`. Add `text-pretty` to the two small lines in the payment cards and the timeline's detail, as the saved address card already has.
- **Drawings:** `HelpLaptop`, `HelpPhone`, `PrivacyLaptop`, `PrivacyPhone`
- **How it was seen:** At 390 px Privacy has four list items that end on one word ("password.", "dispute.", "you.", "email."). With the rule added in the page there are none. At the checkout "page." stands alone at 390 px and "comes." at 320 px. With `text-pretty` the first ends "this page."
- **Pages:** Privacy, Check out, Order confirmation, Help and contact. **Widths:** 320, 390, 1440 px.
- **Old files:** `apps/storefront/src/app/theme.css:374`, `apps/storefront/src/components/editorial/markdown.tsx:48`, `apps/storefront/src/components/commerce/checkout-sections.tsx:174`, `apps/storefront/src/components/commerce/checkout-sections.tsx:222`, `apps/storefront/src/components/order/order-timeline.tsx:114`

## 183. The open Policies list has the same corner outside as inside, so its corners look pinched

- **Priority:** Polish. **Kind:** ui.
- **Rules:** [FRM-48](../01-store-frame.md)
- **Why it matters:** The gap between the highlighted row and the frame swells at each corner. A corner outside another should be the inner one plus the gap (8 + 4 + 1.5 is 13.5, so the 12 px step), which the Sort list already keeps: the store draws one kind of list two ways.
- **In the old store:** `mt-2 flex flex-col rounded-sm border border-sutli bg-cotton p-1` round rows that are `rounded-sm` too: 8 px outside and 8 px inside.
- **Change:** `mt-2 flex flex-col gap-0.5 rounded-thumb border border-jute bg-cotton p-1`, the Sort list's own frame (menuListStyles without its width).
- **Drawings:** `PoliciesListPhone`
- **How it was seen:** Measured on the live delivery policy at 390 px: list radius 8 px, padding 4 px, row radius 8 px, edge sutli; Sort's list is 12 px in a jute edge round the same rows. Tested 12 px on the live page: the gap stays even round the corner (lower picture).
- **Pages:** Delivery and returns, Cash on delivery, Terms of sale, Privacy, Grievance redressal. **Widths:** 320, 390, 768 px.
- **Old files:** `apps/storefront/src/components/information/policy-menu.tsx:76`, `apps/storefront/src/components/ui/menu-styles.ts:7`

## 249. The policies' list on a phone is still open when the shopper comes back to a page, and pushes its title down

- **Priority:** Polish. **Kind:** interaction.
- **Rules:** [WRT-12](../07-written-pages.md)
- **Why it matters:** Back, or choosing the first policy again, shows a list the shopper had finished with, with the words they came for 238 px lower. The phone menu, the bag and Shop by type all close on such a press for this very reason.
- **In the old store:** A bare `<details>`: a press on a policy opens that page and leaves the list open on the one left behind, which Next.js keeps (ADR 0048). Pressing the policy already shown does nothing.
- **Change:** Close it as every other list of links in the store closes (lib/close-on-link.ts). A small island for the fold: `<details onClick={(event) => { if (event.target instanceof Element && event.target.closest("a")) event.currentTarget.open = false }}>`. Without a script it works as now.
- **In the new store:** The list closes when one of its links is pressed.
- **How it was seen:** Live store at 390 px. Delivery and returns: title at y 309 shut and 547 open. Open the list, press Terms, press Back: open, title at 547. The same after choosing Delivery and returns from Terms' own list. Pressing the current policy: still open. With the list closed on a link's press, tried in the page: title at 309 in both cases.
- **Pages:** Delivery and returns, Cash on delivery, Terms of sale, Privacy, Grievance redressal. **Widths:** 320, 390, 768 px.
- **Old files:** `apps/storefront/src/components/information/policy-menu.tsx:59`, `apps/storefront/src/components/information/policy-menu.tsx:28`

## 250. Most mistakes on these forms are answered by the browser's own bubble, not by the store

- **Priority:** Polish. **Kind:** interaction.
- **Rules:** [FRM-71](../01-store-frame.md)
- **Why it matters:** The first mistake gets a grey bubble in the browser's words and language, the next a pink field in the store's. The checkout and the address form turn the bubbles off (`noValidate`) and always use the store's sentence, and DESIGN.md says that nothing the browser draws keeps its default.
- **In the old store:** `required`, `type="email"`, `minLength` and `pattern` with no `noValidate`: "Please fill out this field.", "Please include an '@' in the email address. 'meera' is missing an '@'.", "Please lengthen this text to 8 characters or more (you are currently using 3 characters)." One at a time, in a bubble that goes away by itself.
- **Change:** In the same island as the first finding, answer the field's `invalid` event: `event.preventDefault()`, show `FieldError` with the store's own sentence ("Enter your first and last name.", "Enter your email, like name@example.com.", "Use at least 8 characters.", "Enter the 6 digits from the email.") and focus the first wrong field. The checks stay the browser's, so nothing goes to the server and a page without a script works as now.
- **In the new store:** The store's own message stands under the field: "Enter your email, like name@example.com."
- **Drawings:** `RegisterFixedPhone`
- **How it was seen:** Storybook, Register at 390 px: the sentences above are each field's validationMessage. A 3-letter password, left for another field: aria-invalid null and a cotton ground, where DESIGN.md has a field "checked on blur once the shopper has changed the field". ADR 0088 counts on the browser's checks and says nothing of how they look. The bubble itself can't be pictured in a headless browser.
- **Pages:** Sign in, Create an account, Confirm your email, Forgot your password, Choose a new password. **Widths:** 320, 390, 768, 1024, 1440 px.
- **Old files:** `apps/storefront/src/app/register/page.tsx:120`, `apps/storefront/src/app/register/page.tsx:158`, `apps/storefront/src/app/register/page.tsx:185`, `apps/storefront/src/app/register/confirm/page.tsx:99`, `apps/storefront/src/components/auth/sign-in-form.tsx:87`, `apps/storefront/src/components/auth/password-field.tsx:64`, `apps/storefront/src/components/auth/forgot-password-page.tsx:101`
