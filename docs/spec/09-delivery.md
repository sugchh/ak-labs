# 9. Delivery check, charges, dates and pausing

## What comes over unchanged

- The PIN code check on a product's page and at the checkout: whether the courier goes there, whether cash is offered there, and when the parcel would arrive.
- Delivery is ₹99, and free from ₹1,500.
- When the courier's service doesn't answer, paying online stays open and cash closes.
- The store owner can pause ordering, with or without a reopening day. Every page says so, and payments already under way still become orders.
- In development every answer comes from the fake Shiprocket.

## The PIN code field

- **DEL-1** The field keeps only digits as they are typed or pasted, with no length limit on what is pasted. "700 029" works, on the product's page, at the checkout and on saved addresses. The code is looked up at the sixth digit. On a product's page the words "Your PIN code" always stand over the field. Fixes: G25. Interface gap 11.
- **DEL-2** A code that starts with 0 is told "An Indian PIN code doesn't start with 0." Fixes: G25.
- **DEL-3** A code that doesn't exist is told "We can't find 999999. Check the PIN code." A real one that the courier doesn't serve is told "We can't deliver to 790104 yet", with a WhatsApp link, because India Post may reach it. The form of a saved address says the same, and still saves it. Fixes: G79, G78. Interface gap 2.
- **DEL-4** A check that got no answer keeps the page as it is and says so under the field, with "Try again". It asks again by itself when the browser is back online. It never replaces the checkout or the product's page with an error page. Fixes: G72, G131.

## City and state

- **DEL-5** The state is filled in from the PIN code. The district shows as a hint under the city field, such as "Kamrup district", and the shopper types the city. The field is called "City". Fixes: G70.
- **DEL-6** The line under the fields names only what was filled in. Fixes: G71.
- **DEL-7** The store keeps a short table that corrects the courier's known mistakes: Kargil is in Ladakh, Mahe and Yanam are in Puducherry, and old city names give way to today's. The shopper can still change the state, to one that the PIN code allows (CHK-6). Fixes: G88.
- **DEL-8** The fake Shiprocket answers as the real one does, with districts and with the PIN codes it refuses. Fixes: G70.

## Dates

- **DEL-9** A delivery promise is one day: "Arrives by Tuesday 5 January." It is worked out from the courier the store would book for that PIN code and way to pay, not from the fastest and the slowest of all of them. It is the courier's own day and one spare day, by the store owner's word of 1 January 2027, and every page, email and order gives that same day. A parcel is late only once it has passed (ORD-2). Fixes: G60.
- **DEL-10** The courier is asked about the real weight of the bag. Fixes: G61.
- **DEL-11** Working days skip Sundays and the holidays on a list in the admin panel. The list holds 2027's holidays before the store opens. The admin panel warns when the list ends within 60 days. Fixes: G87.

## Pausing

- **DEL-12** The reopening day is a date field. A day that doesn't exist or has passed is refused, and the store isn't paused by that press. Fixes: G81.
- **DEL-13** One sentence says the pause everywhere, an open checkout included. It takes the announcement bar's place at the same height, so no page moves. Fixes: G86. Interface gap 254.

## Also open in the old store

These come from the old store's open GitHub issues, named at the end of each rule.

- **DEL-14** The store asks Shiprocket at most a set number of times a minute, and never repeats a refused "too many requests". Past that, the check acts as when the courier doesn't answer. Old issue 269.
- **DEL-15** When Shiprocket refuses the store's sign-in, shoppers can still pay online, and the store owner is told. Old issue 269.
- **DEL-16** Shiprocket's token can't be read in the admin panel, an export, a log or a backup. Old issue 269.
