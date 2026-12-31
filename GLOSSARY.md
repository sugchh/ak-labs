# ArtisanKatha on Payload

An online store for Indian craft goods, built on Payload. These are the store's words for what it sells and how a shopper finds it.

## Language

### Products and crafts

**Product**:
One thing the store sells: a single object, or a small batch of the same object under one listing. Shoppers read "piece"; the code and the admin panel say "product".
_Avoid_: SKU, article

**Cart**:
The products a shopper has chosen and not yet paid for. Shoppers read "bag"; the code and the admin panel say "cart".
_Avoid_: Basket (a basket is something the store sells)

**Wishlist**:
The products a shopper has saved to look at again. It holds none of them: anyone can still buy one.
_Avoid_: Saved list, favourites

**Category**:
One of the four broad kinds of product: Textiles, Home and living, Art, and Jewellery.
_Avoid_: Using it for a craft or an item type

**Item type**:
What a product is as an object, such as a saree, a diary or a hand fan. Every product has one.
_Avoid_: Category, product type

**Craft**:
A named craft tradition, such as Kantha, Dokra, Sabai, Pattachitra or Chhau mask making. Every product belongs to exactly one, and each craft has its own page.
_Avoid_: Category, technique, art form

**District**:
The Indian district a product comes from, such as Bankura or Birbhum. It belongs to the product, because one craft can be at home in several districts.
_Avoid_: Place, origin, region

**Arrival batch**:
The products of one craft that arrived at the store on the same day, such as the Kantha unpacked on 21 December.
_Avoid_: Collection, drop, release

**Article**:
One piece of writing on the blog, such as "How a Kantha is made". It has one topic, such as Crafts or Care. Shoppers read "story"; the code and the admin panel say "article".
_Avoid_: Post, entry

**For sale**:
Of a product, that it is published and at least one of it can be bought now, or one of its options if it has any. A category or a craft has something for sale while one of its products is.
_Avoid_: Available, active, live

### Buying

**Payment attempt**:
One press of Pay, or one cash order, for exact cart contents, amount, address and way to pay. It ends as an order, expired or refunded.
_Avoid_: Checkout session, payment intent

**Payment hold**:
A claim of 10 minutes on the products a payment attempt pays for, which other shoppers read as "Temporarily reserved". A cart alone never holds anything.
_Avoid_: Reservation, timer

**Order number**:
What names an order to its buyer, such as AK-1042. Orders count from AK-1001, and a number can be skipped.
_Avoid_: Order ID

**Order link**:
The link in every order email that opens that order and its invoice without signing in, for 7 days.
_Avoid_: Magic link, guest link, tracking link

**Review**:
What a buyer says of a product that reached them: one of five answers, with or without words and photographs. It shows once the store owner approves it.
_Avoid_: Rating, testimonial, comment, stars

**Dispute**:
An online payment that the shopper asks their bank to give back, or that the bank takes for a fraud. It holds the order until it is won or closed.
_Avoid_: Chargeback, complaint

### Shipping and tax

**Delivery check**:
The form on a product's page that takes a PIN code and says when the product would arrive and whether cash on delivery is offered there.
_Avoid_: Serviceability check, pincode widget

**Shipment**:
The dispatch of one order through the courier, from its invoice to delivery. It ends delivered, returned to origin or cancelled.
_Avoid_: Fulfilment, consignment

**Return to origin**:
A parcel the courier brings back undelivered, such as a refused cash order.
_Avoid_: Failed delivery

**Invoice number**:
A tax invoice's own number, such as AK/26-27/000123. It is consecutive within a financial year and never reused, unlike an order number.
_Avoid_: Invoice ID, order number

**Credit note**:
The GST document that takes back part or all of an issued invoice. It has its own number series, such as AKCN/26-27/00007.
_Avoid_: Refund note, debit note

**Money to give back**:
What the store holds of a shopper's money that belongs to the shopper, whatever the reason.
_Avoid_: Refund owed, outstanding, debt
