# E-commerce Website – Test Plan

**Project:** E-commerce Test Automation  
**Application:** LambdaTest E-commerce Playground  
**Application URL:** https://ecommerce-playground.lambdatest.io/  
**Test Framework:** Cypress  
**Programming Language:** JavaScript  
**Test Type:** Functional UI / End-to-End Testing

## 1. Objective

The objective of this project is to validate the critical functionalities of an e-commerce application through manual testing and automated end-to-end testing.

The testing process will focus on ensuring that users can authenticate, find products, manage their shopping cart, and complete the checkout process successfully.

The project will also demonstrate the implementation of a maintainable Cypress automation framework, test reporting, defect documentation, and continuous integration.

## 2. Scope of Testing

### 2.1 In Scope

**User Authentication**

- Login using valid credentials.
- Login using invalid credentials.
- Validation of mandatory fields.
- Logout functionality.

**Product Search**

- Search products by product name.
- Search products by category.
- Search products by text in their descriptions.
- Verify relevant search results.
- Verify behavior when no products match the search criteria.

**Shopping Cart**

- Add products to the shopping cart.
- Add multiple products.
- Update product quantities.
- Remove products from the cart.
- Verify product prices and cart totals.

**Checkout**

- Proceed to checkout with products in the cart.
- Enter billing and delivery information.
- Validate mandatory checkout fields.
- Verify order summary.
- Complete the order using an available non-real-payment flow.
- Verify order confirmation.

### 2.2 Out of Scope

- Real financial transactions.
- Third-party payment gateway certification.
- Load and stress testing.
- Security penetration testing.
- Backend unit testing.
- Testing third-party services outside the application's control.

## 3. Test Approach

Testing will be performed using a combination of manual exploratory testing and automated functional testing.

The following approach will be used:

1. Review the application and identify critical user journeys.
2. Prepare test scenarios and detailed test cases.
3. Execute exploratory testing to understand actual application behavior.
4. Identify and document defects.
5. Automate suitable functional test cases using Cypress.
6. Execute automated tests independently and as a complete suite.
7. Generate HTML execution reports.
8. Integrate the test suite into GitHub Actions CI.

The automation framework will use the Page Object Model to separate test logic from page-specific interactions.

## 4. Test Environment

| Component             | Configuration                    |
| --------------------- | -------------------------------- |
| Application           | LambdaTest E-commerce Playground |
| Browser               | Google Chrome                    |
| Automation framework  | Cypress                          |
| Language              | JavaScript                       |
| Test reporting        | Mochawesome                      |
| Version control       | Git                              |
| Repository hosting    | GitLab                           |
| CI/CD                 | GitHub Actions                   |
| Execution environment | Local and CI pipeline            |

## 5. Test Data

Test data will include:

- Valid registered user credentials. This main test account must already have at least two saved addresses (created manually beforehand), which the existing-customer checkout tests choose between.
- A second registered account used only for failed-login tests, so the site's login-attempt limit cannot lock the main test account.
- Invalid login credentials.
- Product names and categories.
- Product quantities.
- Billing and shipping information.
- Invalid and incomplete checkout information.

**Data the tests leave behind.** The site offers no way to delete saved addresses, so this data cannot be cleaned up:

- Each run of TC-CHECKOUT-012 adds a new saved address to the main test account, so its address list grows with every regression run. The tests do not depend on the number of addresses: TC-CHECKOUT-012 compares against the count it reads at the start, and TC-CHECKOUT-011 picks any address that is not currently selected.
- Each checkout test places a real (Cash On Delivery) order, and TC-CHECKOUT-008 registers a new account with a random `example.com` e-mail.

Sensitive credentials will be stored in environment variables and will not be committed to the repository.

## 6. Entry Criteria

Testing can begin when:

- The application is accessible.
- The test environment is configured.
- Required test accounts are available.
- Test scenarios and test cases are documented.
- Cypress dependencies are installed.

## 7. Exit Criteria

Testing will be considered complete when:

- All planned test scenarios have been executed.
- Critical end-to-end workflows have been validated.
- All identified defects have been documented.
- Automated test results are available in HTML format.
- The CI/CD pipeline executes the automated suite successfully.
- Known limitations and unresolved defects are documented.

## 8. Risks and Mitigation

| Risk                                | Mitigation                                                                                                                                   |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Demo application instability        | Retry investigation and document environment-related failures separately.                                                                    |
| Test data changes                   | Use controlled test data and independent test setup.                                                                                         |
| Shared account data grows over time | Accepted: addresses cannot be deleted on the site. Assertions do not depend on how many addresses or orders the account has (see section 5). |
| Application UI changes              | Centralize selectors in page objects.                                                                                                        |
| Tests depend on execution order     | Ensure test isolation and independent setup.                                                                                                 |
| External payment limitations        | Use only available demo checkout functionality.                                                                                              |
| Credentials exposed in source code  | Use CI/CD variables and local environment variables.                                                                                         |

## 9. Deliverables

- Test plan.
- Detailed test cases.
- Cypress automated test suite.
- HTML execution reports.
- Defect reports.
- GitHub Actions workflow.
- Project README with execution instructions.
