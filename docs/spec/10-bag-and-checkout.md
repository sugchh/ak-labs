# 10. Bag, wishlist, checkout and cash on delivery

## What comes over unchanged

- The bag drawer, the bag page and the checkout, with the summary, the saved addresses and the two ways to pay.
- Pressing Pay or Place order holds the products for 10 minutes. The row that records the press is the hold. Prices and GST are worked out again before it starts.
- Limits: 10 of one product in a bag, one of a made-to-order product, 10 products in an online order, 3 unpaid holds an hour, 6 a day, and 3 open cash orders for one shopper.
- Cash on delivery is for orders up to ₹5,000, for products that allow it, where the courier takes cash, with an Indian mobile number.
- Prices include GST. It is CGST and SGST inside West Bengal and IGST elsewhere. Delivery takes the highest rate in the bag. Clothing changes rate at ₹2,500 before tax.
- An order gets the next number from AK-1001.

The hold, the limits, GST and cash on delivery reuse the old store's logic, as [step 11](11-razorpay.md) says.

## One press counts once

- **BAG-1** Each press of Add to bag, Undo, plus and minus carries an ID of its own. The store acts on an ID once, so a repeat after a lost answer changes nothing. Fixes: G102.
- **BAG-2** Two first presses in two tabs end in one bag that holds both products. Fixes: G17.
- **BAG-3** Before making a new bag for a signed-in shopper, the store uses the one their account has just been given. A bag left by a lost answer never comes back later with products that were already ordered. Fixes: G103.
- **BAG-4** Plus means one more than the bag holds now, not one more than the page shows. After every press the page shows what the bag holds. Quick presses all count, and a double tap never zooms the page. Fixes: G68, G104. Interface gap 247.
- **BAG-5** An order empties only the bag that was ordered. A product added in another tab stays. Fixes: G132.

## The bag's words

- **BAG-6** When the bag already holds all there are, Add to bag says "Your bag already has all 3", with View bag. For two it says "both", and for one "Your bag already has the last one". Fixes: G28.
- **BAG-7** When Checkout can't be pressed, the reason stands beside it. Fixes: G30.
- **BAG-8** When cash isn't offered, the drawer and the bag say why: "Cash on delivery is for orders up to ₹5,000", or "This piece is made to order, so it's paid online." Fixes: U15, G5.
- **BAG-9** A product that can't be bought is left out of the subtotal and of the free-delivery sum, in the bag and in the drawer. Fixes: G117.
- **BAG-10** When a product in the bag is made to order, the bag says "Everything leaves together, by 28 January. Order the diary on its own to get it sooner." Fixes: G59.
- **BAG-11** A bag line has one stock line. Returns are said once, by the total, and only when something in the bag can be returned. Remove stands on the quantity's row. Fixes: U24. Interface gap 44.
- **BAG-12** After a change, the message shows at the line only, and never covers the quantity. When the bag holds them all, it says "Your bag has all 3", with BAG-6's words for two and for one. Fixes: U35.
- **BAG-13** At sign-in, the bag of this browser and the bag of the account become one, by the store owner's choice of 1 January 2027. The old store kept them apart. A product that is in both has the two numbers added, up to what is in stock and what a bag takes (BAG-6), so a one-of-a-kind product stays one. The bag then says "3 pieces from your account are in your bag too." A shopper on the way to the checkout reads it there, over the total and with the link "Go to your bag", so no earlier product is paid for unseen. Fixes: U56.
- **BAG-14** The empty bag of someone signed out says "If your account has a bag, it comes back when you sign in", with a link. Fixes: U57.
- **BAG-18** What a shopper put in the bag before signing in is still in the bag after it, by the store owner's request of 1 January 2027. This holds for a code, a password, Google, a new account and a sign-in on the way to the checkout, and however soon it comes after Add to bag. The browser lets go of its bag only once the account has it, so an answer that is slow, lost or repeated neither drops a product nor adds it twice, and a page closed too soon finishes at the next one. A test tries each.

## Opening the checkout

- **CHK-1** The checkout checks the stock and prices as it opens. A bag that has changed goes to the bag page, which explains it. Fixes: G105.
- **CHK-2** From 1,024 px the summary stands beside the form and stays in view, with each product's photograph, name, option, number and price, and the total. On a phone it folds into one bar at the top, and the total is pinned at the foot with the button. Fixes: U2. Interface gap 6.
- **CHK-3** What is typed is kept in the tab until the order is placed. It survives a reload and a new sign-in. Fixes: G36.
- **CHK-4** A saved address can be edited from the checkout, and the way back leads to the checkout. The address's own mobile number is offered. Fixes: U37.
- **CHK-5** The last name is optional, and its label says so. Fixes: U78. Interface gap 51.

## The address

- **CHK-6** The city, the state and the PIN code of an order always belong together. Changing the PIN code clears the state it filled in, and a press waits for the new answer. The server refuses a state that the PIN code's first two digits rule out, and takes the shopper's own where the courier names only a neighbour of it (DEL-7). Check it by typing 110001, then 700029, and pressing Enter at once. Fixes: G130.
- **CHK-7** When the shopper's own city or state doesn't match the PIN code, the checkout asks: "700029 is in Kolkata, West Bengal. Is that right?", with a button, "Change to Kolkata", which fills in the city and the state. A shopper whose own city is right goes on without answering, and nothing is held up. Fixes: G32.
- **CHK-8** A saved address that can't be served says so on its card: "We can't deliver to 794001 yet. Choose another address." The button is off. Fixes: G33.
- **CHK-9** An address joins the account only once its order exists. A refused press saves nothing. Fixes: G34.
- **CHK-10** A mobile number is accepted with spaces, `0`, `+91` or `0091` before it, and in Hindi or Bengali digits. A wrong one is told "An Indian mobile number starts with 6, 7, 8 or 9." Fixes: G73.
- **CHK-11** The State menu is as tall as the other fields in Safari, with the store's own arrow, which keeps clear of the edge. Fixes: G62, U43.

## Paying

- **CHK-12** Cash on delivery says "We'll call or WhatsApp you first to confirm. Then pay ₹849 when the parcel comes", with the number the call comes from. Fixes: G6.
- **CHK-13** While a PIN code is checked, the chosen way to pay stays chosen and the button is off. It never changes from cash to online by itself. Fixes: U77.
- **CHK-14** Moving between the ways to pay with the arrow keys keeps the focus. Fixes: G114.
- **CHK-15** The security check for cash orders loads as soon as the PIN code is answered. Fixes: U30.
- **CHK-16** A form sent before the page's scripts loaded is told "This page didn't load fully. Reload it and try again." Fixes: G123.

## After the press

- **CHK-17** A lost connection at Place order never leaves a blank page. The page says "Your order may be placed. Look in Your orders or your email before you try again", and it looks for the order by itself once the line is back. Fixes: G1.
- **CHK-18** When the store restarts as a shopper presses, the message is on the screen and has the focus. After an online payment, no answer opens the page that confirms the payment. Fixes: G94.
- **CHK-19** Any refusal is on the screen when it appears, and has the focus.
- **CHK-20** A press never makes two orders, whatever is lost or repeated.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **CHK-21** A product that shoppers can't see can't be added, paid for or ordered, even from an old bag. Old issues 257, 265.
- **CHK-22** The limits in a bag hold when presses arrive together, and one product never has two lines. A quantity that isn't a whole number from 1 to 10 is refused. Old issues 175, 185, 200.
- **CHK-23** New bags, bag changes and saved addresses have limits for one internet address, wide enough for a crowd: 60 new bags an hour, and about 10 changes a second. Past one, the page says to wait and keeps what was typed. Old issues 27, 30, 52, 109, 175, 191, 198.
- **CHK-24** A daily job deletes a bag that belongs to no account 30 days after its last change. It takes the typed address out of a shopper's own bag after the same time. Old issues 30, 52, 175.
- **CHK-25** A stock refusal reads "We don't have 3 of this piece. Your bag still holds 2." It stays under its line until that line is pressed again. When minus jumps to what is left, its name says so. Old issues 194, 198.
- **CHK-26** Nothing in the bag makes the page jump: removing a product, a new "each" price, the changed-bag notice, or a message that ends. A visit with all four stays under 0.1 layout shift. Old issues 198, 200, 202.
- **CHK-27** The bag's message is a region named "Notifications", and it fades after Undo too. It waits while the pointer or the keyboard is in it. Update my bag doesn't make a screen reader read the notice twice. Old issues 200, 202. Interface gap 244.
- **CHK-28** A line whose product another shopper is paying for offers "Check again", and can stay in the bag. A press refused for that reason names the product. Old issue 293.
- **CHK-29** After a reload, the checkout shows the hold bar at once with the time that is left. The bar's arrival moves nothing on the page. Old issue 293.
- **CHK-30** The page is headed "Checkout", like its button. The bag, the checkout and the order name their sums alike. Old issue 191.
- **CHK-31** A screen reader's list of landmarks names the checkout's main part and its summary, not each step. No field is announced as invalid before a press. Old issues 39, 216.

## From the interface review

These come from the review of the old store's interface on 31 December 2026, and from the design drawn from it. Interface gap 105 names one of its 255 gaps.

- **BAG-15** The bar with the total and Checkout stays at the foot of the bag until the summary stands beside the lines, at 1,024 px. Check at 768 px, and on a phone held sideways. Interface gap 55.
- **BAG-16** In the bag drawer the lines scroll, and Checkout stays in sight at its foot, with View bag after it. Check at 844 × 390 px. Interface gaps 56, 145.
- **BAG-17** The drawer slides in at the first Add to bag as at every later one, and the button says "Adding" until then. After a press on Checkout it stays open until the checkout is there. Interface gaps 223, 226.
- **CHK-32** A refusal at the checkout says whether money moved, names the product that is the reason, and links to the place it sends the shopper: the bag, the addresses or WhatsApp. One reads "We couldn't start the payment, so nothing was charged. Try again in a moment." Interface gaps 9, 52, 53.
- **CHK-33** A checkout that can't take the order, because ordering is paused or the bag has too many products, says so under its heading as it opens, as well as beside the button. Interface gap 42.
- **CHK-34** The time left to pay is said in words that stay true until the next ones: "Less than 2 minutes left to pay", then "Less than 20 seconds left to pay". They stand as the second line of the hold bar, in place of "Nobody else can buy them while you pay.", and a screen reader hears each once. Interface gap 142.
- **CHK-35** Nothing moves under the finger at the checkout. UPI, Cards, Netbanking and Wallets always stand under Pay online, the row of the security check keeps its height as it ends, and words keep their place beside Pay while the store looks for a payment. Interface gaps 224, 225, 243.

## The wishlist

The store owner asked for a wishlist on 31 December 2026, and the old store has none. It stands in this step because it needs products' cards and pages, accounts and the bag, and this is the first step that comes after them all.

### Saving

- **WSH-1** Every product's card has a heart at the right end of its price's row, never on the photograph. It takes a press on 44 × 44 px of its own, apart from the card's link. A product's page has an outline button beside Add to bag, "Save", which becomes "Saved".
- **WSH-2** The heart is a kajal outline at rest, and filled in rani once saved. Its name for a screen reader says which product it is and whether it is saved, so the colour is never the only sign. `DESIGN.md` adds the heart to what rani is for.
- **WSH-3** One press saves, and never asks for a sign-in. The heart changes at once, before the store has answered. Quick presses end as the last one asked, and a repeated or a late one changes nothing more, as in BAG-1.
- **WSH-4** When a save fails, or gets no answer in 10 seconds, the heart goes back to what the store holds, and a message says "We couldn't save that. Try again."
- **WSH-5** A message at the foot says "Saved to your wishlist", with "See wishlist", or "Removed from your wishlist", with "Undo", which puts the product back in its old place. It behaves as the bag's message does (CHK-27).

### The page

- **WSH-6** `/wishlist` is headed "Wishlist", with the count, and under it "Saving doesn't hold a piece: someone else can still buy it." The products stand on the cards every list has, the last saved first, with today's prices and stock. Search engines are told not to list the page.
- **WSH-7** A sold product stays until the shopper takes it out, unlike in any other list (LST-29). Its photograph fades, "Sold out" stands beside its price, and "See similar" stands where "Move to bag" was. From two of them on, "Remove sold pieces" takes them all out. A product that the store has hidden isn't shown or counted, and is back when the store shows it again.
- **WSH-8** An empty wishlist shows a stitched heart, "Nothing saved yet", "Press the heart on a piece to keep it here.", one button, "See all pieces", and a row of the newest products.
- **WSH-9** Signed out, the list is kept on the device alone, for 90 days after its last change, and the store's database holds nothing of it. The page says "Your wishlist is kept on this phone. Sign in to see it everywhere.", with "this laptop" where it is one. Check Safari, which clears what a page's script stores after 7 days without a visit.
- **WSH-10** A wishlist holds at most 100 products. One more is refused: "Your wishlist is full. Take a piece out to save another."

### With the bag and the account

- **WSH-11** "Move to bag" on a card of the page puts one of the product in the bag, by the rules of Add to bag, and takes it out of the wishlist, with Undo for both. When the bag refuses it, it stays, and the reason stands on its card. A made-to-order product moves like any other. Only a product with options has "Choose an option" instead, which opens its page.
- **WSH-12** In the bag, "Move to wishlist" stands beside Remove. It takes the line out of the bag and saves the product. Undo brings the line back with its number.
- **WSH-13** Signing in adds the device's list to the account's, each product once, however often it is tried, and then empties the device's. When both hold more than 100, the account's own stay, then the last saved on the device, and the page says that some had no room. Signing out leaves nothing of the list on the device.
- **WSH-14** Nobody reads or changes another shopper's wishlist, through a page, `/api` or GraphQL. A page that shoppers share, such as a list, never holds one shopper's hearts in what is kept for all. A test tries each as a stranger and as another shopper.
- **WSH-15** Changes to an account's wishlist have a limit for one account and one for one internet address, wide enough for a crowd, as CHK-23 gives the bag's: about 10 changes a second. Past one, the heart goes back and the message says to wait.
- **WSH-16** Closing an account erases its wishlist, and the last email names it among what was erased (ACC-29). Deleting a product takes it out of every wishlist.
- **WSH-17** Privacy says what a wishlist keeps, where and how long: on the device for 90 days, or in the account until the shopper takes a piece out or closes the account.
- **WSH-18** Saving, moving and signing in are each tried with the answer held back, with it lost after the store has acted, sent twice, and from two tabs at once.
