# E-commerce Website – Bug Reports

**Project:** E-commerce Test Automation  
**Application:** LambdaTest E-commerce Playground  
**Application URL:** https://ecommerce-playground.lambdatest.io/

## Summary of Defects

| ID      | Title                                                                                       | Severity | Priority | Test Case       | Status |
| ------- | ------------------------------------------------------------------------------------------- | -------- | -------- | --------------- | ------ |
| BUG-001 | Login with empty fields shows wrong validation message                                      | Minor    | Medium   | TC-AUTH-004     | Open   |
| BUG-002 | Clicking the My Account icon logs the user out                                              | Critical | High     | —               | Open   |
| BUG-003 | Password reset confirmation shows raw key "text_success"                                    | Major    | High     | TC-AUTH-006     | Open   |
| BUG-004 | Header cart counter stays at 0 after adding a product                                       | Major    | High     | TC-CART-001     | Open   |
| BUG-005 | Every product is listed in every category                                                   | Major    | High     | TC-SEARCH-002   | Open   |
| BUG-006 | Cart line total is $2.00 short per extra unit when quantity > 1                             | Critical | High     | TC-CART-003     | Open   |
| BUG-007 | Password reset reveals whether an account exists for an email                               | Major    | High     | TC-AUTH-007     | Open   |
| BUG-008 | Header search "All Categories" dropdown does not open                                       | Minor    | Medium   | —               | Open   |
| BUG-009 | Checkout button stays enabled when cart has out-of-stock items                              | Minor    | Medium   | TC-CHECKOUT-005 | Open   |
| BUG-010 | Login from the Checkout page redirects to My Account, not back to Checkout                  | Major    | Medium   | TC-CHECKOUT-007 | Open   |
| BUG-011 | Checkout details form fails silently with a server error if saved while it is still loading | Major    | Medium   | —               | Open   |
| BUG-012 | Guest's postcode is pre-filled in the new shipping address form after logging in            | Minor    | Medium   | —               | Open   |
| BUG-013 | Cart page throws "$(...).observe is not a function" on every load                           | Trivial  | Low      | —               | Open   |

### Common Environment

Unless a report says otherwise, every defect was found in this environment:

- **Environment:** Public demo (production) – https://ecommerce-playground.lambdatest.io/
- **Version:** The application does not show a build number; reports refer to the date the defect was observed.
- **Browser:** Google Chrome (151.0.7922.174 )
- **OS:** macOS 14 (Sonoma)
- **Viewport:** 1440 × 900 (desktop)
- **Found by:** Cypress automated suite (`ui-tests`) and confirmed manually

---

## BUG-001: Login with empty email and password shows "No match" error instead of required-field validation

**Severity:** Minor  
**Priority:** Medium  
**Related Test Case:** TC-AUTH-004  
**Automated Test:** `cypress/e2e/login.cy.js` – "TC-AUTH-004 … [BUG-001]"

### Summary

When the user submits the login form with both the email and password fields empty, the application shows the generic credentials error "No match for E-Mail Address and/or Password" instead of telling the user that the fields are required.

### Preconditions

- User is logged out.

### Steps to Reproduce

1. Open https://ecommerce-playground.lambdatest.io/index.php?route=account/login.
2. Leave the **E-Mail Address** field empty.
3. Leave the **Password** field empty.
4. Click **Login**.

### Expected Result

- Login is not performed.
- A validation message is shown for each empty required field (for example, "E-Mail Address is required" and "Password is required").
- User stays on the Login page.

### Actual Result

- Login is not performed and the user stays on the Login page.
- The warning "No match for E-Mail Address and/or Password." is shown, as if wrong credentials had been entered.
- No required-field validation is shown.

### Version

Not exposed by the application. Observed on: Dec 07, 2026.

### Environment

See [Common Environment](#common-environment).

---

## BUG-002: Clicking the My Account icon logs the user out with "Invalid token session" warning

**Severity:** Critical  
**Priority:** High  
**Related Test Case:** — (found during exploratory testing)  
**Automated Test:** —

### Summary

A logged-in user who clicks the **My Account** icon in the header is logged out and sees the warning "Warning: Invalid token session. Please login again!" instead of being taken to their account page.

### Preconditions

- User has a registered account.

### Steps to Reproduce

1. Open https://ecommerce-playground.lambdatest.io/index.php?route=account/login.
2. Log in with valid credentials.
3. Confirm the **My Account** page opens.
4. Click the **My Account** icon in the header.

### Expected Result

- User stays logged in.
- The **My Account** page (or account dropdown) opens.

### Actual Result

- User is logged out.
- User is redirected to the Login page.
- The warning "Warning: Invalid token session. Please login again!" is displayed.

### Version

Not exposed by the application. Observed on: Dec 07, 2026.

### Environment

See [Common Environment](#common-environment).

---

## BUG-003: Password reset confirmation shows raw text "text_success" instead of a message

**Severity:** Major  
**Priority:** High  
**Related Test Case:** TC-AUTH-006  
**Automated Test:** `cypress/e2e/forgotten-password.cy.js` – "TC-AUTH-006 … [BUG-003]"

### Summary

After a password reset is requested for a registered email, the user is redirected to the Login page, where the success alert shows the untranslated language key "text_success" instead of a confirmation message.

### Preconditions

- User has a registered account.
- User is logged out.

### Steps to Reproduce

1. Open https://ecommerce-playground.lambdatest.io/index.php?route=account/login.
2. Click the **Forgotten Password** link.
3. Enter the registered email address.
4. Click **Continue**.

### Expected Result

- User is redirected to the Login page.
- The message "If an account exists for the email {email address}, you’ll receive a reset link within a few minutes." is displayed.

### Actual Result

- User is redirected to the Login page.
- The success alert shows the raw text **"text_success"**.

### Version

Not exposed by the application. Observed on: Dec 07, 2026.

### Environment

See [Common Environment](#common-environment).

---

## BUG-004: Header cart counter stays at 0 after a product is added to the cart

**Severity:** Major  
**Priority:** High  
**Related Test Case:** TC-CART-001  
**Automated Test:** `cypress/e2e/cart.cy.js` – "TC-CART-001b … [BUG-004]"

### Summary

After a product is added to the cart, the cart counter in the header still shows **0**, even though the cart page lists the product.

### Preconditions

- Shopping cart is empty.

### Steps to Reproduce

1. Open the iPhone product page: https://ecommerce-playground.lambdatest.io/index.php?route=product/product&product_id=40.
2. Set **Qty** to `2`.
3. Click **Add to Cart**.
4. Confirm the success alert is shown.
5. Open the shopping cart: https://ecommerce-playground.lambdatest.io/index.php?route=checkout/cart.
6. Look at the cart counter in the header.

### Expected Result

- The cart page lists iPhone with quantity 2.
- The header cart counter shows **2**.

### Actual Result

- The cart page lists iPhone with quantity 2.
- The header cart counter shows **0**.

### Version

Not exposed by the application. Observed on: Dec 07, 2026.

### Environment

See [Common Environment](#common-environment).

---

## BUG-005: Every product is listed in every category

**Severity:** Major  
**Priority:** High  
**Related Test Case:** TC-SEARCH-002  
**Automated Test:** `cypress/e2e/search.cy.js` – "TC-SEARCH-002b … should exclude products outside the selected category [BUG-005]"

### Summary

Every category contains the whole catalog. Each category page lists the same 75 products, so cameras, laptops, phones and monitors all appear under every category. Because of this, the category criterion on the search page cannot narrow the results either.

### Preconditions

- None.

### Steps to Reproduce

1. Open the **Cameras** category page: https://ecommerce-playground.lambdatest.io/index.php?route=product/category&path=33&limit=1000.
2. Note the product count and the products listed.
3. Open the **Software** category page: https://ecommerce-playground.lambdatest.io/index.php?route=product/category&path=17&limit=1000.
4. Compare it with the Cameras page.

### Expected Result

- **Cameras** lists only cameras (for example, **Canon EOS 5D**, **Nikon D300**).
- **Software** lists a different set of products from **Cameras**.

### Actual Result

- Both pages show "Showing 1 to 75 of 75 (1 Pages)" and list the same products.
- **Cameras** includes products such as **MacBook**, **iPhone** and **HP LP3065**.
- All 17 categories in the search page's category dropdown, subcategories included, behave the same way.

### Effect on Search

On the search page, `Canon` returns the same 8 products whichever category is selected, including **Phones & PDAs**. With this data that result is correct, because those products really are listed in every category. Whether the search itself applies the category criterion cannot be checked until the category data is fixed. The browser does send the selected category with the request (`category_id`, `sub_category=1`).

Each result's link also changes with the selected category: product 30 (**Canon EOS 5D**) is linked as `/canon-eos-5d`, `/smartphone` or `/camera`. All three open the same product.

### Version

Not exposed by the application. Observed on: Dec 07, 2026.

### Environment

See [Common Environment](#common-environment).

---

## BUG-006: Cart line total is $2.00 short per extra unit when quantity is greater than 1

**Severity:** Critical  
**Priority:** High  
**Related Test Case:** TC-CART-003  
**Automated Test:** `cypress/e2e/cart.cy.js` – "TC-CART-003 … [BUG-006]"

### Summary

When a cart item's quantity is set above 1, the line **Total** is $2.00 lower than unit price × quantity for every unit after the first. The cart grand **Total** is calculated correctly, so the line total and the grand total disagree.

### Preconditions

- Shopping cart contains 1 × iPhone.

### Steps to Reproduce

1. Open the iPhone product page: https://ecommerce-playground.lambdatest.io/index.php?route=product/product&product_id=40.
2. Add 1 × iPhone to the cart.
3. Open the shopping cart: https://ecommerce-playground.lambdatest.io/index.php?route=checkout/cart.
4. Change the iPhone quantity to `3`.
5. Click the **Update** button for that row.
6. Compare the line **Total** with **Unit Price** × 3, and with the cart **Total**.

### Expected Result

- The alert "You have modified your shopping cart!" is shown.
- Line total = unit price × 3.
- Cart total = unit price × 3.

### Actual Result

- The alert "You have modified your shopping cart!" is shown.
- Line total = unit price × 3 − **$4.00** ($2.00 short for each of the 2 extra units).
- Cart total = unit price × 3 (correct).

### Version

Not exposed by the application. Observed on: Dec 07, 2026.

### Environment

See [Common Environment](#common-environment).

---

## BUG-007: Password reset reveals whether an account exists for an email (account enumeration)

**Severity:** Major (security)  
**Priority:** High  
**Related Test Case:** TC-AUTH-007  
**Automated Test:** `cypress/e2e/forgotten-password.cy.js` – "TC-AUTH-007 … [BUG-007]"

### Summary

Requesting a password reset for an unregistered email shows "The E-Mail Address was not found in our records!", while a registered email gets a different response. Anyone can use this difference to find out which email addresses have accounts.

### Preconditions

- User is logged out.

### Steps to Reproduce

1. Open the Forgotten Password page: https://ecommerce-playground.lambdatest.io/index.php?route=account/forgotten.
2. Enter an email address that is not registered (for example, `not-registered-123@example.com`).
3. Click **Continue**.

### Expected Result

- No "not found" error is displayed.
- User is redirected to the Login page.
- The same message as for a registered email is displayed: "If an account exists for the email {email address}, you’ll receive a reset link within a few minutes."

### Actual Result

- User stays on the Forgotten Password page.
- The error "Warning: The E-Mail Address was not found in our records!" is displayed.

### Version

Not exposed by the application. Observed on: Dec 07, 2026.

### Environment

See [Common Environment](#common-environment).

---

## BUG-008: "All Categories" dropdown in the header search bar does not open

**Severity:** Minor  
**Priority:** Medium  
**Related Test Case:** — (found during exploratory testing)  
**Automated Test:** —

### Summary

The **All Categories** dropdown next to the search input in the header does not work: clicking it does not open the list of categories, so the user cannot limit a header search to a category. The category filter is only available on the separate search page.

### Preconditions

- None.

### Steps to Reproduce

1. Open the home page: https://ecommerce-playground.lambdatest.io/.
2. In the header search bar, click the **All Categories** dropdown to the left of the search input.

### Expected Result

- A list of product categories opens.
- The selected category replaces "All Categories" on the dropdown.
- A search run from the header returns only products in the selected category.

### Actual Result

- The list of categories does not open.
- The dropdown keeps showing "All Categories", and a category cannot be selected.

### Workaround

Use the category filter on the search page: https://ecommerce-playground.lambdatest.io/index.php?route=product/search.

### Version

Not exposed by the application. Observed on: Dec 07, 2026.

### Environment

See [Common Environment](#common-environment).

---

## BUG-009: Checkout button stays enabled when the cart has products that are not in stock

**Severity:** Minor  
**Priority:** Medium  
**Related Test Case:** TC-CHECKOUT-005  
**Automated Test:** `cypress/e2e/checkout.cy.js` – "TC-CHECKOUT-005 … [BUG-009]"

### Summary

When the cart holds more of a product than is in stock, the cart shows the warning "Products marked with \*\*\* are not available in the desired quantity or not in stock!", but the **Checkout** button stays enabled. Clicking it only reloads the cart, so the user gets no sign beforehand that checkout is not possible.

### Preconditions

- Shopping cart is empty.

### Steps to Reproduce

1. Open the iPhone product page: https://ecommerce-playground.lambdatest.io/index.php?route=product/product&product_id=40.
2. Set **Qty** to `9999`.
3. Click **Add to Cart**.
4. Open the shopping cart: https://ecommerce-playground.lambdatest.io/index.php?route=checkout/cart.
5. Look at the **Checkout** button, then click it.

### Expected Result

- The cart shows the out-of-stock warning and marks the iPhone row with \*\*\*.
- The **Checkout** button is disabled and cannot be clicked.

### Actual Result

- The cart shows the out-of-stock warning and marks the iPhone row with \*\*\*.
- The **Checkout** button is enabled. Clicking it redirects back to the shopping cart (the order cannot be placed, so the block itself works).

### Version

Not exposed by the application. Observed on: Dec 07, 2026.

### Environment

See [Common Environment](#common-environment).

---

## BUG-010: Logging in from the Checkout page redirects to My Account instead of back to Checkout

**Severity:** Major  
**Priority:** Medium  
**Related Test Case:** TC-CHECKOUT-007 (first found during exploratory testing)  
**Automated Test:** `cypress/e2e/checkout.cy.js` – "TC-CHECKOUT-007 … [BUG-010]"

### Summary

When a logged-out user with items in the cart starts checkout and logs in from the Checkout page, they are taken to the **My Account** page after logging in instead of back to the Checkout page. They have to find their way back to checkout on their own, which breaks the purchase flow.

### Preconditions

- User has a registered account.
- User is logged out.
- Shopping cart contains at least one product.

### Steps to Reproduce

1. Open the shopping cart: https://ecommerce-playground.lambdatest.io/index.php?route=checkout/cart.
2. Click **Checkout**.
3. Confirm the Checkout page opens (`route=checkout/checkout`).
4. On the Checkout page, in the text "If you already have an account with us, please login at the login page.", click the **login page** link.
5. Confirm the Login page opens (`route=account/login`).
6. Enter valid credentials and click **Login**.

### Expected Result

- User is logged in.
- User is redirected back to the Checkout page (`route=checkout/checkout`), with the cart contents kept, so the order can be finished.

### Actual Result

- User is logged in.
- User is redirected to the **My Account** page (`route=account/account`) instead of the Checkout page.

### Workaround

Open the cart again and click **Checkout**, or go straight to https://ecommerce-playground.lambdatest.io/index.php?route=checkout/checkout.

### Version

Not exposed by the application. Observed on: Dec 07, 2026.

### Environment

See [Common Environment](#common-environment).

---

## BUG-011: Checkout details form fails silently with a server error if saved while it is still loading

**Severity:** Major  
**Priority:** Medium  
**Related Test Case:** — (found while automating TC-CHECKOUT-002)  
**Automated Test:** — (the Cypress suite waits for the form to finish loading, so it does not hit this)

### Summary

Right after the Checkout page opens, it reloads the custom fields for the customer group (`GET index.php?route=account/custom_field&customer_group_id=1`). While that request is running, the hidden **Customer Group** field is disabled, so it is left out of the form data. If the user clicks **Continue** in that moment, the save request (`POST index.php?route=checkout/register.save`) is sent without `customer_group_id`, and the server answers with a PHP error page instead of JSON:

```
Error: Array callback must have exactly two elements
File: /var/www/html/oc/catalog/controller/checkout/register.php
Line: 252
```

The page cannot read that answer, so nothing happens: no validation messages, no success message, no error. The user does not know whether their details were saved or why checkout does not go on. The response also exposes the server's file paths and a backtrace.

### Preconditions

- User is logged out.
- Shopping cart contains at least one product that needs shipping (e.g. iPhone).

### Steps to Reproduce

The window is short on a fast connection, so slow the network down to make it reliable:

1. Open browser DevTools → **Network** and set throttling to **Slow 3G** (or block `route=account/custom_field` with request blocking).
2. Open the shopping cart: https://ecommerce-playground.lambdatest.io/index.php?route=checkout/cart.
3. Click **Checkout**.
4. As soon as the form appears, while the `account/custom_field` request is still pending, select **Guest Checkout** and click **Continue** (with the form empty or filled in).
5. Look at the page and at the `checkout/register.save` response in the Network tab.

### Expected Result

- The form is saved, or validation messages are shown for invalid fields (e.g. "First Name must be between 1 and 32 characters!").
- If the customer group is missing, the server answers with a normal JSON validation error, not a PHP error.
- The **Continue** button cannot submit the form before the page has finished loading.

### Actual Result

- The `checkout/register.save` request has no `customer_group_id` in its body.
- The server answers with the PHP error page shown above (`Content-Type: text/html`, with file paths and a backtrace).
- Nothing changes on the page: no validation messages, no alert. The error is only written to the browser console.

### Notes

- The same error can be reproduced without the UI by sending the save request without `customer_group_id`, e.g. `account=0&firstname=&lastname=&email=&shipping_address_1=&shipping_city=&shipping_postcode=&shipping_country_id=222&shipping_zone_id=`. With `customer_group_id=1` added, the server returns the expected JSON validation errors.
- Automated tests ran into this as an intermittent failure of TC-CHECKOUT-002 (`response.body.error` missing).

### Version

Not exposed by the application. Observed on: Dec 08, 2026.

### Environment

See [Common Environment](#common-environment).

---

## BUG-012: Postcode entered as a guest is pre-filled in the new shipping address form after logging in

**Severity:** Minor  
**Priority:** Medium  
**Related Test Case:** — (found during exploratory testing)  
**Automated Test:** —

### Summary

If a visitor saves their details as a guest at checkout and then logs in, the Checkout page offers the customer's own details and a **Shipping Address** choice. When the customer selects **I want to use a new address**, the **Post Code** field already contains the postcode typed as a guest. All other address fields (name, address, city, region) are empty. The customer can easily miss the leftover postcode and send the order with the wrong one. On a shared computer it also shows the previous guest's postcode to whoever logs in next.

### Preconditions

- User has a registered account.
- User is logged out.
- Shopping cart contains at least one product that needs shipping (e.g. iPhone).

### Steps to Reproduce

1. Open the shopping cart: https://ecommerce-playground.lambdatest.io/index.php?route=checkout/cart.
2. Click **Checkout**.
3. Select **Guest Checkout**.
4. Fill in the form with valid data, using a postcode the account does not use (e.g. First Name `Guesty`, Last Name `McGuest`, E-Mail `guest-repro-123@example.com`, Address 1 `99 Guest Road`, City `Guestville`, Post Code `GU99 9ZZ`, Country `United Kingdom`, Region `Greater London`).
5. Click **Continue** and confirm "Your guest account information has been saved!" is shown.
6. Open the Login page: https://ecommerce-playground.lambdatest.io/index.php?route=account/login, and log in with valid credentials.
7. Open the Checkout page: https://ecommerce-playground.lambdatest.io/index.php?route=checkout/checkout.
8. Under **Shipping Address**, select **I want to use a new address**.

### Expected Result

- The new address form is empty: none of the guest details are carried into the logged-in customer's checkout.
- (Or, if the guest details are meant to be kept, every guest address field is filled in, not just one.)

### Actual Result

- **Post Code** shows `GU99 9ZZ`, the value entered as a guest.
- First Name, Last Name, Company, Address 1, Address 2, City and Region / State are empty.
- Country shows United Kingdom (the store default, so it cannot be told whether it was carried over).

### Notes

- The value comes from the server session, not the browser: if the guest form is filled in but **Continue** is not clicked (steps 4 → 6), the Post Code field is empty after logging in.
- The postcode is already in the field before step 8, while the new address form is still hidden.

### Version

Not exposed by the application. Observed on: Dec 09, 2026.

### Environment

See [Common Environment](#common-environment). Reproduced with Cypress 16.5.0 (Electron 43).

---

## BUG-013: Cart page throws "$(...).observe is not a function" on every load

**Severity:** Trivial  
**Priority:** Low  
**Related Test Case:** — (found while automating the cart tests)  
**Automated Test:** — (the suite ignores this one error in `cypress/support/e2e.js` until this bug is fixed)

### Summary

Every time the Shopping Cart page loads, its inline script throws an uncaught JavaScript error, because it calls `.observe()` on a jQuery object and jQuery has no such method:

```js
$("#shopping-cart").observe(function (e) {
  $("#cart").load("index.php?route=common/cart.info&language=en-gb");
});
```

The script stops at this line, so the code after it never runs either: the `$('#cart').on('submit', 'form', ...)` handler that reloads the cart list is never registered.

### Preconditions

- None (the error is thrown whether the cart is empty or not).

### Steps to Reproduce

1. Open browser DevTools → **Console**.
2. Open the shopping cart: https://ecommerce-playground.lambdatest.io/index.php?route=checkout/cart.
3. Look at the console.

### Expected Result

- The page loads with no JavaScript errors in the console.

### Actual Result

- The console shows `Uncaught TypeError: $(...).observe is not a function`.

### Notes

- Users cannot see any effect today. Both pieces of code that are lost target a `#cart` element that the cart page does not have, and the **Update** and **Remove** handlers are registered before the failing line, so they still work.
- This is not the cause of BUG-004 (header cart counter stays at 0): the code that is lost never touches the header counter.
- If the page ever gets a `#cart` element, the header mini-cart would stop refreshing and the submit handler would be missing, so the error would start to affect users.
- Fix: remove the dead code, or replace `.observe()` with a real `MutationObserver` on `#shopping-cart`.

### Version

Not exposed by the application. Observed on: Dec 09, 2026.

### Environment

See [Common Environment](#common-environment).
