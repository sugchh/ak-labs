# 5. The product page

## What comes over unchanged

The gallery and its full-screen viewer with zoom, the name, the craft and district line, the price with "incl. GST", the stock line, the options, the quantity, Add to bag, the phone's buy bar, the facts, the craft passage, similar products, and the page of a sold product. Structured data for search engines.

The delivery check on this page comes with step 9.

## The first screen

- **PRD-1** On a 360 × 740 px phone, the product's name is on the first screen. The empty band above the trail is cut, and the name shows above the buy bar or in it. Fixes: U3.
- **PRD-2** On a laptop, the buying column stays in view while the page scrolls, from a window 650 px tall. The space above it is tighter, so Add to bag is on the first screen of a window 622 px tall. Fixes: U14.
- **PRD-3** On a phone held sideways, the photograph is at least as large as upright, or stands beside the name and the price. The limit of 60% of the screen's height applies to tall screens only. Fixes: G63.
- **PRD-4** The buy bar hides while the page's own Add to bag is on the screen, so one yellow button shows at a time. Fixes: U25.

## Words that must be true

- **PRD-5** The cash line looks at the product's own price and nature. Over ₹5,000 it says "Pay online: cash on delivery is for orders up to ₹5,000." Made to order, it says "This piece is made to order, so it's paid online." Otherwise it says "Cash on delivery at most PIN codes." Fixes: G5, G56.
- **PRD-6** Once a PIN code is checked, the cash line agrees with the answer. Fixes: G56.
- **PRD-7** The dispatch line gives the date: "Leaves by Wednesday 30 December." Where a date can't be known it says "We send it within 2 working days." The page and the checkout never disagree. Fixes: G27.
- **PRD-8** The colour note reads "Your screen may show the colour a little differently." Fixes: G80.
- **PRD-9** The batch line reads "Yours will look almost the same, with small differences." A sold product doesn't show it. Fixes: G86.
- **PRD-10** While a price is missing or 0, search engines are told no price and no stock. Such a product is hidden anyway (CAT-8), so this is a second guard. Fixes: G97.
- **PRD-11** A saree's facts give its length in metres, such as "5.5 m", and say whether a blouse piece is included.

## Pressing Add to bag

- **PRD-12** When someone else buys the last one while the page is open, the bar stays and says "Someone just bought the last one.", with a link to similar products. A screen reader hears it. Fixes: G16.
- **PRD-13** On a phone, any refusal shows in the bar, above the button. Fixes: G29.
- **PRD-14** Adding the last one in stock doesn't move the page. The focus moves without scrolling. Fixes: G26.
- **PRD-15** After a press that failed, the chosen number stays. It returns to 1 only after a press that worked. Fixes: G116.
- **PRD-16** With 3 chosen, the bar says "Add 3 to bag, ₹2,400". Fixes: U60.
- **PRD-17** The press carries the price the page showed. When the price has changed, the drawer says "The price is now ₹1,450. It was ₹800." The bag page does the same. Fixes: U55.

## Photographs and text

- **PRD-18** A click on the dark area beside a full-screen photograph closes it. The gallery then shows the photograph last seen. Fixes: U36.
- **PRD-19** The chosen thumbnail is marked with a border that Windows' high-contrast mode keeps, and only that one looks chosen. Fixes: G86.
- **PRD-20** A description keeps its line breaks, and a long unbroken string wraps inside the page. Fixes: G82.

## Similar products and sharing

- **PRD-21** Similar products take the same item type first, then the same craft, then the category. Within each, the newest come first. Fixes: U5.
- **PRD-22** "Ask about this piece" opens WhatsApp with the product's name and address filled in, and "Share" uses the phone's own share sheet, or copies the link where there is none.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **PRD-23** A photograph that fails to load shows its alt text in its place. Old issue 143.
- **PRD-24** When the stock line needs a second row, it starts under the words, not under the dot. Old issue 272.
- **PRD-25** With ten of a product in the bag, its page says so and shows View bag before a press. Old issue 179.
- **PRD-26** A product's first photograph is downloaded once, at one width. Old issue 259.
