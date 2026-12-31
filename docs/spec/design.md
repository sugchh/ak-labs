# The design, and how the store follows it

The whole design of this store is drawn. The working store follows it closely. Whoever builds a page reads this file first, then the page's drawings.

## Where the design is

**The canvas "The whole store, with the fixes": [claude.ai/artifact/FkctXfcjqZ6NE1i1XbAz97](https://claude.ai/artifact/FkctXfcjqZ6NE1i1XbAz97)**

- It holds every page's layout, sizes, type, colours, words, states, components and movements, on a laptop and on a phone, and in some places on a tablet, on a phone held sideways and with large text.
- It has 302 boards. 276 are screens of the store and 12 are live parts, which answer to a press as the store must. [The list below](#the-drawings-of-each-step) gives each one to its step. The others say where every interface gap is fixed, and show what the forms in the admin panel do.
- It is private: it opens for the store owner's Claude account, and for whom they invite. A Claude session on that account reads a drawing as the file `project/<Drawing>.dc.html` of that artifact.
- This list was made from version `1798752854-751f`, of 1 January 2027. A page follows the canvas as it is on the day it is built, since the store owner may still change a drawing. The list changes only when a drawing is added, renamed or taken away.
- The festival homes are on a canvas of their own and wait for later, as [their rules](../later/festival-heroes.md) do.

## The rules

- **DSN-1** The store follows the canvas, by the store owner's word of 1 January 2027. A page has its drawing's layout, parts, words, sizes, spaces, type, colours, edges, shadows and movements. It needn't be equal to the pixel: a difference that nobody sees with the two side by side is fine. Nobody building a page improves the design, simplifies it or fills in a value by eye.
- **DSN-2** On how the store looks, the canvas wins over `DESIGN.md`, the old store's code and the text of an interface gap. On what the store does, the rules of this spec win: money, stock, the law, who may see what, what a press does and which words are true. When a page can't follow both, its builder stops and tells the store owner. The drawing or the rule is changed first, and the page after it.
- **DSN-3** Nothing a shopper sees is built without a drawing. A new page, a new state or a new look is drawn on the canvas and approved there first. On 1 January 2027 every state in these rules has its drawing, but for [what isn't on the canvas](#what-isnt-on-the-canvas).
- **DSN-4** Values are read from the drawing's own styles and never guessed: sizes, spaces, colours, type, corners, shadows, and the times and curves of what moves. Those that many pages share become tokens in `DESIGN.md`, and the test that holds the tokens equal to it holds them too.
- **DSN-5** Every page is compared with its drawings before its step is finished. The builder takes a picture of the page at the drawing's size and puts the two side by side in the pull request. What can be seen to differ is mended, or shown to the store owner, who decides. The products, prices and dates may differ, as they do in the real store.
- **DSN-6** The live parts are compared by trying them: at rest, under a pointer, pressed, chosen, with the keyboard's focus, waiting, refused and off. What moves is what moves in the drawing, as far, for as long and on the same curve. FRM-54 to FRM-56 hold as well.
- **DSN-7** Between the sizes that are drawn, a page keeps the parts, the order, the spaces and the type of its nearest drawing, and changes only at the widths that the rules name. It is checked at every width of the [spec's first page](README.md#how-each-fix-is-proven), where nothing overlaps, is cut off or scrolls sideways.
- **DSN-8** A page is looked at in Chrome, Safari and Firefox. Each draws letters a little in its own way, and that is fine. A person looks at a real iPhone too (FRM-24).
- **DSN-9** The speed, weight and accessibility bars of `CONSTRAINTS.md` hold at the same time. Where a drawing can't meet one of them, DSN-2 says what happens.
- **DSN-10** All 255 gaps of the interface review are fixed. [interface.md](interface.md) holds each in full, with the rule that closes it and the drawings that show it. The canvas has them fixed already, so a page that follows its drawings and keeps its rules has fixed its gaps.

## What isn't on the canvas

These keep a look of their own:

- **Emails and invoices** keep the old store's look, with the changes that steps 12 and 13 ask for.
- **The admin panel** keeps Payload's own look. The boards "Live: editing the store in Payload" and "Live: approving reviews in Payload" show what its screens hold and how they answer, not how they look.

## The drawings of each step

"Address" is the page a drawing stands for. A drawing without one is a state of a page, such as an open menu.

The product pages of step 5 show a craft without any review, so "What buyers said" is left out (RVW-23). `ReviewsLaptop`, `ReviewsPhone` and the `ReviewsOtherPieces` drawings of step 20 show the same pages with it. They are one design, not two.

### Step 1: [The store's frame](01-store-frame.md)

| Drawing             | What it shows                                                  | Size          | Address |
| ------------------- | -------------------------------------------------------------- | ------------- | ------- |
| `MenuPhone`         | The menu, open on a phone                                      | 390 × 844     | –       |
| `MenuSignedInPhone` | The menu of a signed-in shopper, on a phone                    | 390 × 844     | –       |
| `NotFoundLaptop`    | Page not found, on a laptop                                    | 1,440 × 1,830 | –       |
| `NotFoundPhone`     | Page not found, on a phone                                     | 390 × 2,203   | –       |
| `ErrorLaptop`       | The error page, on a laptop                                    | 1,440 × 1,172 | –       |
| `ErrorPhone`        | The error page, on a phone                                     | 390 × 1,319   | –       |
| `ErrorTryingPhone`  | The error page, trying a second time                           | 390 × 1,293   | –       |
| `LoaderPhone`       | The loader for a shopper who asked for less motion, on a phone | 390 × 844     | –       |
| `OfflinePhone`      | A link pressed without a connection, on a phone                | 390 × 844     | –       |
| `CouldNotLoadPhone` | A page that couldn't load at all, on a phone                   | 390 × 844     | –       |
| `NoScriptPhone`     | The store with JavaScript turned off, on a phone               | 390 × 844     | –       |
| `SignedInHeader`    | Signed in, close up at twice its size                          | 1,600 × 1,058 | –       |
| `Foundations`       | The new finish: paper on cloth (a live part)                   | 1,440 × 2,303 | –       |
| `Buttons`           | Buttons (a live part)                                          | 1,440 × 1,620 | –       |
| `Fields`            | Fields (a live part)                                           | 1,440 × 2,171 | –       |
| `Cards`             | Cards (a live part)                                            | 1,440 × 2,402 | –       |
| `HeaderAndNav`      | Header and menu row (a live part)                              | 1,440 × 2,141 | –       |
| `Overlays`          | Overlays (a live part)                                         | 1,440 × 3,704 | –       |
| `Messages`          | Messages (a live part)                                         | 1,440 × 1,680 | –       |
| `Progress`          | Progress (a live part)                                         | 1,440 × 2,446 | –       |
| `Waiting`           | Waiting, in every part of the store (a live part)              | 1,440 × 3,335 | –       |
| `Waits`             | Every wait in the store (a live part)                          | 1,440 × 2,453 | –       |

### Step 3: [The home page](03-home.md)

| Drawing             | What it shows                                   | Size          | Address |
| ------------------- | ----------------------------------------------- | ------------- | ------- |
| `Main`              | Home, on a laptop                               | 1,440 × 2,476 | `/`     |
| `HomePhone`         | Home, on a phone                                | 390 × 3,347   | `/`     |
| `HomeNoBatchLaptop` | Home once the newest batch is sold, on a laptop | 1,440 × 2,476 | –       |
| `HomeLargeText`     | Home with large text, on a phone                | 390 × 8,000   | –       |
| `HomeSmallLaptop`   | Home on a small laptop                          | 1,280 × 720   | –       |

### Step 4: [Listings and search](04-listings-and-search.md)

| Drawing                | What it shows                                          | Size          | Address                                 |
| ---------------------- | ------------------------------------------------------ | ------------- | --------------------------------------- |
| `TypesPhone`           | Shop by type, open on a phone                          | 390 × 844     | –                                       |
| `TypesLaptop`          | Shop by type, open on a laptop                         | 1,440 × 900   | –                                       |
| `ShopLaptop`           | All pieces, on a laptop                                | 1,440 × 2,411 | `/shop`                                 |
| `ShopPhone`            | All pieces, on a phone                                 | 390 × 3,042   | `/shop`                                 |
| `JewelleryLaptop`      | Jewellery, on a laptop                                 | 1,440 × 2,379 | `/shop/jewellery`                       |
| `JewelleryPhone`       | Jewellery, on a phone                                  | 390 × 2,750   | `/shop/jewellery`                       |
| `SareesPriceLaptop`    | Sarees from ₹3,000 to ₹9,999, on a laptop              | 1,440 × 2,302 | `/shop?type=saree&price=3000-9999`      |
| `SareesPricePhone`     | Sarees from ₹3,000 to ₹9,999, on a phone               | 390 × 2,629   | `/shop?type=saree&price=3000-9999`      |
| `BatchPhone`           | The new batch, on a phone                              | 390 × 2,549   | `/shop?batch=arrived-kantha-2026-12-21` |
| `FiltersPhone`         | Filters open, on a phone                               | 390 × 844     | –                                       |
| `SortLaptop`           | Sort open, on a laptop                                 | 1,440 × 900   | –                                       |
| `SortPhone`            | Sort open, on a phone                                  | 390 × 844     | –                                       |
| `NoMatchLaptop`        | No piece matches the filters, on a laptop              | 1,440 × 1,975 | –                                       |
| `NoMatchPhone`         | No piece matches the filters, on a phone               | 390 × 2,356   | –                                       |
| `ShopTurningLaptop`    | Page 2 is on its way, on a laptop                      | 1,440 × 900   | –                                       |
| `ShopTurningPhone`     | Page 2 is on its way, on a phone                       | 390 × 844     | –                                       |
| `ShopFilteringLaptop`  | A filter is on its way, on a laptop                    | 1,440 × 900   | –                                       |
| `ShopPageFailedPhone`  | The next page didn't come, on a phone                  | 390 × 844     | –                                       |
| `SearchStartLaptop`    | Search, before a word, on a laptop                     | 1,440 × 1,674 | `/search`                               |
| `SearchStartPhone`     | Search, before a word, on a phone                      | 390 × 844     | `/search`                               |
| `SearchResultsLaptop`  | Search results for saree, on a laptop                  | 1,440 × 2,171 | `/search?q=saree`                       |
| `SearchResultsPhone`   | Search results for saree, on a phone                   | 390 × 3,159   | `/search?q=saree`                       |
| `SearchNoMatchLaptop`  | Search with no match, on a laptop                      | 1,440 × 2,125 | `/search?q=dupata`                      |
| `SearchPartPhone`      | Search when one word finds nothing, on a phone         | 390 × 844     | –                                       |
| `SearchNoMatchPhone`   | Search with no match, on a phone                       | 390 × 2,518   | `/search?q=dupata`                      |
| `SearchFindingLaptop`  | The right word is on its way, on a laptop              | 1,440 × 900   | –                                       |
| `SearchLargeText`      | Search with large text, on a phone                     | 390 × 1,887   | –                                       |
| `SearchWordLargeText`  | A word in the search field with large text, on a phone | 390 × 844     | –                                       |
| `SortLargeText`        | Filters and Sort with large text, on a phone           | 390 × 4,339   | –                                       |
| `FiltersSideways`      | Filters open on a phone held sideways                  | 844 × 390     | –                                       |
| `ShopScrolled`         | All pieces on a laptop, scrolled                       | 1,440 × 900   | –                                       |
| `TypesLargePhone`      | Shop by type, open on a large phone                    | 700 × 844     | –                                       |
| `ShopPageTwoLaptop`    | All pieces, page 2, on a laptop                        | 1,440 × 1,959 | –                                       |
| `ShopLastPageLaptop`   | All pieces, the last page, on a laptop                 | 1,440 × 2,081 | –                                       |
| `FiltersOpeningPhone`  | Filters was tapped, on a slow phone                    | 390 × 844     | –                                       |
| `FiltersCountingPhone` | Filters while it counts, on a phone                    | 390 × 844     | –                                       |
| `FindingPhone`         | The pieces are on their way, on a phone                | 390 × 844     | –                                       |

### Step 5: [The product page](05-product-page.md)

| Drawing                 | What it shows                                               | Size          | Address                                             |
| ----------------------- | ----------------------------------------------------------- | ------------- | --------------------------------------------------- |
| `SareeLaptop`           | A saree, on a laptop                                        | 1,440 × 2,540 | `/products/magenta-multicolour-floral-saree`        |
| `SareePhone`            | A saree, on a phone                                         | 390 × 3,894   | `/products/magenta-multicolour-floral-saree`        |
| `SpectacleCaseLaptop`   | A spectacle case with a quantity, on a laptop               | 1,440 × 2,516 | `/products/pink-circle-petal-kantha-spectacle-case` |
| `SpectacleCasePhone`    | A spectacle case with two chosen, on a phone                | 390 × 3,927   | `/products/pink-circle-petal-kantha-spectacle-case` |
| `HairPinLaptop`         | A piece with two photographs, on a laptop                   | 1,440 × 2,516 | `/products/multicolour-cowrie-hair-pin-frame`       |
| `PieceNoDayPhone`       | No day known, and a PIN code that starts with 0, on a phone | 390 × 844     | –                                                   |
| `SoldPieceLaptop`       | A sold piece, on a laptop                                   | 1,440 × 2,228 | –                                                   |
| `SoldPiecePhone`        | A sold piece, on a phone                                    | 390 × 3,334   | –                                                   |
| `MadeToOrderPhone`      | A made-to-order piece, on a phone                           | 390 × 3,296   | –                                                   |
| `FullScreenPhotoLaptop` | The full-screen photograph, on a laptop                     | 1,440 × 900   | –                                                   |
| `FullScreenPhotoPhone`  | The full-screen photograph, on a phone                      | 390 × 844     | –                                                   |
| `PieceAllInBagPhone`    | A piece whose last ones are in the bag, on a phone          | 390 × 844     | –                                                   |
| `PieceBothInBagPhone`   | A piece whose last two are in the bag, on a phone           | 390 × 844     | –                                                   |
| `PieceLastInBagPhone`   | A one-of-a-kind piece that is in the bag, on a phone        | 390 × 844     | –                                                   |
| `PieceTenInBagPhone`    | Ten of a piece in the bag, on a phone                       | 390 × 844     | –                                                   |
| `OptionWaitingPhone`    | Another option is on its way, on a phone                    | 390 × 844     | –                                                   |
| `ShareMenuLaptop`       | Share, pressed, on a laptop                                 | 1,440 × 900   | –                                                   |
| `ShareCopiedLaptop`     | The link is copied, on a laptop                             | 1,440 × 900   | –                                                   |
| `SharePhone`            | Share, pressed, on a phone                                  | 390 × 844     | –                                                   |
| `PieceLargeText`        | A piece with large text, on a phone                         | 390 × 8,000   | –                                                   |
| `PieceTablet`           | A piece on a tablet                                         | 768 × 3,786   | –                                                   |
| `PieceSideways`         | A piece on a phone held sideways                            | 844 × 390     | –                                                   |
| `PhotoSideways`         | The full-screen photograph on a phone held sideways         | 844 × 390     | –                                                   |
| `PieceScrolled`         | A piece on a laptop, scrolled                               | 1,280 × 800   | –                                                   |
| `Gallery`               | Gallery (a live part)                                       | 1,440 × 1,184 | –                                                   |

### Step 6: [Craft pages](06-crafts.md)

| Drawing               | What it shows                                       | Size          | Address                             |
| --------------------- | --------------------------------------------------- | ------------- | ----------------------------------- |
| `CraftsLaptop`        | Crafts of India, on a laptop                        | 1,440 × 1,349 | `/crafts`                           |
| `CraftsPhone`         | Crafts of India, on a phone                         | 390 × 1,941   | `/crafts`                           |
| `KanthaLaptop`        | Kantha's page, on a laptop                          | 1,440 × 2,445 | `/crafts/kantha`                    |
| `KanthaPhone`         | Kantha's page, on a phone                           | 390 × 3,058   | `/crafts/kantha`                    |
| `ThreadAndBeadLaptop` | Thread and bead jewellery's page, on a laptop       | 1,440 × 2,394 | `/crafts/thread-and-bead-jewellery` |
| `ThreadAndBeadPhone`  | Thread and bead jewellery's page, on a phone        | 390 × 2,712   | `/crafts/thread-and-bead-jewellery` |
| `CraftsManyLaptop`    | Suppose twelve crafts: Crafts of India, on a laptop | 1,440 × 1,724 | –                                   |
| `CraftsManyPhone`     | Suppose twelve crafts: Crafts of India, on a phone  | 390 × 2,623   | –                                   |
| `KanthaStoryLaptop`   | Kantha's story, opened, on a laptop                 | 1,440 × 1,200 | –                                   |
| `KanthaStoryPhone`    | Kantha's story, opened, on a phone                  | 390 × 2,100   | –                                   |
| `CraftsTablet`        | Crafts of India, on a tablet                        | 768 × 1,639   | –                                   |
| `CraftNothingPhone`   | A craft with nothing for sale, on a phone           | 390 × 1,551   | –                                   |

### Step 7: [Written pages](07-written-pages.md)

| Drawing                | What it shows                                   | Size          | Address                          |
| ---------------------- | ----------------------------------------------- | ------------- | -------------------------------- |
| `AboutLaptop`          | About the stall, on a laptop                    | 1,440 × 2,119 | `/about`                         |
| `AboutPhone`           | About the stall, on a phone                     | 390 × 3,015   | `/about`                         |
| `HelpLaptop`           | Help and contact, on a laptop                   | 1,440 × 2,559 | `/help`                          |
| `HelpPhone`            | Help and contact, on a phone                    | 390 × 4,139   | `/help`                          |
| `DeliveryLaptop`       | Delivery and returns, on a laptop               | 1,440 × 3,001 | `/policies/delivery-and-returns` |
| `DeliveryPhone`        | Delivery and returns, on a phone                | 390 × 3,597   | `/policies/delivery-and-returns` |
| `CashOnDeliveryLaptop` | Cash on delivery, on a laptop                   | 1,440 × 1,733 | `/policies/cash-on-delivery`     |
| `CashOnDeliveryPhone`  | Cash on delivery, on a phone                    | 390 × 2,126   | `/policies/cash-on-delivery`     |
| `TermsLaptop`          | Terms of sale, on a laptop                      | 1,440 × 2,589 | `/policies/terms`                |
| `TermsPhone`           | Terms of sale, on a phone                       | 390 × 3,306   | `/policies/terms`                |
| `PrivacyLaptop`        | Privacy, on a laptop                            | 1,440 × 7,635 | `/policies/privacy`              |
| `PrivacyPhone`         | Privacy, on a phone                             | 390 × 8,000   | `/policies/privacy`              |
| `GrievanceLaptop`      | Grievance redressal, on a laptop                | 1,440 × 1,751 | `/policies/grievance`            |
| `GrievancePhone`       | Grievance redressal, on a phone                 | 390 × 2,078   | `/policies/grievance`            |
| `PrivacyListLaptop`    | Privacy, its list of sections open, on a laptop | 1,440 × 1,160 | –                                |
| `PrivacyListPhone`     | Privacy, its list of sections open, on a phone  | 390 × 1,180   | –                                |
| `PoliciesListPhone`    | The policies' list open, on a phone             | 390 × 844     | –                                |
| `HelpLargeText`        | Help with large text, on a phone                | 390 × 8,000   | –                                |
| `PolicyScrolled`       | A policy on a laptop, scrolled                  | 1,440 × 900   | –                                |

### Step 8: [Accounts](08-accounts.md)

| Drawing                      | What it shows                                                  | Size          | Address                  |
| ---------------------------- | -------------------------------------------------------------- | ------------- | ------------------------ |
| `AddressesLaptop`            | Addresses, on a laptop                                         | 1,440 × 1,231 | `/account/addresses`     |
| `AddressesPhone`             | Addresses, on a phone                                          | 390 × 1,728   | `/account/addresses`     |
| `AddAddressLaptop`           | Add an address, on a laptop                                    | 1,440 × 1,540 | `/account/addresses/new` |
| `AddAddressPhone`            | Add an address, on a phone                                     | 390 × 1,970   | `/account/addresses/new` |
| `DetailsLaptop`              | Your details, on a laptop                                      | 1,440 × 1,856 | `/account/details`       |
| `DetailsPhone`               | Your details, on a phone                                       | 390 × 2,547   | `/account/details`       |
| `AddressDeletePhone`         | The question before an address is deleted, on a phone          | 390 × 1,789   | –                        |
| `AddAddressNoDeliveryPhone`  | Add an address we can't deliver to yet, on a phone             | 390 × 2,044   | –                        |
| `AddAddressLettersPhone`     | An address typed in another script, on a phone                 | 390 × 2,074   | –                        |
| `DetailsWrongNumberPhone`    | Your details with a wrong number, on a phone                   | 390 × 2,495   | –                        |
| `SignInLaptop`               | Sign in, on a laptop                                           | 1,440 × 1,378 | `/login`                 |
| `SignInPhone`                | Sign in, on a phone                                            | 390 × 1,450   | `/login`                 |
| `SignInCheckoutLaptop`       | Sign in from checkout, on a laptop                             | 1,440 × 1,378 | `/login?next=/checkout`  |
| `SignInCheckoutPhone`        | Sign in from checkout, on a phone                              | 390 × 1,425   | `/login?next=/checkout`  |
| `RegisterLaptop`             | Create an account, on a laptop                                 | 1,440 × 1,288 | `/register`              |
| `RegisterPhone`              | Create an account, on a phone                                  | 390 × 1,425   | `/register`              |
| `RegisterCodeLaptop`         | The code step, on a laptop                                     | 1,440 × 1,308 | `/register/confirm`      |
| `RegisterCodePhone`          | The code step, on a phone                                      | 390 × 1,425   | `/register/confirm`      |
| `ForgotPhone`                | Forgot your password, on a phone                               | 390 × 1,425   | `/forgot-password`       |
| `NewPasswordPhone`           | Set a new password, on a phone                                 | 390 × 1,425   | `/reset-password`        |
| `RegisterRefusedPhone`       | Create an account, refused, on a phone                         | 390 × 1,434   | –                        |
| `ForgotSentPhone`            | The password link is sent, on a phone                          | 390 × 1,425   | –                        |
| `SignInTriesPhone`           | Sign in, too many tries, on a phone                            | 390 × 1,552   | –                        |
| `SignInGooglePhone`          | Sign in, sent back by Google, on a phone                       | 390 × 1,602   | –                        |
| `SignInSignedOutPhone`       | Sign in after being signed out, on a phone                     | 390 × 1,547   | –                        |
| `AddAddressBackPhone`        | The address form, filled in again after signing in, on a phone | 390 × 2,092   | –                        |
| `RegisterFailedPhone`        | Create an account, the code not sent, on a phone               | 390 × 1,434   | –                        |
| `RegisterCheckPhone`         | Create an account, a box to tick, on a phone                   | 390 × 1,471   | –                        |
| `RegisterWaitingPhone`       | Create an account, on its way, on a phone                      | 390 × 1,425   | –                        |
| `RegisterCodeUnsentPhone`    | The code step, its email couldn't go, on a phone               | 390 × 1,425   | –                        |
| `RegisterCodeTriesPhone`     | The code step, too many tries, on a phone                      | 390 × 1,478   | –                        |
| `RegisterCodeElsewherePhone` | The code step, started again on another device, on a phone     | 390 × 1,425   | –                        |
| `LinkExpiredPhone`           | A password link that has expired, on a phone                   | 390 × 1,425   | –                        |
| `RegisterBackPhone`          | Create an account, back before the code is typed, on a phone   | 390 × 1,434   | –                        |
| `AccountMenuLaptop`          | The account's menu, open on a laptop                           | 1,440 × 900   | –                        |
| `AccountHintLaptop`          | The first time signed in, on a laptop                          | 1,440 × 900   | –                        |
| `AccountHintPhone`           | The first time signed in, on a phone                           | 390 × 844     | –                        |
| `AddressesLongWord`          | An address typed without spaces, on a phone                    | 390 × 1,703   | –                        |
| `PasswordSavedPhone`         | Your orders after a new password, on a phone                   | 390 × 2,195   | –                        |
| `RegisterFixedPhone`         | Create an account, the mistake put right, on a phone           | 390 × 1,434   | –                        |

### Step 9: [Delivery](09-delivery.md)

| Drawing       | What it shows                             | Size      | Address |
| ------------- | ----------------------------------------- | --------- | ------- |
| `PausedPhone` | Home while ordering is paused, on a phone | 390 × 844 | –       |

### Step 10: [Bag, wishlist and checkout](10-bag-and-checkout.md)

| Drawing                     | What it shows                                                                | Size          | Address     |
| --------------------------- | ---------------------------------------------------------------------------- | ------------- | ----------- |
| `AddRefusedPhone`           | Add to bag refused, on a phone                                               | 390 × 844     | –           |
| `CheckAgainPhone`           | Check again, while it checks, on a phone                                     | 390 × 844     | –           |
| `BagLaptop`                 | Bag, on a laptop                                                             | 1,440 × 1,313 | `/bag`      |
| `BagPhone`                  | Bag, on a phone                                                              | 390 × 1,963   | `/bag`      |
| `CheckoutLaptop`            | Checkout, on a laptop                                                        | 1,440 × 1,533 | `/checkout` |
| `CheckoutPhone`             | Checkout, on a phone                                                         | 390 × 1,769   | `/checkout` |
| `BagFromAccountPhone`       | The bag after signing in, on a phone                                         | 390 × 2,228   | –           |
| `BagHasBothPhone`           | Both of the last two are in the bag, on a phone                              | 390 × 2,023   | –           |
| `BagMadeToOrderPhone`       | A made-to-order piece beside another in the bag, on a phone                  | 390 × 2,268   | –           |
| `BagEmptyLaptop`            | An empty bag, on a laptop                                                    | 1,440 × 1,763 | –           |
| `BagEmptyPhone`             | An empty bag, on a phone                                                     | 390 × 2,019   | –           |
| `BagEmptySignedOutPhone`    | An empty bag, signed out, on a phone                                         | 390 × 2,077   | –           |
| `BagChangedPhone`           | A bag that changed, on a phone                                               | 390 × 2,099   | –           |
| `BagFewerPhone`             | Fewer in stock than the bag asks for, on a phone                             | 390 × 2,138   | –           |
| `BagAddedLaptop`            | Added to your bag, on a laptop                                               | 1,440 × 900   | –           |
| `BagAddedPhone`             | Added to your bag, on a phone                                                | 390 × 844     | –           |
| `BagAddedPricePhone`        | Added to your bag at a new price, on a phone                                 | 390 × 844     | –           |
| `CheckoutFromAccountPhone`  | Checkout with pieces from the account's bag, on a phone                      | 390 × 844     | –           |
| `CheckoutErrorsPhone`       | Checkout with a new address and three things to fix, on a phone              | 390 × 2,424   | –           |
| `CheckoutWrongPhone`        | Checkout with a wrong mobile number and a PIN code we can't find, on a phone | 390 × 2,234   | –           |
| `CheckoutCityAskedPhone`    | A PIN code of another city, on a phone                                       | 390 × 844     | –           |
| `CheckoutCashPhone`         | Checkout with cash on delivery chosen, on a phone                            | 390 × 1,817   | –           |
| `CheckoutNoDeliveryPhone`   | Checkout to a PIN code nobody delivers to, on a phone                        | 390 × 1,735   | –           |
| `CheckoutPlacingPhone`      | Place order was pressed, on a phone                                          | 390 × 844     | –           |
| `CheckoutLostPhone`         | The line was lost at Place order, on a phone                                 | 390 × 844     | –           |
| `CheckoutRefusedPhone`      | A checkout that can't take the order, on a phone                             | 390 × 1,497   | –           |
| `CheckoutNotLoadedPhone`    | A form sent before the page was ready, on a phone                            | 390 × 844     | –           |
| `CheckoutMinutesLeftPhone`  | Less than 2 minutes left to pay, on a phone                                  | 390 × 844     | –           |
| `CheckoutSecondsLeftPhone`  | Less than 20 seconds left to pay, on a phone                                 | 390 × 844     | –           |
| `CheckoutStoppedPhone`      | The checkout stopped, on a phone                                             | 390 × 1,355   | –           |
| `WishlistLaptop`            | The wishlist, on a laptop                                                    | 1,440 × 1,779 | `/wishlist` |
| `WishlistPhone`             | The wishlist, on a phone                                                     | 390 × 2,261   | `/wishlist` |
| `WishlistSignedOutPhone`    | The wishlist, signed out, on a phone                                         | 390 × 1,447   | –           |
| `WishlistEmptyLaptop`       | An empty wishlist, on a laptop                                               | 1,440 × 1,689 | –           |
| `WishlistEmptyPhone`        | An empty wishlist, on a phone                                                | 390 × 2,055   | –           |
| `WishlistSavedPhone`        | A piece just saved, on a phone                                               | 390 × 844     | –           |
| `WishlistFullPhone`         | A full wishlist, on a phone                                                  | 390 × 844     | –           |
| `WishlistRemovedPhone`      | Taken out of the wishlist, on a phone                                        | 390 × 844     | –           |
| `BagAddedLargeText`         | Added to your bag, with large text, on a phone                               | 390 × 844     | –           |
| `BagLargeText`              | Bag with large text, on a phone                                              | 390 × 4,767   | –           |
| `CheckoutLargeText`         | Checkout with large text and its order open, on a phone                      | 390 × 4,910   | –           |
| `BagTablet`                 | Bag on a tablet                                                              | 768 × 2,112   | –           |
| `BagAddedSideways`          | Added to your bag, on a phone held sideways                                  | 844 × 390     | –           |
| `BagNotReturnable`          | A bag that can't be returned, on a phone                                     | 390 × 1,936   | –           |
| `BagAddedNoCash`            | Added to a bag over ₹5,000, on a phone                                       | 390 × 844     | –           |
| `CheckoutHeldPhone`         | A press held by the security check, on a phone                               | 390 × 844     | –           |
| `CheckoutCheckFailedPhone`  | The security check didn't finish, on a phone                                 | 390 × 844     | –           |
| `CheckoutRefusedPiecePhone` | A refusal that names the piece, on a phone                                   | 390 × 844     | –           |
| `Wishlist`                  | Wishlist (a live part)                                                       | 1,440 × 2,192 | –           |

### Step 11: [Paying online](11-razorpay.md)

| Drawing                  | What it shows                                                                   | Size        | Address                    |
| ------------------------ | ------------------------------------------------------------------------------- | ----------- | -------------------------- |
| `CheckoutPayFailedPhone` | The payment couldn't start, on a phone                                          | 390 × 844   | –                          |
| `CheckoutTimeUpPhone`    | Your 10 minutes are up, on a phone                                              | 390 × 844   | –                          |
| `PaymentConfirmingPhone` | A payment still being confirmed, on a phone                                     | 390 × 1,933 | `/order/confirmed/pending` |
| `PaymentThroughPhone`    | The payment is through, on a phone                                              | 390 × 1,782 | –                          |
| `PaymentSentBackPhone`   | An online payment that goes back, since the bag was ordered in cash, on a phone | 390 × 1,296 | –                          |
| `TimeUpLargeText`        | Your 10 minutes are up, with large text, on a phone                             | 390 × 844   | –                          |

### Step 12: [Orders](12-orders-and-emails.md)

| Drawing                     | What it shows                                                 | Size          | Address                       |
| --------------------------- | ------------------------------------------------------------- | ------------- | ----------------------------- |
| `OrderPlacedLaptop`         | Order placed, on a laptop                                     | 1,440 × 2,084 | `/order/confirmed/order_1042` |
| `OrderPlacedPhone`          | Order placed, on a phone                                      | 390 × 2,947   | `/order/confirmed/order_1042` |
| `OrderOnItsWayLaptop`       | An order on its way, on a laptop                              | 1,440 × 1,929 | `/account/orders/order_1042`  |
| `OrderOnItsWayPhone`        | An order on its way, on a phone                               | 390 × 2,864   | `/account/orders/order_1042`  |
| `OrdersLaptop`              | Your orders, on a laptop                                      | 1,440 × 1,553 | `/account`                    |
| `OrdersPhone`               | Your orders, on a phone                                       | 390 × 2,101   | `/account`                    |
| `OrderPlacedCashPhone`      | A cash order placed, on a phone                               | 390 × 3,284   | –                             |
| `CancelAskPhone`            | The question before an order is cancelled, on a phone         | 390 × 844     | –                             |
| `OrderOnItsWayTodayPhone`   | An order out for delivery today, on a phone                   | 390 × 2,862   | –                             |
| `OrderOnItsWayInvoicePhone` | An invoice that couldn't be fetched, on a phone               | 390 × 844     | –                             |
| `OrderFailedDeliveryPhone`  | An order the courier couldn't deliver, on a phone             | 390 × 2,915   | –                             |
| `OrderOnItsWayLatePhone`    | An order running late, on a phone                             | 390 × 3,052   | –                             |
| `OrderReturningCashPhone`   | A cash order on its way back to the shop, on a phone          | 390 × 2,344   | –                             |
| `OrderReturningPhone`       | An order paid online, on its way back to the shop, on a phone | 390 × 2,366   | –                             |
| `OrderDeliveredPhone`       | An order that has arrived, on a phone                         | 390 × 2,828   | –                             |
| `OrderReturnedCashPhone`    | A cash order that came back to the shop, on a phone           | 390 × 2,344   | –                             |
| `OrderReturnedPhone`        | An order paid online that came back to the shop, on a phone   | 390 × 2,366   | –                             |
| `OrderReturnedRefundPhone`  | An order that came back, once its refund has gone, on a phone | 390 × 2,448   | –                             |
| `ReturnAskPhone`            | Asking to return a piece, on a phone                          | 390 × 2,122   | –                             |
| `OrderReturnAskedPhone`     | A return asked for, on a phone                                | 390 × 2,615   | `/account/orders/order_1038`  |
| `OrderCancelledCashPhone`   | A cancelled cash order, on a phone                            | 390 × 2,274   | `/account/orders/order_1031`  |
| `OrderNotFoundPhone`        | An order that isn't in this account, on a phone               | 390 × 1,333   | –                             |
| `OrdersWaitingPhone`        | Older orders are on their way, on a phone                     | 390 × 844     | –                             |
| `AccountLaptop1280`         | Your orders on a small laptop                                 | 1,280 × 1,553 | –                             |
| `OrdersPageTwoPhone`        | Your orders, page 2, on a phone                               | 390 × 1,668   | –                             |

### Step 19: [The blog](19-blog.md)

| Drawing                  | What it shows                                              | Size          | Address                           |
| ------------------------ | ---------------------------------------------------------- | ------------- | --------------------------------- |
| `BlogLaptop`             | Blog, on a laptop                                          | 1,440 × 2,111 | `/blog`                           |
| `BlogPhone`              | Blog, on a phone                                           | 390 × 3,327   | `/blog`                           |
| `BlogTopicLaptop`        | Blog, one topic chosen, on a laptop                        | 1,440 × 1,748 | `/blog?topic=crafts`              |
| `BlogTopicPhone`         | Blog, one topic chosen, on a phone                         | 390 × 2,339   | `/blog?topic=crafts`              |
| `BlogOlderLaptop`        | Blog, earlier stories, on a laptop                         | 1,440 × 2,369 | `/blog?page=2`                    |
| `BlogOlderPhone`         | Blog, earlier stories, on a phone                          | 390 × 3,420   | `/blog?page=2`                    |
| `BlogArticleLaptop`      | How a Kantha is made, on a laptop                          | 1,440 × 3,591 | `/blog/how-a-kantha-is-made`      |
| `BlogArticlePhone`       | How a Kantha is made, on a phone                           | 390 × 4,893   | `/blog/how-a-kantha-is-made`      |
| `BlogArticlePlainLaptop` | An article with no photograph, on a laptop                 | 1,440 × 3,262 | `/blog/wax-clay-and-molten-brass` |
| `BlogArticlePlainPhone`  | An article with no photograph, on a phone                  | 390 × 3,681   | `/blog/wax-clay-and-molten-brass` |
| `BlogArticleGiftsLaptop` | An article that names pieces, on a laptop                  | 1,440 × 3,573 | `/blog/small-gifts-under-500`     |
| `BlogArticleGiftsPhone`  | An article that names pieces, on a phone                   | 390 × 4,396   | `/blog/small-gifts-under-500`     |
| `BlogOnePostLaptop`      | Blog, on its first day, on a laptop                        | 1,440 × 1,499 | –                                 |
| `BlogOnePostPhone`       | Blog, on its first day, on a phone                         | 390 × 1,673   | –                                 |
| `BlogManyLaptop`         | Blog, the front page of one with many stories, on a laptop | 1,440 × 2,546 | –                                 |
| `BlogManyPhone`          | Blog, the front page of one with many stories, on a phone  | 390 × 4,078   | –                                 |
| `BlogTopicOneLaptop`     | Blog, a topic with one story, on a laptop                  | 1,440 × 1,499 | `/blog?topic=gifts`               |
| `BlogTopicOnePhone`      | Blog, a topic with one story, on a phone                   | 390 × 1,806   | `/blog?topic=gifts`               |
| `BlogArticleSoldLaptop`  | An article once two of its pieces are sold, on a laptop    | 1,440 × 3,573 | –                                 |
| `BlogArticleSoldPhone`   | An article once two of its pieces are sold, on a phone     | 390 × 4,396   | –                                 |

### Step 20: [Reviews from buyers](20-reviews.md)

| Drawing                       | What it shows                                         | Size          | Address |
| ----------------------------- | ----------------------------------------------------- | ------------- | ------- |
| `ReviewsLaptop`               | What buyers said, on a laptop                         | 1,440 × 3,656 | –       |
| `ReviewsPhone`                | What buyers said, on a phone                          | 390 × 5,545   | –       |
| `ReviewWriteLaptop`           | Writing a review, on a laptop                         | 1,440 × 1,652 | –       |
| `ReviewWritePhone`            | Writing a review, on a phone                          | 390 × 2,285   | –       |
| `ReviewsOpenPhone`            | “Read the other 3” pressed, on a phone                | 390 × 5,955   | –       |
| `ReviewsManyAllLaptop`        | Forty reviews, on a laptop                            | 1,440 × 3,893 | –       |
| `ReviewsManyLaptop`           | Forty reviews, with “Loved it” pressed, on a laptop   | 1,440 × 3,820 | –       |
| `ReviewsManyPhone`            | Forty reviews, on a phone                             | 390 × 6,265   | –       |
| `ReviewsOneLaptop`            | One review, on a laptop                               | 1,440 × 3,383 | –       |
| `ReviewsOnePhone`             | One review, on a phone                                | 390 × 5,030   | –       |
| `ReviewsTwoLaptop`            | Two reviews, on a laptop                              | 1,440 × 3,383 | –       |
| `ReviewsTwoPhone`             | Two reviews, on a phone                               | 390 × 5,410   | –       |
| `ReviewsOtherPiecesLaptop`    | A saree nobody has reviewed yet, on a laptop          | 1,440 × 3,180 | –       |
| `ReviewsOtherPiecesPhone`     | A saree nobody has reviewed yet, on a phone           | 390 × 4,464   | –       |
| `ReviewPhotoLaptop`           | A buyer's photograph, opened, on a laptop             | 1,440 × 900   | –       |
| `ReviewPhotoPhone`            | A buyer's photograph, opened, on a phone              | 390 × 844     | –       |
| `ReviewWriteStartPhone`       | A review as it opens, on a phone                      | 390 × 2,281   | –       |
| `ReviewWriteWrongPhone`       | A review that can't go yet, on a phone                | 390 × 2,787   | –       |
| `ReviewWriteWrongLaptop`      | A review that can't go yet, on a laptop               | 1,440 × 2,069 | –       |
| `ReviewWriteSendingLaptop`    | A review on its way, on a laptop                      | 1,440 × 1,652 | –       |
| `ReviewWriteSendingPhone`     | A review on its way, on a phone                       | 390 × 2,285   | –       |
| `ReviewSentLaptop`            | A review is sent, on a laptop                         | 1,440 × 1,522 | –       |
| `ReviewSentPhone`             | A review is sent, on a phone                          | 390 × 1,899   | –       |
| `ReviewKeptBackPhone`         | A review the shop kept back, on a phone               | 390 × 1,807   | –       |
| `OrderDeliveredReviewLaptop`  | A delivered order, with its reviews, on a laptop      | 1,440 × 2,089 | –       |
| `OrderDeliveredReviewPhone`   | A delivered order, with its reviews, on a phone       | 390 × 3,064   | –       |
| `OrderDeliveredKeptBackPhone` | A delivered order with a review kept back, on a phone | 390 × 3,064   | –       |
