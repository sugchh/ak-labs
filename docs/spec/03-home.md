# 3. The home page

## What comes over unchanged

Shop by type under the header, the opening section with the newest arrival batch and four of its photographs, "Just in at the stall", and "How the stall works". Each photograph shows once on the page.

## Requirements

- **HOM-1** The home is a page in the admin panel, and each section is a block. The store owner can reorder, remove and reword them.
- **HOM-2** The opening section and "Just in" fill themselves from the newest products. Either can hold products picked by hand instead.
- **HOM-3** With no arrival batch, the opening section shows the store's own headline, "Stitched, wound and strung", photographs of the newest products and "Shop all pieces". Under the headline it says where each craft comes from: "Kantha from Birbhum, and thread and bead jewellery from Bankura." It names only crafts that have something for sale. Interface gap 124.
- **HOM-4** On a laptop window 600 px tall, the opening section's button is on the first screen. The empty space above the section is cut, and the button stands beside or straight under the headline. Check at 1,366 × 600 px. Fixes: U12.
- **HOM-5** "Just in" takes the newest product of each item type first, then fills the row with the next newest. Fixes: U13.
- **HOM-6** The three statements of "How the stall works" stand side by side from 768 px. `DESIGN.md` says so. Fixes: U51.
- **HOM-7** The chalk line reads "Ekdum fresh!", and the photograph statement reads as the words table in step 7 gives it.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **HOM-8** When the newest arrival batch has sold out, the opening section shows the newest one that still has something to buy. Old issue 261.
- **HOM-9** A section whose products can't be read is left out and reported. The rest of the home still shows. Old issues 120, 173.
- **HOM-10** The home's structured data gives the seller's legal name and address from Business details. Old issue 233.

## From the interface review

These come from the review of the old store's interface on 31 December 2026, and from the design drawn from it. Interface gap 105 names one of its 255 gaps.

- **HOM-11** The opening section says in one line how many products came, from where, and what the craft is: "7 pieces from Birbhum, West Bengal. Kantha is embroidery in simple running stitches." It has one button, "See all Kantha pieces" or "See all thread and bead jewellery", from the craft's own words for its pieces (CAT-2), and each of its four photographs opens its product. Interface gaps 121, 125.
- **HOM-12** The link of "Just in" reads "See all pieces" and stands on the heading's line. Each card gives the craft and the district, "Kantha, Birbhum". Interface gaps 122, 126, 201.
- **HOM-13** 21 days after a batch arrived, its badge goes, and with it the chalk line and the word "new" on the home. Interface gap 127.

## The opening section

The store owner edits the opening section without code, by their request of 31 December 2026. Heroes for festivals come later, by their choice of the same day. The rules drafted for them, HOM-15 to HOM-27, wait in [a file of their own](../later/festival-heroes.md) and aren't built now.

- **HOM-14** The home's form has a field for the opening section's chalk line, its heading, its sentence, the words of its button and where the button leads. Each starts as Automatic and follows the arrival batch, as HOM-3, HOM-11 and HOM-13 say. For products picked by hand, the automatic words are those of HOM-3. The button's automatic words name the place it leads to, and the form shows that place beside words typed by hand. What the store owner types is marked "Yours", and "Back to automatic" or an emptied field undoes it, as in SEO-2 and SEO-3. The chalk line and the sentence each have a "Leave out" tick.
- **HOM-34** Words typed for an arrival batch go back to automatic when a newer batch takes its place, so old words never stand beside new products. Products picked by hand, and the words typed with them, stay until the store owner changes them. The form says which of the two holds.

## Rows of products

"Just in at the stall" is one row of products. The store owner can add others, and choose what fills each, by their request of 31 December 2026.

- **HOM-28** A row of products is a block of the home, and of any page in the admin panel. It holds a heading, how the products are chosen, how many show, which is 4, 6, 8 or 12, and a link with its own words and the list that it opens. From 1,024 px the products stand four across, by the store owner's choice of 1 January 2027, and a row of 6 stands six across. "Just in at the stall" starts with 4. The store owner adds as many rows as they like, and moves, copies or removes them.
- **HOM-29** The products are chosen in one of the ways below. Each way but Featured can be narrowed to a craft, an item type, a category, an arrival batch or a highest price, so "Newest, Kantha, under ₹1,000" is a row.

| Choice         | Which products come first                                                             |
| -------------- | ------------------------------------------------------------------------------------- |
| Newest         | The latest to arrive. "Mix the types" takes one of each item type first (HOM-5).      |
| Most sold      | The kinds of product that sold most in the last 90 days, one of each in turn (HOM-30) |
| Most viewed    | The products whose pages were opened most in the last 30 days                         |
| Featured       | Products picked by hand, in the order the store owner drags them into                 |
| Last ones left | Small batches with one or two left                                                    |
| Lowest price   | The cheapest first                                                                    |

- **HOM-30** A one-of-a-kind product is gone once it sells, so Most sold ranks kinds and not single products. A kind is an item type and a craft together, such as Kantha spectacle cases, and its sales are counted as CRF-13 counts them. The row takes one product of the kind that sold most, then one of the next kind, and goes round again until it is full, so one kind doesn't crowd out the others. Within a kind, the product that sold most itself comes first, then the newest. Until 30 products have sold in 90 days, as in LST-6, the row isn't shown, and the form says how many have.
- **HOM-31** To count views, a product's page tells the store that it is open, and the store adds one to a number for that product and that day. A visit counts each product once, and ends when its browser tab is closed. Only the tab remembers which products it has counted. The store keeps no cookie, no address and nothing about who looked. It leaves out robots that give their name, people signed in to the admin panel, and products that shoppers can't see. One internet address can add at most 300 views an hour, since many phones share one, and that count is kept in memory alone and never written down. The numbers go after 90 days. Privacy says so (WRT-11).
- **HOM-32** A row never shows a product that is sold out or hidden, nor one that the opening section or a row above it already shows. A Featured product keeps its place: the other rows pass it over, and so does an opening section that fills itself, as long as the batch has four others to show. A product picked by hand in both stands in the opening section, and a row that isn't shown keeps nothing from the others. One that sells leaves by itself, and the form says which ones have gone, and which stand in the opening section instead.
- **HOM-33** The form shows the row as it will stand, with today's products, before it is published. No page shows a number of sales or of views to a shopper.
- **HOM-35** A row shows only what fits its choice. When fewer products fit than it has room for, it is shorter and nothing else fills it, so "Under ₹1,000" never holds a dearer piece. A phone shows every one of them, two by two, and an odd last one stands alone. With fewer than three the row isn't shown. The form says so, and so does the admin panel's first page, with a link to the row, but for a Most sold row that still waits for its 30 sales (HOM-30).
