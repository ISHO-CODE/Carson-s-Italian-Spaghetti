# Carson's Italian Spaghetti
DCOMP 204 Web Design – Final Project (HTML5, CSS3, JavaScript)

## Pages
Home, About, Menu, Order Online, Reviews, Reservations, Contact

## JavaScript features
1. Menu tabs (Starters, Mains, Desserts, Drinks) with three drink groups
2. Live menu search and price sorting
3. "My Order" list with running total, carried into the reservation form
4. Customer reviews with star rating, average score, rating bars and filter
5. Validation on the reservation, contact and review forms
6. Online ordering: basket, delivery fee by area, free-delivery and minimum-order rules, delivery times that follow opening hours, validated order form
7. Live "Open now / Closed" status, mobile navigation, back-to-top button

## Photos
Menu photos are saved in `images/menu/` (also used on Home and About). All 97 items have a photo.
To change any picture, replace the file and keep the same name (landscape JPG, about 800 x 512).

The photos were collected from the web. Before publishing, check each one may be used and credit its source.
Replace watermarked pictures unless you have the owner's permission.

## Team
Six chefs, each with a specialty dish, on the About page: a group photo (`images/chef-team.jpg`)
and one portrait each (`images/chef-<first name>.jpg`).

## Prices
Estimates in new leones (NLe) for a mid-range restaurant, set with about NLe 23 = US$1 and
17.08% annual inflation (September 2026) in mind. Edit them in `js/menu-data.js`.
The three Home page prices are written in `index.html`.

## Run and deploy (Netlify)
Open `index.html` to run it locally. To put it online:
1. Go to https://app.netlify.com/drop and drag this folder (or its zip) onto the page.
2. Sign up or log in to claim the site, so it stays in your account.
3. To update, drag the new folder into the project's "Production deploys" area.

## Contact and reservation emails (Formspree)
1. Sign up at https://formspree.io with the Gmail address that should receive the messages.
2. Create three forms, "Contact", "Reservations" and "Orders", and copy each form ID.
3. In `js/main.js`, replace `YOUR_CONTACT_ID`, `YOUR_RESERVATION_ID` and `YOUR_ORDER_ID` with those IDs.
4. Deploy again, submit each form once and check the inbox (and Spam folder).

Until the IDs are added, the forms offer an email link instead. The free plan allows 50 submissions a month.

## Limits
This is a front-end project. Reviews and orders are saved only in the visitor's own browser.
Contact and reservation details are sent through Formspree. A reservation is a request until the restaurant confirms it.

## Online ordering (Order Online page)
Customers fill a basket, choose a delivery area and time, and send the order. The restaurant receives it by email through Formspree and phones the customer to confirm. No online payment is taken: payment is cash or mobile money on delivery.
Delivery areas, fees, the minimum order (NLe 150) and the free-delivery amount (NLe 1,200) are estimates. Change them at the top of `js/order.js`.

## Testing (automated, Chromium, 30 Nov 2026)
| Test | Expected | Result |
|---|---|---|
| Online order (basket, fees, minimum, age check, times, send) | Totals correct; errors for bad input; order sent with all details (simulated Formspree) | Pass |
| Forms (contact, reservation) | Errors for bad input; data sent on good input (simulated Formspree) | Pass |
| Form sending fails | Error message with an email link | Pass |
| Review form | Errors for bad input, success for good input | Pass |
| Navigation | Internal links point to existing pages | Pass |
| Mobile (360 px) | Menu button opens navigation | Pass |
| Responsiveness (360, 768, 1280 px) | No sideways scrolling | Pass |
| Menu tabs and search | Correct items shown | Pass |
| Menu photo files | All 97 menu cards load an image | Pass |
| Live Formspree emails, other browsers, real phone | Work correctly | To be tested by the group |
