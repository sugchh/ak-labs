# 2. Products, crafts and the admin panel

The data behind every page, the forms that edit it, rupee prices, photographs and the seed.

## Data

- **CAT-1** A product has a title, an address (slug), a description, photographs in order, one category, one craft, a district, an item type, materials, sizes, what's included, care, a stock nature, an arrival date, a GST class, an HS code, a parcel weight and size, options, a price, a stock count and a SKU.
- **CAT-2** Craft, item type and category are lists of their own in the admin panel. An item type holds its name, its plural, its three-letter SKU code and its everyday names. A craft holds its names, its spellings, its summary, its story, its sources and its photograph.
- **CAT-3** Each stock nature behaves as one of a kind, a small batch, an assorted design or made to order.
- **CAT-4** Amounts are stored in paise and always shown in rupees with Indian grouping: ₹1,499, ₹1,25,000, and ₹4,912.63 only when there are paise. A zero amount for delivery reads "Free".
- **CAT-5** A variant or a product has exactly one price field, and it is the price a shopper pays. No second price list or regional price exists. Fixes: G125.
- **CAT-6** There are no discount codes, automatic discounts or promotions. If they are ever added, the product's page, the card and the bag must show the discount, its name and the price before it. Fixes: U70, U72.

## Whether shoppers see a product

- **CAT-7** A published product shows only when it is complete. The rules that decide this are ported from the old store's publish gate, and they run on the server for every read.
- **CAT-8** A price, a weight or a size of 0 counts as missing. A product with one stays hidden. Fixes: G10.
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
- **CAT-19** The SKU is suggested as soon as the craft and the item type are chosen, before any save, as `CRAFT-TYPE-NNN`. A SKU in the wrong shape is refused in the form, with the right shape in the message. Fixes: G46, U71.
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

## The seed

- **CAT-39** The seed button adds the 73 products and their 182 photographs, the crafts, the item types, the categories, the written pages, the header, the footer and the home page.
- **CAT-40** It leaves out the old catalogue's SKUs, its confirmation notes, its confidence marks, its original file names and anything else that isn't for shoppers or for selling.
- **CAT-41** It adds no customer, address or order.
- **CAT-42** It refuses to run unless the store is in development and its database is on this machine. The refusal happens before anything is deleted.
- **CAT-43** The arrival dates are set so that the newest batch is recent on the day the seed runs.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **CAT-44** Payload's own web addresses, `/api` and GraphQL, hold every rule the pages hold. To a shopper or a stranger they answer nothing but photographs, webhooks, and the admin panel's own sign-in and password reset. A test calls each collection and setting as a stranger and as a shopper. Old issues 46, 54, 185, 212, 257, 271.
- **CAT-45** Every collection and setting names its own access rules. None relies on Payload's defaults. Old issues 46, 54.
- **CAT-46** A page on another site can't save anything in the admin panel, even while the store owner is signed in. Old issue 249.
- **CAT-47** Someone who runs the store can't sign in at the shop with that email, and a shop session never opens the admin panel. Old issue 206.
- **CAT-48** The admin panel's sign-in counts wrong passwords by email and by internet address. It signs out 12 hours after signing in. Old issues 212, 214.
- **CAT-49** The admin panel shows who last changed a price, a stock count, the delivery charge or a Business detail, and when. Old issue 54.
- **CAT-50** CAT-22 holds for Ordering, Business details, Header and Footer too, so an old tab can't reopen a paused store. Old issue 276.
- **CAT-51** An amount is refused when it is negative, has more than two decimals or is above ₹10,00,000. Old issue 95.
- **CAT-52** A SKU already in use is refused under its own field, naming the product that has it. Two crafts, item types or categories can't share an address. Old issues 145, 252.
- **CAT-53** The title, the description, the SKU and a craft's summary each have a longest length. The form says it under the field, and never cuts a paste. Old issues 252, 257, 279.
- **CAT-54** The check on claims also reads the facts' own values. A making method that the store adds says which claims it supports. Old issue 272.
- **CAT-55** A page sends the browser a stock count only where it shows one. Old issue 271.
- **CAT-56** The store owner can mark the point of a photograph that must stay in view, and every crop keeps it. Old issue 164.
- **CAT-57** The upload reader opens only JPEG, PNG and WebP, and gives up after 15 seconds. The image resizer serves only this store's own photographs and follows no redirect. Old issues 128, 143, 259.
- **CAT-58** The admin panel marks photographs that nothing uses. Deleting one removes its file and its copies. Step 17 changes this to 15 days later (BAK-24). Old issue 259.
