# 20. Reviews from buyers

Buyers say what they thought of a product, and the store owner approves each review in the admin panel. They asked for this on 1 January 2027, as part of the first version. This step comes before step 16. [Its drawings](design.md#step-20-reviews-from-buyers) are on the canvas, on the page "Reviews from buyers".

## Who can write one

- **RVW-1** Only the account that bought a product reviews it, once its parcel is delivered. Each product of an order takes one review. A product whose return was asked for can still be reviewed. One that was cancelled, or never arrived, can't.
- **RVW-2** The server checks RVW-1 itself at every press: whose order it is, that it holds the product, and that it was delivered. A press that is repeated makes one review, and nobody reads, changes or sends a review in another's name.
- **RVW-3** A shopper starts from the order's page or from the email that says the parcel is delivered. The link in the email asks for a sign-in. "Write your review" on a product's page leads to Your orders.
- **RVW-4** Each product of a delivered order has one line on the order's page: "Write a review", "Review sent. We're reading it.", "Not up yet. Change your review" or "See your review in the store". "Return a piece" stays the page's only button.

## Writing it

- **RVW-5** A review is one of five answers: Loved it, Liked it, It's OK, Not so good, Didn't like it. They count as 5 to 1. There are no stars. Only the answer is needed.
- **RVW-6** Words can be added, up to 1,000 letters, and up to 4 photographs of 10 MB each, which the browser makes smaller first. CAT-36 and CAT-57 hold for them, so no photograph keeps the place where it was taken. Until a review is approved, its photographs open for nobody but its writer and the admin panel.
- **RVW-7** The name shown is "A buyer in Pune" unless the shopper chooses "Ananya, Pune". It is never more than a first name and a city.
- **RVW-8** A phone number, an email address or a link in the words stops Send, and the form says which. It also says what is wrong with a photograph, and waits for one that is still on its way. Two faults or more are listed above the form, each with a link to its place.
- **RVW-9** The form says: "We read each review before it shows, low ones go up too, and nobody changes your words." The store keeps this promise (RVW-11, RVW-12).

## Approving it

- **RVW-10** Every review waits in the admin panel, under Reviews, and nobody else sees it until it is approved. There are three lists: Waiting, with the one that waited longest first, In the store, and Kept back. The admin panel's first page says how many wait.
- **RVW-11** There are two decisions: "Show it in the store" and "Keep it back" with one of five reasons. The words can't be changed by anyone. One photograph can be left out while the rest goes up. A review in the store can be taken down later, for the same reasons. The admin panel shows who decided, and when.
- **RVW-12** A low answer is never a reason to keep a review back. The five are: a phone number or an address in it, words that aren't about the product, abuse, somebody else's private facts, and a photograph that isn't of the product.
- **RVW-13** The panel marks a phone number, an email address or a link, also in Hindi and Bengali digits. It only marks: the store owner decides.
- **RVW-14** The store owner can answer a review, in up to 600 letters, when approving it or later. The answer stands under the review as "ArtisanKatha answered".
- **RVW-15** Undo takes back the last decision. The shopper's email goes only once Undo is gone, at the next decision or after 10 minutes.
- **RVW-16** Two emails join the list of ORD-35: the review is up, with a link to it, and something has to come out first, with the reason. A review that was kept back opens at the part to change, and can be sent again. A first answer from the store sends an email too, and a changed one sends none.

## On a product's page

- **RVW-17** "What buyers said" stands between About this piece and Similar pieces, and a line beside the price leads to it. A product that sold out keeps its reviews.
- **RVW-18** The highest answer that has words comes first, and beside it the lowest that has words, so a doubt is as easy to find as praise. If all are the same, the next newest stands beside it. Then come the others, those with words first, and the newest before the older by the day of delivery.
- **RVW-19** The sum stands from the first review on: the five answers with their numbers and stitches. The average waits for the third review, by the store owner's word of 1 January 2027, since one or two buyers don't speak for all. Until then "1 buyer" or "2 buyers" stands in its place, and the line beside the price says "1 review" or "2 reviews" alone. From 3 on both give it, such as "4.4 out of 5". A whole number has no ".0".
- **RVW-20** Each green stitch is one buyer while the longest line has ten or fewer. Past that the longest has ten stitches and the others their share, and never fewer than one. A phone leaves out the answers that nobody gave.
- **RVW-21** A laptop shows the first two and four more, and turns pages of six, with < and > and page numbers, by the store owner's word of 1 January 2027. "1 to 6 of 24" stands beside them. The last page may hold up to eight, so one or two are never alone. A page number answers as the shop's do (FRM-64), and the section keeps its place and shows from its start (LST-37). From 7 reviews on, a line of the sum shows only its own reviews, and "Back to all 40" goes back. A phone turns the same pages once there are more than 12 reviews, by the store owner's word of the same day, with "1 to 6 of 40" and "Page 1 of 7" between the arrows in place of the page numbers. With 12 or fewer it shows the first two, and one press on "Read the other 3" shows all the rest, with "Show fewer" to fold them again. One left over is simply shown. So every review can be reached.
- **RVW-22** From 5 reviews on, a laptop shows the buyers' photographs together, six at most, the sixth with the number that is left. Otherwise, and always on a phone, they stay with their words. A press opens one in the full-screen view (PRD-28 to PRD-30).
- **RVW-23** Most products are one of a kind, so reviews of other products of the craft stand under a product's own, three at most, each of another product and with words. The same item type comes first, then the newest. Each names its product, and none counts in the average. Where the product has no review of its own they take the place, and the page says "Nobody has reviewed this one yet." Where there are none either, the whole section is left out.
- **RVW-24** No list, card or row shows an answer or an average.

## True, private and safe

- **RVW-25** No review is ever invented, bought or moved from another product. The buyers in the drawings are made up, and stand in the tests alone.
- **RVW-26** Search engines are told the reviews that the page shows of that product itself, and the average once the page shows it, from 3 reviews on (SEO-7). They are never told of the reviews of other products.
- **RVW-27** A buyer's words are always drawn as plain text. Sending has a limit for one account and one for one internet address. A review that waits or was kept back is on no page and at no address for strangers (CAT-44).
- **RVW-28** Privacy says what a review keeps and who sees it (WRT-11). A shopper can ask for a review to be taken down. Closing an account takes the name, the city and the photographs off its reviews and leaves the answer and the words, and the last email says so (ACC-29).
- **RVW-29** Hiding a product hides its reviews with it, and deleting one deletes them.
