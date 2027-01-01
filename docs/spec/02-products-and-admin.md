# 2. Products, crafts and the admin panel

The data behind every page, the forms that edit it, rupee prices, photographs and the seed.

## Data

- **CAT-1** A product has a title, an address (slug), a description, photographs in order, one category, one craft, a district, an item type, materials, sizes, what's included, care, a stock nature, an arrival date, a GST class, an HS code, a parcel weight and size, options, a price, a stock count and a SKU.
- **CAT-2** Craft, item type and category are lists of their own in the admin panel. An item type holds its name, its plural, its three-letter SKU code, its everyday names and a photograph, if the store owner chooses one. Without it, Shop by type shows a photograph of its newest product. A category holds its name and its address. A craft holds its names, its spellings, the word that its SKUs start with, such as KANTHA, the words for its pieces, which start as "Kantha pieces" and can be typed over as in "thread and bead jewellery", its place, its summary, its story, its sources, up to three photographs and its thread (CRF-10).
- **CAT-3** Each stock nature behaves as one of a kind, a small batch, an assorted design or made to order.
- **CAT-4** Amounts are stored in paise and always shown in rupees with Indian grouping: ₹1,499, ₹1,25,000, and ₹4,912.63 only when there are paise. A zero amount for delivery reads "Free".
- **CAT-5** A variant or a product has exactly one price field, and it is the price a shopper pays. No second price list or regional price exists. Fixes: G125.
- **CAT-6** There are no discount codes, automatic discounts or promotions. If they are ever added, the product's page, the card and the bag must show the discount, its name and the price before it. Fixes: U70, U72.

## Whether shoppers see a product

- **CAT-7** A published product shows only when it is complete. The rules that decide this are ported from the old store's publish gate, but for the product's own size (CAT-8), and they run on the server for every read.
- **CAT-8** A price, a parcel weight or a parcel size of 0 counts as missing, and a product with one stays hidden. The product's own size hides nothing, by the store owner's choice of 1 January 2027. Without one, or with a size of 0, the product shows as PRD-37 says, the form says that the size is missing, and the product list can be narrowed to such products. Fixes: G10.
- **CAT-9** A photograph without alt text is left out of the product's page, and the product stays on sale as long as one photograph has alt text. The form warns about it. Fixes: G124.
- **CAT-10** After every save, the form says what shoppers now see: "Saved. This product is on sale", or "Saved, but shoppers can't see this product:" and the reasons. Fixes: G46, G124.
- **CAT-11** The verdict is worked out again whenever a photograph, a price, an option, a stock count, a weight or a size changes. It never describes an older state. Fixes: G126.
- **CAT-12** Each reason names the thing as the admin panel does: the option by its name, the photograph by its number and file name, and the field by its label. It says where to go, and a press on it opens that field. Fixes: G47, U32.
- **CAT-13** A "Hidden from the store" view lists every published product that shoppers can't see, each with what it still needs and a link to the field. The product list shows the same verdict in a column. Fixes: U7.
- **CAT-14** A weight under 20 g gets a warning: "This is very light. Is the weight in grams?" Fixes: U69.

## The product form

- **CAT-15** Everything a product needs is in one form and one save: title, craft, item type, facts, price, HS code, weight, size and stock. Fixes: U71.
- **CAT-16** The verdict and the store's own fields stand at the top of the form or in its side column, never below the fold of a long page. The order's own actions stand at the top of the order page in the same way. Fixes: U9.
- **CAT-17** Weight is labelled "Weight in grams" and each size "in cm". Fixes: U69.
- **CAT-18** A new product starts with sizes in cm and with its stock counted. Fixes: U31.
- **CAT-19** The SKU is suggested as soon as the craft and the item type are chosen, before any save, as `CRAFT-TYPE-NNN`: the craft's word, the item type's code (CAT-2) and the next free number. A SKU in the wrong shape is refused in the form, with the right shape in the message. Fixes: G46, U71.
- **CAT-20** "Copy from…" fills craft, district, making method, materials, GST class and care from one of the last products of that craft. Each photograph's licence and credit fields start folded. Fixes: U10.
- **CAT-21** Leaving a form with unsaved changes asks first, for Back, a reload, a closed tab and Esc alike. This covers the product form, Add a material, Create shipment and every other form the store adds. Fixes: G20.
- **CAT-22** A save from a form opened before someone else's save is refused: "This product changed in another tab. Reload to see it." Nothing typed is lost. Fixes: G45.
- **CAT-23** Changing the address of a published product asks first. The old address then leads to the new one for good, and carts keep the product, because a cart holds the product's ID. Fixes: G18.
- **CAT-24** Two products with the same title are allowed. The form offers an address made from the title, and adds the craft, the type or the SKU's number when that address is taken or when the title isn't in Latin letters. Fixes: U75.
- **CAT-25** The first photograph is the one on the card, unless another is marked "Main photograph". Moving a photograph changes the shop's order too. A label beside the list says so. Fixes: U68.
- **CAT-26** A product with photographs always has a thumbnail in the admin panel. Fixes: U76.
- **CAT-27** "Made to order" says beside it that the count is how many orders the store takes. Fixes: U73.
- **CAT-28** A small batch with a count of 1 asks "Was only one made?" and offers One of a kind. In the seed, a small batch with a count of 1 is One of a kind. Fixes: U61.

## The admin panel

- **CAT-29** The product list opens on the newest first, and shows the SKU, the item type, the price, the stock count and the verdict. Search finds a product by title or SKU, and the count can be changed from the list. Fixes: U67, U76.
- **CAT-30** An item type that products use can't be deleted. The refusal says how many products have it. The same rule holds for crafts and categories. Fixes: G127.
- **CAT-31** Creating an item type asks for its name, plural and SKU code in one form, and its products can be sold as soon as it is saved. Fixes: G128.
- **CAT-32** An arrival date is a date field that refuses a day after today. Fixes: G48.
- **CAT-33** A failure reads in plain words: "You've been signed out. Sign in again, then save", or "The store wasn't reached. Check your connection, then try again." A technical message is never shown alone. Fixes: G49.
- **CAT-34** The admin panel's forgotten-password page sends a real email with a link that works. Fixes: G129.
- **CAT-35** Adding someone who helps run the store emails them a link to set a password. If the email can't be sent, the page shows the link to copy. Fixes: U74.

## Photographs

- **CAT-36** Uploads are checked by their bytes, stripped of location and camera data, and limited to 10 MB each and 12 at a time, as in the old store.
- **CAT-37** Photographs are kept in the development R2 bucket, in a folder of this store's own. Without its keys the store keeps them on the local disk, and tests always do.
- **CAT-38** Each photograph keeps a small copy for emails and lists. Fixes: U44.

## Editing without code

The store owner changes what the store says and shows in the admin panel, without a developer. The code decides how it looks.

- **CAT-59** Every heading, sentence, photograph and link of the home, the list of crafts, the craft pages, the written pages, the blog, the header and the footer comes from the admin panel, and so does everything about a product. The table below says where each one is edited.
- **CAT-60** The words of buttons that do something, such as "Add to bag", and of form labels, errors and short notices stay in the code, in one file for each part of the store. So do the sentences that every product's page shares (PRD-5 to PRD-9), the facts of an email (ORD-37) and the invoices. The store's behaviour or the law depends on them, and their amounts, days and addresses come from Business details. Colours, type, spacing, movement and the drawn thread are code too. No field takes a colour, a size in pixels or a piece of code, so no edit can break the look.
- **CAT-61** A page, a craft, an article and the home save themselves as a draft while the store owner works. The draft shows on the real page beside the form, at a phone's and a laptop's width, and follows what they type within two seconds. Shoppers see nothing of it until it is published, and only someone signed in to the admin panel can open it. Any of the last 100 versions can be brought back. A product saves only on a press, since CAT-10, CAT-21 and CAT-22 need that.
- **CAT-62** A field that shoppers see says under it where it shows and how long it may be: "Shown on Crafts of India, under the craft's name. Up to 120 letters."
- **CAT-63** Every section holds however many things it is given. A list grows and shrinks without a change to the code, an empty optional field leaves out its whole line, and a long name breaks onto a second line. A test draws each section with none, one, the usual number and three times as many.
- **CAT-64** A published change shows in the store within a minute, without a new release. What changes with time alone, such as Most viewed (HOM-29) or a badge of 21 days (HOM-13), is worked out again every hour.
- **CAT-65** A sentence that repeats a Business detail holds it as a part picked from a list, and never as a typed number: "Delivery is {delivery charge}, or free from {free delivery from}." This covers the announcement bar, the home and the written pages. The form shows the sentence with today's values, so one edit in Business details changes every page (WRT-8).
- **CAT-66** The home, Crafts of India, Help and the policies can't be deleted or hidden, and they keep their addresses, since the store itself links to them. Their words can change. Before any other page is deleted, the form says which links lead to it.
- **CAT-67** A page, a craft, an article or the home isn't published while it has no heading, a photograph without alt text or a link that leads nowhere. The form names each in plain words, and a press on it opens the field. A draft is saved all the same.

| What a shopper sees                                                                | Where it is edited                  | Rules                    |
| ---------------------------------------------------------------------------------- | ----------------------------------- | ------------------------ |
| The announcement bar, the header's links and the menu's                            | Header                              | FRM-1, FRM-2             |
| The footer                                                                         | Footer                              | FRM-1                    |
| The home's sections, their order, words and photographs                            | Pages, Home                         | HOM-1, HOM-2             |
| Which products a row shows, and in what order                                      | Pages, Home                         | HOM-28 to HOM-33, HOM-35 |
| The words of the home's opening section, and the products in it                    | Pages, Home                         | HOM-2, HOM-14, HOM-34    |
| The heading and the sentence of the list of crafts                                 | Pages, Crafts of India              | CRF-11                   |
| A craft: names, place, summary, story, sources, photographs, thread                | Crafts                              | CAT-2, CRF-10            |
| A product                                                                          | Products                            | CAT-1, CAT-15            |
| The item types, their photographs and everyday names                               | Item types                          | CAT-2, LST-17            |
| The categories                                                                     | Categories                          | CAT-2                    |
| About, Help and the policies                                                       | Pages                               | WRT-1 to WRT-8           |
| Delivery charges, the cash limit, return and dispatch days, addresses, the GSTIN   | Business details                    | WRT-1, WRT-2             |
| The blog: its articles and topics, and the words at its top                        | Articles, Topics, and Pages, Blog   | BLG-1, BLG-2, BLG-6      |
| Which reviews show, and the store's answers                                        | Reviews                             | RVW-10 to RVW-14         |
| The words of the emails                                                            | Emails                              | ORD-35 to ORD-40         |
| Whether the store takes orders                                                     | Ordering                            | CAT-50                   |
| How a page looks in Google and in shared links                                     | The page's own form, Search engines | SEO-1 to SEO-6           |
| The patterns of the automatic titles and descriptions, and the store's own picture | Search engines                      | SEO-4, SEO-6             |

## Search engines and shared links

What Google and WhatsApp show for a page is written by the code from the page's own content. The store owner sees it in the admin panel, and can change any of it there. This is their request of 31 December 2026.

- **SEO-1** The form of every product, craft, category, article and written page, the home included, has a tab named "Search engines". It holds a title, a description, a picture for shared links, and "Show in search results". A page without a form of its own, such as All pieces, has the same fields in the Search engines settings.
- **SEO-2** Each field starts as Automatic. The form shows the automatic text in its place, under the word "Automatic", and it changes while the store owner types a new name, price or description. The store keeps no copy of it, so a page renamed next year has the right title that day.
- **SEO-3** What the store owner types takes its place and is marked "Yours". It stays as typed when the product changes. The automatic text stands under it, and "Back to automatic" returns to it. So does emptying the field.
- **SEO-4** The Search engines settings hold the pattern that makes the automatic text, one for each kind of page, and the store owner can change it. A pattern is ordinary words with parts in it, picked from a list: name, summary, description, craft, district, item type, materials, price, number of products and store name. Words in square brackets belong to the parts inside them, and go when one of those is empty. A long description or summary is cut at a whole word, so that the parts after it still fit the lengths of SEO-5. A pattern shows its result for three real pages before it is saved. They start as follows.

| Kind of page | Title                  | Description                                                                  |
| ------------ | ---------------------- | ---------------------------------------------------------------------------- |
| Product      | {name} \| {store name} | {description} [{craft} from {district}.] [{price}.]                          |
| Craft        | {name} \| {store name} | {summary}                                                                    |
| Category     | {name} \| {store name} | {name} from the stall, the newest first, each with its photograph and price. |
| Written page | {name} \| {store name} | {summary}                                                                    |
| Article      | {name} \| {store name} | {summary}                                                                    |

- **SEO-5** The tab draws the page as a Google result and as a link in WhatsApp, as each stands now. It counts the letters and says what will be cut: a title over about 60, a description over about 155. It advises and never refuses.
- **SEO-6** The picture for shared links is the first photograph (CAT-25), or the store's own picture, kept in the Search engines settings, where a page has none. The store owner can choose another, and the marked point stays in view (CAT-56).
- **SEO-7** Under "Also told to search engines", the tab says in plain words what the code alone decides: the page's address, whether it is listed and why, the price, the stock and the page's place in the store. Nobody types these, because search engines distrust a page whose facts differ from what a shopper sees.
- **SEO-8** Search, filtered lists, the bag, the checkout, orders, accounts, the wishlist, drafts and hidden products are never listed, whatever a field says. Where such a page has a form, "Show in search results" is off and says why.
- **SEO-9** Turning "Show in search results" off asks first. The page then leaves the sitemap and tells search engines not to list it.
- **SEO-10** A view named "Search engines" lists every listed page with its title, its description and the word Automatic or Yours. It marks two pages with the same title, a missing description, and words that will be cut. A press on a mark opens that field.
- **SEO-11** Changing the address of any published page leads the old one to the new one for good, as CAT-23 does for a product.
- **SEO-12** The template's SEO plugin goes, and the store draws this tab itself. Each part of the plugin shows only what was typed, so an Automatic title would read as missing, and its Generate buttons save a copy that no later change reaches (SEO-2).

## The seed

- **CAT-39** The seed button adds the 73 products and their 182 photographs, the crafts, Thread and bead jewellery among them with Bankura as the district of its 43 products, where the old catalogue says Birbhum (CRF-8), the item types, the categories, the written pages, the header, the footer, the home page, Crafts of India, and the patterns and the picture of Search engines. The button's box on the dashboard is built from Payload's own parts, in place of the template's welcome, and the two CSS files of `src/components/BeforeDashboard` go.
- **CAT-40** It leaves out the old catalogue's SKUs, its confirmation notes, its confidence marks, its original file names and anything else that isn't for shoppers or for selling.
- **CAT-41** It adds no customer, address or order.
- **CAT-42** It refuses to run unless the store is in development and its database is on this machine. The refusal happens before anything is deleted.
- **CAT-43** The arrival dates are set so that the newest batch is recent on the day the seed runs.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **CAT-44** Payload's own web addresses, `/api` and GraphQL, hold every rule the pages hold. To a shopper or a stranger they answer nothing but photographs, webhooks, the server's own call that starts the jobs, and the admin panel's own sign-in and password reset. A test calls each collection and setting as a stranger and as a shopper. Old issues 46, 54, 185, 212, 257, 271.
- **CAT-45** Every collection and setting names its own access rules. None relies on Payload's defaults. Old issues 46, 54.
- **CAT-46** A page on another site can't save anything in the admin panel, even while the store owner is signed in. Old issue 249.
- **CAT-47** Someone who runs the store can't sign in at the shop with that email, and a shop session never opens the admin panel. Old issue 206.
- **CAT-48** The admin panel's sign-in counts wrong passwords by email and by internet address. It signs out 12 hours after signing in. Old issues 212, 214.
- **CAT-49** The admin panel shows who last changed a price, a stock count, the delivery charge, a Business detail or an address for order alerts, and when. Old issue 54.
- **CAT-50** CAT-22 holds for Pages, Crafts, Articles, Reviews, Emails, Search engines, Ordering, Order alerts, Business details, Header and Footer too, so an old tab can't reopen a paused store. Old issue 276.
- **CAT-51** An amount is refused when it is negative, has more than two decimals or is above ₹10,00,000. Old issue 95.
- **CAT-52** A SKU already in use is refused under its own field, naming the product that has it. Two crafts, item types or categories can't share an address, two crafts can't share a word for SKUs, and two item types can't share a code. Old issues 145, 252.
- **CAT-53** The title, the description, the SKU and a craft's summary each have a longest length. The form says it under the field, and never cuts a paste. Old issues 252, 257, 279.
- **CAT-54** The check on claims also reads the facts' own values. A making method that the store adds says which claims it supports. Old issue 272.
- **CAT-55** A page sends the browser a stock count only where it shows one. Old issue 271.
- **CAT-56** The store owner can mark the point of a photograph that must stay in view, and every crop keeps it. Old issue 164.
- **CAT-57** The upload reader opens only JPEG, PNG and WebP, and gives up after 15 seconds. The image resizer serves only this store's own photographs and follows no redirect. Old issues 128, 143, 259.
- **CAT-58** The admin panel marks photographs that nothing uses. Deleting one removes its file and its copies. Step 17 changes this to 15 days later (BAK-24). Old issue 259.
