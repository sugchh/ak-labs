# 6. Craft pages

## What comes over unchanged

For each craft its names, its summary, its place, its story with sources, and its products with filters, sorting and page numbers.

## Requirements

- **CRF-1** A craft's page opens with its name, its summary, its place, how many products are for sale, the story's first paragraph and "Read the story", which opens the rest in place, with where it is made and its sources. The whole list of products follows at once, and no other row of them stands on the page. Its first row starts within 680 px on a laptop of 1,440 × 900 px and within 640 px on a phone of 390 × 844 px. Fixes: U4. Interface gap 33.
- **CRF-2** "See 35 pieces" on the list of crafts opens the craft's page at its products. Fixes: U4.
- **CRF-3** After pressing the count, opening a product and pressing Back, the craft's page shows again. Links to a part of the page go through the store's own link. Fixes: G98.
- **CRF-4** After a sort, a filter or a page number, opening a product and pressing Back returns to that product's place in the list. The address carries no `#pieces`. Fixes: G100.
- **CRF-5** The word is "saree" on every page, craft stories included.
- **CRF-6** A craft with no products for sale isn't listed, and its page says so instead of showing an empty list.
- **CRF-7** A craft's name shows in English alone. The old store set its name in its own script beside it, at the top of the craft's page: neither that nor its field comes over. `DESIGN.md` says so.

## From the interface review

These come from the review of the old store's interface on 31 December 2026, and from the design drawn from it. Interface gap 105 names one of its 255 gaps.

- **CRF-8** Jewellery wound in thread and strung with beads, shells and clay is a craft of its own, "Thread and bead jewellery", from Bankura. The store owner buys all 43 products of it in Bishnupur, a town there, by their word of 1 January 2027. Its story is on the canvas with its sources, and says "Where we buy it", since no source calls this jewellery a craft of that town. Its summary reads "Bangles, necklaces and sets wound in thread and strung with beads, shells and clay." Its SKUs start with THREAD, as in THREAD-HPN-004, and no longer with DOKRA. Dokra is for cast metal alone, and shows once the store sells a piece of it (CRF-6). Interface gap 32.

## The list of crafts

The page Crafts of India has a new design, at the store owner's request of 31 December 2026: the crafts hang on the maker's thread of the home's opening section.

- **CRF-9** Each craft hangs on one drawn thread as round photographs, with its name, its place and its number of products under them. The thread runs through every craft in turn, goes round at the edge, comes back along the next row and ends in a needle. Up to four crafts each have three photographs, their summary and "See 35 pieces". They stand side by side from 1,024 px, two and two, or three in a row from 1,280 px. Below that they stand one under the other. From five on, each has one photograph: two across on a phone, three from 640 px and four on a laptop. Crafts read from left to right in every row, and only the thread runs back. The code works out the thread's way from the number of crafts and the width: nothing is placed by hand. The thread needs the height of the words to know its way, so it is drawn in one piece for each row, or by a small script that changes nothing a shopper waits for.
- **CRF-10** A craft can be published with a name, a place, a summary and its word for SKUs, which the form suggests from the name. Its story can come later, and "Read the story" shows once there is one. The form asks for up to three photographs, the large one first, each with the point that must stay in view (CAT-56). Where it has fewer, the photographs of its newest products take the empty places, so a new craft shows well before anyone chooses a picture. The form also has "Thread", a choice between the lines drawn in the code: the running stitch, which a new craft has at first, and the beaded cord. The home's opening section draws the same line for that craft.
- **CRF-11** Crafts of India is a page in the admin panel, with its heading and its sentence. The crafts fill themselves: one with a product for sale is there, and one without is not (CRF-6).
- **CRF-12** The needle sews the thread once, the first time the page opens in a visit, and each small photograph settles as the needle reaches it. It ends within 1.6 seconds. The names, the links and the large photographs stand from the first frame, a press works at once, and with less motion asked for the whole thread is simply there.
- **CRF-13** Crafts stand most sold first, by the store owner's choice of 31 December 2026, on this page and in every other list of crafts that fills itself. The links of the header, the menu and the footer stand in the order that the store owner gives them (FRM-1). The order is the pieces sold in the last 90 days, then the pieces for sale, then the name. An order counts from the moment it is placed, cash or online, and a cancelled or returned piece doesn't count. Nobody sets the order of the crafts by hand, and no page shows a number of sales.
