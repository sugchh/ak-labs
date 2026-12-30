# 10. Bag, checkout and cash on delivery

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
- **BAG-4** Plus means one more than the bag holds now, not one more than the page shows. After every press the page shows what the bag holds. Fixes: G68, G104.
- **BAG-5** An order empties only the bag that was ordered. A product added in another tab stays. Fixes: G132.

## The bag's words

- **BAG-6** When the bag already holds all there are, Add to bag says "Your bag already has all 3", with View bag. Fixes: G28.
- **BAG-7** When Checkout can't be pressed, the reason stands beside it. Fixes: G30.
- **BAG-8** When cash isn't offered, the drawer and the bag say why: "Cash on delivery is for orders up to ₹5,000", or "This piece is made to order, so it's paid online." Fixes: U15, G5.
- **BAG-9** A product that can't be bought is left out of the subtotal and of the free-delivery sum, in the bag and in the drawer. Fixes: G117.
- **BAG-10** When a product in the bag is made to order, the bag says "Everything leaves together, by 29 January. Order the diary on its own to get it sooner." Fixes: G59.
- **BAG-11** A bag line has one stock line. Returns are said once, by the total. Remove stands on the quantity's row. Fixes: U24.
- **BAG-12** After a change, the message shows at the line only, and never covers the quantity. When the bag holds them all, it says "Your bag has all 3". Fixes: U35.
- **BAG-13** A shopper whose account has another bag from another device reads "You have another bag with 3 pieces, from another device", with a link that opens it. The two are never joined. Fixes: U56.
- **BAG-14** The empty bag of someone signed out says "If your account has a bag, it comes back when you sign in", with a link. Fixes: U57.

## Opening the checkout

- **CHK-1** The checkout checks the stock and prices as it opens. A bag that has changed goes to the bag page, which explains it. Fixes: G105.
- **CHK-2** From 1,024 px the summary stands beside the form and stays in view, with each product's photograph, name and number, and the total. On a phone the total is pinned with the button. Fixes: U2.
- **CHK-3** What is typed is kept in the tab until the order is placed. It survives a reload and a new sign-in. Fixes: G36.
- **CHK-4** A saved address can be edited from the checkout, and the way back leads to the checkout. The address's own mobile number is offered. Fixes: U37.
- **CHK-5** The last name is optional. Fixes: U78.

## The address

- **CHK-6** The city, the state and the PIN code of an order always belong together. Changing the PIN code clears the state it filled in, and a press waits for the new answer. The server refuses a state that isn't the PIN code's. Check it by typing 110001, then 700029, and pressing Enter at once. Fixes: G130.
- **CHK-7** When the shopper's own city or state doesn't match the PIN code, the checkout asks: "700029 is in Kolkata, West Bengal. Is that right?" Fixes: G32.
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
- **CHK-27** The bag's message is a region named "Notifications", and it fades after Undo too. Update my bag doesn't make a screen reader read the notice twice. Old issues 200, 202.
- **CHK-28** A line whose product another shopper is paying for offers "Check again", and can stay in the bag. A press refused for that reason names the product. Old issue 293.
- **CHK-29** After a reload, the checkout shows the hold bar at once with the time that is left. The bar's arrival moves nothing on the page. Old issue 293.
- **CHK-30** The page is headed "Checkout", like its button. The bag, the checkout and the order name their sums alike. Old issue 191.
- **CHK-31** A screen reader's list of landmarks names the checkout's main part and its summary, not each step. No field is announced as invalid before a press. Old issues 39, 216.
