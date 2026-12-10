# E-commerce Website – Test Cases

**Project:** E-commerce Test Automation  
**Application:** LambdaTest E-commerce Playground

## 1. Authentication

### TC-AUTH-001: Login with valid credentials

**Priority:** Critical  
**Type:** Positive

**Preconditions:**

- User has an existing registered account.
- User is logged out.

**Test Steps:**

1. Open the e-commerce website.
2. Navigate to the Login page.
3. Enter a valid email address.
4. Enter a valid password.
5. Click the Login button.

**Expected Result:**

- User is successfully authenticated.
- User is redirected to the account page.
- Account-related navigation options are available.

### TC-AUTH-002: Login with invalid password

**Priority:** High  
**Type:** Negative

**Preconditions:**

- User has an existing registered account.
- User is logged out.

**Test Steps:**

1. Navigate to the Login page.
2. Enter a registered email address.
3. Enter an incorrect password.
4. Click Login.

**Expected Result:**

- Authentication is unsuccessful.
- An appropriate error message is displayed.
- User remains on the Login page.

### TC-AUTH-003: Login with invalid email

**Priority:** High  
**Type:** Negative

**Test Steps:**

1. Navigate to the Login page.
2. Enter an unregistered email address.
3. Enter a password.
4. Click Login.

**Expected Result:**

- Authentication is unsuccessful.
- An appropriate error message is displayed.

### TC-AUTH-004: Login with empty mandatory fields

**Priority:** Medium  
**Type:** Negative

**Test Steps:**

1. Navigate to the Login page.
2. Leave email and password empty.
3. Click Login.

**Expected Result:**

- Login is unsuccessful.
- Appropriate validation feedback is displayed.

### TC-AUTH-005: Logout successfully

**Priority:** High  
**Type:** Positive

**Preconditions:**

- User is authenticated.

**Test Steps:**

1. Navigate to the account area.
2. Click Logout.

**Expected Result:**

- User is logged out successfully.
- User is redirected to an appropriate page.
- Authenticated account functionality is no longer accessible without logging in again.

### TC-AUTH-006: Request a password reset with a registered email

**Priority:** High  
**Type:** Positive

**Preconditions:**

- User has an existing registered account.
- User is logged out.

**Test Steps:**

1. Navigate to the Login page.
2. Click the "Forgotten Password" link.
3. Enter the registered email address.
4. Click Continue.

**Expected Result:**

- The Forgot Your Password? page opens from the Login page link.
- After submitting, the user is redirected to the Login page.
- The message "If an account exists for the email {email address}, you’ll receive a reset link within a few minutes." is displayed.

**Note:** Each run sends a real reset email to the test account's inbox.

### TC-AUTH-007: Request a password reset with an unregistered email

**Priority:** High  
**Type:** Negative

**Preconditions:**

- User is logged out.

**Test Steps:**

1. Navigate to the Forgot Your Password? page.
2. Enter an email address that is not registered.
3. Click Continue.

**Expected Result:**

- The response does not reveal whether an account exists for the email.
- No "not found" error is displayed.
- User is redirected to the Login page, and the same message as for a registered email is displayed: "If an account exists for the email {email address}, you’ll receive a reset link within a few minutes."

---

## 2. Product Search

### TC-SEARCH-001: Search products by product name

**Priority:** Critical  
**Type:** Positive

**Test Steps:**

1. Open the homepage.
2. Enter an existing product name in the search field.
3. Click Search.

**Expected Result:**

- Search results are displayed.
- Results contain products matching the search term.
- Product names and prices are displayed correctly.

### TC-SEARCH-002: Search products by category

**Priority:** High  
**Type:** Positive

**Test Steps:**

1. Open the search page (`index.php?route=product/search`). The header's category selector does not open (BUG-008).
2. Enter the search term `Canon`.
3. Select the category **Cameras** and check **Search in subcategories**.
4. Execute the search.

**Expected Result:**

- The search request carries the term and the selected category (`search=Canon`, `category_id=33`, `sub_category=1`).
- The selected category stays selected after the results load.
- Search results are restricted to the selected category: a term with no products in the category (`Canon` in **Phones & PDAs**) shows "There is no product that matches the search criteria."

**Note:** The category filter runs on the server, so the automated check of the request covers only the UI's part. The last result currently fails because every product is listed in every category (BUG-005). The server-side filter cannot be verified on the public demo until that is fixed.

### TC-SEARCH-003: Search products by text in their descriptions

**Priority:** High  
**Type:** Positive

**Test Steps:**

1. Open the search page (`index.php?route=product/search`).
2. Enter the phrase `multi-touch`, which appears in product descriptions but not in product names.
3. Leave **Search in product descriptions** unchecked and execute the search.
4. Check **Search in product descriptions** and execute the search again.
5. Open each result's product page and read its full description.

**Expected Result:**

- Without the option, "There is no product that matches the search criteria." is displayed.
- With the option, the search request carries `description=1`, the checkbox stays checked, and at least one product is returned.
- Every returned product's full description contains the phrase.

**Note:** The search page offers no price filter; its criteria are the search term, the category and **Search in product descriptions**. This case covers the description criterion instead. Result cards show only a shortened description, so the full description is checked on each product page.

### TC-SEARCH-004: Search for a nonexistent product

**Priority:** Medium  
**Type:** Negative

**Test Steps:**

1. Open the homepage.
2. Enter a product name that does not exist.
3. Execute the search.

**Expected Result:**

- No matching products are displayed.
- An appropriate no-results message or empty state is presented.

### TC-SEARCH-005: Search with empty search input

**Priority:** Medium  
**Type:** Negative

**Test Steps:**

1. Open the homepage.
2. Leave the search field empty.
3. Click Search.

**Expected Result:**

- The application handles the empty search consistently.
- No unexpected error or broken page is displayed.

---

## 3. Shopping Cart

### TC-CART-001: Add a product to the shopping cart

**Priority:** Critical  
**Type:** Positive

**Test Steps:**

1. Open the product listing page.
2. Select an available product.
3. Click Add to Cart.
4. Navigate to the shopping cart.

**Expected Result:**

- The product is successfully added.
- The correct product name is displayed in the cart.
- The product price and quantity are correct.
- The cart counter is updated.

### TC-CART-002: Add multiple products to the shopping cart

**Priority:** High  
**Type:** Positive

**Test Steps:**

1. Select a first product and add it to the cart.
2. Navigate back to the product listing.
3. Select a different product.
4. Add it to the cart.
5. Open the shopping cart.

**Expected Result:**

- Both products are displayed in the cart.
- Product details and individual prices are correct.
- Cart subtotal reflects both products.

### TC-CART-003: Update product quantity

**Priority:** High  
**Type:** Positive

**Preconditions:**

- Shopping cart contains at least one product.

**Test Steps:**

1. Open the shopping cart.
2. Change the quantity of an existing product.
3. Update the cart if required.

**Expected Result:**

- Product quantity is updated.
- Line subtotal is recalculated correctly.
- Cart total is updated accordingly.

### TC-CART-004: Remove a product from the cart

**Priority:** High  
**Type:** Positive

**Preconditions:**

- Shopping cart contains at least one product.

**Test Steps:**

1. Open the shopping cart.
2. Remove a product.
3. Review the updated cart.

**Expected Result:**

- The selected product is removed.
- Cart contents and totals are updated.
- Empty-cart messaging is displayed if no products remain.

### TC-CART-005: Verify cart persistence after page refresh

**Priority:** Medium  
**Type:** Positive

**Preconditions:**

- Shopping cart contains at least one product.

**Test Steps:**

1. Open the shopping cart.
2. Refresh the browser page.
3. Review the cart contents.

**Expected Result:**

- Previously added products remain in the cart, according to the application's cart persistence behavior.

### TC-CART-006: Verify a logged-in user's cart persists across sessions

**Priority:** High  
**Type:** Positive

**Preconditions:**

- User has a registered account with an empty shopping cart.

**Test Steps:**

1. Log in.
2. Add a product to the cart with quantity 2.
3. Log out and close the browser session (clear cookies).
4. Log in again.
5. Open the shopping cart.

**Expected Result:**

- The product is still in the cart with quantity 2.

### TC-CART-007: Merge the guest cart into the account cart on login

**Priority:** Medium  
**Type:** Positive

**Preconditions:**

- User has a registered account whose cart contains one product (e.g. iPhone).
- User is logged out, in a new browser session.

**Test Steps:**

1. As a guest, add a different product (e.g. iPod Nano) to the cart.
2. Log in.
3. Open the shopping cart.

**Expected Result:**

- The cart contains both the account's product and the product added as a guest.

### TC-CART-008: Add a product with a custom quantity from the product page

**Priority:** High  
**Type:** Positive

**Preconditions:**

- Shopping cart is empty.

**Test Steps:**

1. Open a product page (e.g. iPhone).
2. Change the quantity to 3.
3. Click "Add to Cart".
4. Open the shopping cart.

**Expected Result:**

- A success message confirms the product was added.
- The cart contains one line for the product, with quantity 3.
- The unit price in the cart matches the price shown on the product page.
- The cart total equals the unit price × 3.

### TC-CART-009: Add a quantity above the available stock

**Priority:** High  
**Type:** Negative

**Preconditions:**

- Shopping cart is empty.
- The store does not allow checkout of out-of-stock products ("Stock Checkout" is off).

**Test Steps:**

1. Open a product page (e.g. iPhone).
2. Change the quantity to more than the available stock (e.g. 9999).
3. Click "Add to Cart".
4. Open the shopping cart.
5. Click "Checkout".

**Expected Result:**

- The product is added to the cart with the requested quantity.
- The cart shows the warning "Products marked with *** are not available in the desired quantity or not in stock!".
- The product's row is marked with a red ***.
- Checkout is blocked: the user is returned to the shopping cart.

---

## 4. Checkout

### TC-CHECKOUT-001: Complete checkout with valid information

**Priority:** Critical  
**Type:** Positive

**Preconditions:**

- User is authenticated or the application supports guest checkout.
- Shopping cart contains an available product.

**Test Steps:**

1. Navigate to the shopping cart.
2. Proceed to checkout.
3. Enter valid billing information.
4. Enter shipping information if required.
5. Select an available shipping method.
6. Select an available payment method.
7. Review the order summary.
8. Accept the required terms and conditions.
9. Confirm the order.

**Expected Result:**

- The order is successfully submitted.
- An order confirmation message or page is displayed.
- The order summary contains the correct products, quantities, and prices.

### TC-CHECKOUT-002: Checkout with missing mandatory information

**Priority:** High  
**Type:** Negative

**Test Steps:**

1. Add a product to the shopping cart.
2. Proceed to checkout.
3. Leave one or more mandatory fields empty.
4. Attempt to continue.

**Expected Result:**

- Checkout cannot proceed until required information is provided.
- Appropriate validation messages are displayed.
- Invalid or incomplete information is not accepted.

### TC-CHECKOUT-003: Verify order summary before confirmation

**Priority:** Critical  
**Type:** Positive

**Preconditions:**

- Shopping cart contains one or more products.
- User has reached the order review stage.

**Test Steps:**

1. Review the order summary.
2. Verify product names.
3. Verify quantities.
4. Verify individual prices.
5. Verify subtotal and final total.

**Expected Result:**

- All order details match the shopping cart.
- Calculated totals are correct.
- No unexpected products or charges are displayed.

### TC-CHECKOUT-004: Verify order confirmation

**Priority:** Critical  
**Type:** Positive

**Preconditions:**

- An order has been successfully submitted.

**Test Steps:**

1. Complete the checkout process.
2. Open or review the order confirmation page.
3. Verify the confirmation message.
4. Verify the order details.

**Expected Result:**

- An order confirmation is displayed.
- An order reference is provided if supported.
- Confirmed order details match the submitted order.

### TC-CHECKOUT-005: Checkout button is disabled when the cart has products that are not in stock

**Priority:** Medium  
**Type:** Negative

**Preconditions:**

- Shopping cart contains a product in a quantity above the available stock (e.g. iPhone × 9999).

**Test Steps:**

1. Open the shopping cart.
2. Look at the "Checkout" button.

**Expected Result:**

- The cart shows the warning "Products marked with *** are not available in the desired quantity or not in stock!".
- The "Checkout" button is disabled.

### TC-CHECKOUT-006: Complete checkout as an existing (logged-in) customer

**Priority:** Critical  
**Type:** Positive

**Preconditions:**

- User is logged in with a registered account that has at least one saved address.
- Shopping cart contains an available product that needs shipping (e.g. iPhone).

**Test Steps:**

1. Navigate to the shopping cart and click "Checkout".
2. Check the personal details section.
3. Under "Shipping Address", keep "I want to use an existing address" and select a saved address.
4. Select an available shipping method.
5. Select an available payment method.
6. Confirm the order.

**Expected Result:**

- The Guest Checkout / Register Account form is not shown; the account's name and e-mail are shown instead.
- Choosing the saved address shows "Success: You have changed shipping address!".
- The order is placed and the "Your order has been placed!" page is displayed.

### TC-CHECKOUT-007: Logging in from the Checkout page returns the user to Checkout

**Priority:** High  
**Type:** Positive

**Preconditions:**

- User has a registered account and is logged out.
- Shopping cart contains an available product.

**Test Steps:**

1. Open the Checkout page.
2. Click the "login page" link in "If you already have an account with us, please login at the login page.".
3. Enter valid credentials and click "Login".

**Expected Result:**

- User is logged in and taken back to the Checkout page.
- The account's details are shown and the cart contents are kept in the order summary.

**Known defect:** BUG-010 (user is taken to My Account instead).

### TC-CHECKOUT-008: Register a new account during checkout

**Priority:** Critical  
**Type:** Positive

**Preconditions:**

- User is logged out.
- Shopping cart contains an available product that needs shipping.

**Test Steps:**

1. Navigate to the shopping cart and click "Checkout".
2. Keep "Register Account" selected (the default).
3. Enter valid personal details, a shipping address, a new e-mail and a password.
4. Turn on "I have read and agree to the Privacy Policy".
5. Click "Continue".
6. Select an available shipping method and payment method.
7. Confirm the order.
8. Log out, then log in with the new e-mail and password.

**Expected Result:**

- "Success: Your account has been created!" is shown and the account fields (account type, password, Privacy Policy) are locked.
- The order is placed and the "Your order has been placed!" page is displayed.
- The new account can log in with the password chosen at checkout.

### TC-CHECKOUT-009: Register during checkout without a password or Privacy Policy consent

**Priority:** High  
**Type:** Negative

**Preconditions:**

- User is logged out.
- Shopping cart contains an available product.

**Test Steps:**

1. Open the Checkout page and keep "Register Account" selected.
2. Fill in valid personal details and shipping address with a new e-mail.
3. Leave the password empty and the Privacy Policy toggle off.
4. Click "Continue".

**Expected Result:**

- The password field shows "Password must be between 6 and 40 characters!".
- The warning "Warning: You must agree to the Privacy Policy!" is shown.
- No account is created and the order cannot be confirmed.

### TC-CHECKOUT-010: Register during checkout with an e-mail that is already registered

**Priority:** Medium  
**Type:** Negative

**Preconditions:**

- User is logged out.
- An account already exists for the e-mail used.
- Shopping cart contains an available product.

**Test Steps:**

1. Open the Checkout page and keep "Register Account" selected.
2. Fill in valid details using the already registered e-mail, a password, and turn on the Privacy Policy toggle.
3. Click "Continue".

**Expected Result:**

- The warning "Warning: E-Mail Address is already registered!" is shown.
- No account is created: the form stays editable and the order cannot be confirmed.

### TC-CHECKOUT-011: Choose between several saved addresses at checkout

**Priority:** High  
**Type:** Positive

**Preconditions:**

- User is logged in with an account that has at least two saved addresses.
- Shopping cart contains an available product that needs shipping.

**Test Steps:**

1. Navigate to the shopping cart and click "Checkout".
2. Under "Shipping Address", keep "I want to use an existing address" and open the address list.
3. Select a saved address other than the one currently selected.
4. Reload the page.
5. Select an available shipping method and payment method.
6. Confirm the order.

**Expected Result:**

- "I want to use an existing address" is selected and every saved address is listed.
- Choosing an address shows "Success: You have changed shipping address!".
- After the reload the chosen address is still selected.
- The order is placed and the "Your order has been placed!" page is displayed.

### TC-CHECKOUT-012: Add a new shipping address at checkout

**Priority:** High  
**Type:** Positive

**Preconditions:**

- User is logged in with an account that has at least one saved address.
- Shopping cart contains an available product that needs shipping.

**Test Steps:**

1. Navigate to the shopping cart and click "Checkout".
2. Under "Shipping Address", select "I want to use a new address".
3. Enter a valid first name, last name, address, city, post code, country and region.
4. Click "Continue".
5. Reload the page.
6. Select an available shipping method and payment method.
7. Confirm the order.

**Expected Result:**

- "Success: You have changed shipping address!" is shown.
- The form switches back to "I want to use an existing address", the new address is added to the list and selected.
- After the reload the new address is still listed and selected (it is saved to the account).
- The order is placed and the "Your order has been placed!" page is displayed.

### TC-CHECKOUT-013: Edit links next to the customer's name and e-mail open Edit Information

**Priority:** Medium  
**Type:** Positive

**Preconditions:**

- User is logged in.
- Shopping cart contains an available product.

**Test Steps:**

1. Navigate to the shopping cart and click "Checkout".
2. Click "Edit" next to the customer's name.
3. Go back to Checkout and click "Edit" next to the customer's e-mail.

**Expected Result:**

- Each link opens My Account > Edit Information ("My Account Information") without logging the user out.
- The form shows the same name and e-mail as the Checkout page.

---

## 5. Test Execution Summary

| Test Suite     | Test Cases |
| -------------- | ---------: |
| Authentication |          7 |
| Product Search |          5 |
| Shopping Cart  |          9 |
| Checkout       |         13 |
| **Total**      |     **34** |

### Latest Run Results

Latest full run: **9 December 2026**, all 5 specs, run locally with `npm test`. The 34 test cases are covered by 35 automated tests: TC-CART-001 and TC-SEARCH-002 each have two tests (suffixed `a` and `b` in the test titles, e.g. TC-CART-001a), and TC-CHECKOUT-001 and TC-CHECKOUT-004 share one.

| Specs | Tests | Passed | Failed | Pass rate | Duration |
| ----- | ----- | ------ | ------ | --------- | -------- |
| 5     | 35    | 27     | 8      | 77%       | 3m 50s   |

All 8 failures are expected: each test is tagged `@known-bug` and checks for a defect that is still open in the application. None of them is a fault in the tests.

| Test case       | Failing check                                              | Defect  |
| --------------- | ---------------------------------------------------------- | ------- |
| TC-AUTH-004     | Required-field validation when login credentials are empty | BUG-001 |
| TC-AUTH-006     | Reset link is sent for a registered email                  | BUG-003 |
| TC-CART-001b    | Header cart counter updates after adding a product         | BUG-004 |
| TC-SEARCH-002b  | Search excludes products outside the selected category     | BUG-005 |
| TC-CART-003     | Totals are recalculated when the quantity is updated       | BUG-006 |
| TC-AUTH-007     | Password reset does not reveal whether an account exists   | BUG-007 |
| TC-CHECKOUT-005 | Checkout button is disabled when a product is not in stock | BUG-009 |
| TC-CHECKOUT-007 | Logging in from checkout returns the customer to checkout  | BUG-010 |

Details of each defect are in the [bug reports](bug-reports.md). To run only these tests: `npm run cy:run:known-bugs`.

**Full report:** [ui-test-report.html](../reports/ui-test-report.html). GitLab shows HTML files as source code, so download the file (**Download** button on the file page) and open it in a browser. The report is a single self-contained file that includes the screenshot of each failure.
