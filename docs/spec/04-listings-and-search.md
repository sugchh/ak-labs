# 4. Shop, categories, filters and search

## What comes over unchanged

- The shop, a page for each category, and search, 24 products a page, with page numbers.
- Filters by item type, craft and price, each value with its count. Values in one group widen the list, and groups narrow it.
- Sorting by newest and by price, both ways.
- The filter panel beside the list from 1,440 px, and a sheet below that. Shop by type above the list.
- The product card, its one badge, and its stock line.
- Every filter, sort and page has its own address, so a link opens the same list.

## Filters and sorting

- **LST-1** In the filter sheet, each tick updates every count and which values are off, together with the button's total. Unticking a value brings the others back without closing the sheet. Fixes: G21.
- **LST-2** While new products are on their way, the cards dim and the store's loader shows, after a filter, a sort, a page number or a category alike. Fixes: G23.
- **LST-3** A second choice made while the first is loading adds to it. Filter to sarees, then sort by price before the page answers: the list is sarees by price. Removing two filters quickly removes both. Every control starts from the address last asked for. Fixes: G99.
- **LST-4** The sheet's button applies the ticks even while a count is on its way, "No pieces match" included. Fixes: G66.
- **LST-5** After a filter chip is removed, the focus goes to the next chip, or to the count when none is left. Fixes: G67.
- **LST-6** The order of item types follows sales only once 30 products have sold in 90 days. Until then it follows how many are for sale. Fixes: U58.
- **LST-7** At 640 px, the All types sheet puts as many tiles in a row as fit. `DESIGN.md` says so. Fixes: U50.

## Addresses

- **LST-8** Anything the store doesn't recognise in an address is dropped before the list is read. `/shop?type=saree,` opens sarees, and `/shop?type=saree,diary` opens both with both marked. Fixes: G24.
- **LST-9** A page number past the end goes to the last page. A list address that names nothing tells search engines not to list it. Fixes: G65.
- **LST-10** Reloading a list, or coming back to it from another app, returns to the same place in it. Fixes: U59.

## The page

- **LST-11** The heading and the browser tab name what was chosen: "Sarees", "Gifts under ₹1,000", "Unpacked 21 December". A batch's day is always "Unpacked", here, on the home and on a badge. Only an unfiltered list is headed "All pieces". The header marks a link as current only when the page is that link's own. Fixes: U22.
- **LST-12** The first cards start higher. At 360 px, Filters and Sort share a row, and the space above and below the heading is tighter. Aim for the first card within 480 px on a 360 × 740 px screen. Fixes: U11.
- **LST-13** On a list sorted by newest, "Unpacked 21 December" stands once above each batch, and its cards carry no arrival badge. The pink stock line shows only for the last one or two. Fixes: U23.

## Search

- **LST-14** Search looks at the title, the craft and its spellings, the item type and its everyday names, the category, the materials, the district and the SKU.
- **LST-15** Simple plurals match: "birds" finds "bird". "Colorful" finds "colourful" and "gray" finds "grey". Fixes: G11.
- **LST-16** When the words together find nothing, the words that match no product are dropped, and the page says so: "Nothing for 'stitch'. 17 pieces for kantha saree." Fixes: G11.
- **LST-17** Everyday names live on each item type, where the store owner edits them. They start with: necklace and earrings for jewellery set; notebook and journal for diary; spoon and ladle for utensil; quilt and bedcover for bedspread; and painting for wall hanging. They are in English letters, as search is in English alone. Fixes: G12.
- **LST-18** Words that describe the whole store, such as "gift", "handmade" and "decor", open products in place of an empty page. Fixes: G12.
- **LST-19** "Did you mean" compares each word with item types as well as with every word of a craft's name. "dairy" offers Diary, "bascket" offers Basket, "chau mask" offers Chhau mask making, and "sadi" finds sarees. The common spellings sadi, saadi, jwellery, jewelery and dairy are on the list. Fixes: G101, G64.
- **LST-20** Results come best match first: whole words and item types before parts of words. "tea" shows the teapot before teal sarees. Fixes: U34.
- **LST-21** An empty search shows the four categories and a row of the newest products. Its WhatsApp link opens with "Hi, I'm looking for a necklace", with the shopper's own words. "Try one word" shows only after more than one word. Fixes: U6.
- **LST-22** On the results page the header's field keeps the words, and the focus moves to the results' heading. Fixes: U27.
- **LST-23** Cancel on a phone's search goes back one step when the shopper came from a page of the store, and keeps their place. Fixes: U54.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **LST-24** One list has one address, however it is reached. Choosing Newest leaves nothing in the address. Old issues 147, 151, 155.
- **LST-25** Ticks in the filter sheet are still there when it opens again, however it was closed. Old issue 151.
- **LST-26** When a count fails, or hasn't come in 5 seconds, the button says "Show pieces" and still applies the ticks. Old issue 153.
- **LST-27** With the text at 200%, the filter sheet's foot scrolls with its rows, so several rows show at once. Old issue 151.
- **LST-28** When a window crosses 1,440 px with Sort or Filters open, the list closes and the focus goes to its button. Old issue 141.
- **LST-29** A product that sells out leaves every list and the home at the next page load, and one that can be bought again, as after a cancelled order, is back in them just as soon. Shop by type never shows an item type whose list is empty. Old issue 247.
- **LST-30** When the filters match nothing, the page names the nearest product the store has: "The one bedspread is ₹6,800", with a link. Old issue 27.
- **LST-31** With filters on, a search's heading still counts everything found, so it never says "0 pieces for kantha" while Kantha is for sale. Old issue 274.
- **LST-32** The search page says all it looks at: names, crafts, item types, materials and places. Old issue 274.
- **LST-33** A search's answer isn't kept in the cache the pages share, and searches and filter counts have limits for one internet address, so a flood of them never slows other pages. Old issues 109, 153, 274.
- **LST-34** The sitemap gives each product's last change. Old issue 233.
