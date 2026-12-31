# 5. The product page

## What comes over unchanged

The gallery and its full-screen viewer with zoom, the name, the craft and district line, the price with "incl. GST", the stock line, the options, the quantity, Add to bag, the phone's buy bar, the facts, the craft passage, similar products, and the page of a sold product. Structured data for search engines.

The delivery check on this page comes with step 9.

## The first screen

- **PRD-1** On a 360 × 740 px phone, the product's name is on the first screen. The empty band above the trail is cut, and the buy bar names the product beside its price, on a phone and a tablet alike. Fixes: U3. Interface gap 15.
- **PRD-2** On a laptop, the buying column stays in view while the page scrolls, from a window 650 px tall. The space above it is tighter, so Add to bag is on the first screen of a window 622 px tall. Fixes: U14.
- **PRD-3** On a phone held sideways, the photograph is at least as large as upright, or stands beside the name and the price. The limit of 60% of the screen's height applies to tall screens only. Fixes: G63.
- **PRD-4** The buy bar shows while the page's own Add to bag is off the screen, on a phone, a tablet and a laptop alike, and hides while it is on it, so one yellow button shows at a time. Fixes: U25. Interface gaps 15, 59.

## Words that must be true

- **PRD-5** The cash line looks at the product's own price and nature. Over ₹5,000 it says "Cash on delivery is for orders up to ₹5,000, so this piece is paid online." Made to order, it says "This piece is made to order, so it's paid online." Otherwise it says "Cash on delivery at most PIN codes." Fixes: G5, G56. Interface gap 12.
- **PRD-6** Once a PIN code is checked, the cash line agrees with the answer. Fixes: G56.
- **PRD-7** The dispatch line gives the date: "Leaves by Wednesday 30 December." Where a date can't be known it says "We send it within 2 working days." The page and the checkout never disagree. Fixes: G27.
- **PRD-8** The colour note reads "Your screen may show the colour a little differently." Fixes: G80.
- **PRD-9** The batch line reads "Yours will look almost the same, with small differences." It shows only while two or more can be bought, so a sold product doesn't have it. The first photograph's caption is "The main photo." Fixes: G86. Interface gap 62.
- **PRD-10** While a price is missing or 0, search engines are told no price and no stock. Such a product is hidden anyway (CAT-8), so this is a second guard. Fixes: G97.
- **PRD-11** A saree's facts give its length in metres, such as "5.5 m", and say whether a blouse piece is included.

## Pressing Add to bag

- **PRD-12** When someone else buys the last one while the page is open, the bar stays and says "Someone just bought the last one.", with a link to similar products. A screen reader hears it. Fixes: G16.
- **PRD-13** On a phone, any refusal shows in the bar, above the button. Fixes: G29.
- **PRD-14** Adding the last one in stock doesn't move the page. The focus moves without scrolling. Fixes: G26.
- **PRD-15** After a press that failed, the chosen number stays. It returns to 1 only after a press that worked. Fixes: G116.
- **PRD-16** With 3 chosen, the bar says "Add 3 to bag, ₹2,400". Fixes: U60.
- **PRD-17** The press carries the price the page showed. When the price has changed, the drawer says "The price is now ₹3,499. It was ₹3,300." The bag page does the same. Fixes: U55.

## Photographs and text

- **PRD-18** A click on the dark area beside a full-screen photograph closes it. The gallery then shows the photograph last seen. Fixes: U36.
- **PRD-19** The chosen thumbnail is marked with a border that Windows' high-contrast mode keeps, and only that one looks chosen. Fixes: G86.
- **PRD-20** A description keeps its line breaks, and a long unbroken string wraps inside the page. Fixes: G82.

## Similar products and sharing

- **PRD-21** Similar products take the same item type first, then the same craft, then the category. Within each, the newest come first. Fixes: U5.
- **PRD-22** "Ask about this piece" opens WhatsApp with the product's name and address filled in. "Share" is a button with its icon and its word, on the first screen of a phone and a laptop, for a sold and a made-to-order product too. On a phone it opens the phone's own share sheet. Elsewhere, and where a browser has no such sheet, it opens a small menu with WhatsApp, Email and Copy link, which then says "Link copied". What it sends is the title, the price and the product's plain address, with nothing in it that tracks or names the shopper.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **PRD-23** A photograph that fails to load shows its alt text in its place. Old issue 143.
- **PRD-24** When the stock line needs a second row, it starts under the words, not under the dot. Old issue 272.
- **PRD-25** With ten of a product in the bag, its page says "A bag takes 10 of a piece at most." and shows View bag before a press. Old issue 179.
- **PRD-26** A product's first photograph is downloaded once, at one width. Old issue 259.

## From the interface review

These come from the review of the old store's interface on 31 December 2026, and from the design drawn from it. Interface gap 105 names one of its 255 gaps.

- **PRD-27** Every product's photographs stand in one frame, whatever their number. Where thumbnails show, their column or row always stands, with a single photograph as its one, chosen thumbnail. The large photograph has the same size and place on every product's page. Interface gap 255.
- **PRD-28** The full-screen photograph has Zoom out and Zoom in at every width, and the keyboard reaches them. On a phone held sideways its controls stand beside it, and it takes the screen's whole height. A zoom is read out: "zoomed 2 times". Interface gaps 16, 68, 155.
- **PRD-29** A press on a photograph opens it whole, a double press too. A pinch that ends under 1.15 times settles back to whole, so a swipe still goes to the next one. Interface gaps 228, 229.
- **PRD-30** The full-screen photograph grows from its place on the page, starting with the page's own copy, and goes back to the place of the one last seen. A zoom grows over a fifth of a second. A thumbnail or an arrow key shows its photograph at once, and only a swipe slides. Interface gap 227.
- **PRD-31** A sold product says so on a phone's first screen: the bar at the foot has its stock line, such as "Sold out", and "See more Kantha". Interface gap 63.
- **PRD-32** After a press on an option, Add to bag waits until that option's price, photograph and stock line are there, so the bag gets what the page shows. No option changes its size as it is chosen. Interface gaps 65, 246.
- **PRD-33** Under Add to bag stand the delivery charge, the cash line and the return line, in that order. The charge reads "Delivery ₹99, free from ₹1,500.", or "Free delivery." for a product of ₹1,500 or more. Interface gap 70.
- **PRD-34** A made-to-order product's page says "You can't return this piece for a change of mind (made to order). If it arrives damaged or wrong, write to us within 7 days and we'll take it back." Interface gap 72.
- **PRD-35** The craft line gives the product's own district: "Kantha from Birbhum, West Bengal." The craft's own place stands on its page alone. Interface gap 114.
- **PRD-36** The preview that a chat or an email draws of a product's address shows its first photograph, its title and its price. The address of a hidden product draws none.
- **PRD-37** A product without its own size, or with a size of 0, says "Ask us for the measurements" in its Size row. The words are a link that opens WhatsApp with the product's name and address filled in, as in PRD-22. The page never says "0 cm", and search engines are told no size.
