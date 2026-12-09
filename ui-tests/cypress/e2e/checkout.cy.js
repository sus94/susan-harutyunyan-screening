import CartPage from "../pages/CartPage";
import CheckoutPage from "../pages/CheckoutPage";
import OrderSuccessPage from "../pages/OrderSuccessPage";
import LoginPage from "../pages/LoginPage";
import AccountPage from "../pages/AccountPage";
import { toCents } from "../support/utils";
import Chance from "chance";

const chance = new Chance();

// Checkout with the demo "Cash On Delivery" method: no real payment.
// Each test puts its own products in a fresh cart (cookies are cleared
// between tests). Covers the three ways through the first step: guest,
// existing customer and registering a new account.
describe("Checkout process", () => {
    const cartPage = new CartPage();
    const checkoutPage = new CheckoutPage();
    const successPage = new OrderSuccessPage();
    const loginPage = new LoginPage();
    const accountPage = new AccountPage();
    let products;
    let checkout;

    before(() => {
        cy.fixture("products").then((p) => {
            products = p;
        });
        cy.fixture("checkout").then((c) => {
            checkout = c;
        });
    });

    const newGuest = () => ({
        ...checkout.customer,
        email: chance.email({ domain: "example.com" }),
    });

    const newRegistrant = () => ({
        ...newGuest(),
        password: `Pw-${chance.string({ length: 10, alpha: true, numeric: true })}`,
    });

    // Cart -> Checkout button. A logged-out visitor gets the guest/register
    // form, which is only safe to use once it has finished loading.
    const proceedToCheckout = ({ loggedIn = false } = {}) => {
        cartPage.visit();
        if (!loggedIn) {
            checkoutPage.interceptDetailsFormLoad();
        }
        cartPage.getCheckoutButton().click();
        cy.url().should("include", "route=checkout/checkout");
        if (!loggedIn) {
            checkoutPage.waitForDetailsForm();
        }
    };

    const placeOrderAndVerify = () => {
        checkoutPage.confirmOrder();

        cy.url().should("include", "route=checkout/success");
        successPage.getBreadcrumbActive().should("have.text", "Success");
        successPage.getHeading().should("contain.text", "Your order has been placed!");
        successPage
            .getContent()
            .should("contain.text", "Your order has been successfully processed!")
            .and("contain.text", "Thanks for shopping with us online!");

        cartPage.visit();
        cartPage.getEmptyCartMessage().should("be.visible");
    };

    const chooseShippingAndPayment = () => {
        checkoutPage.chooseShippingMethod(checkout.shippingMethod);
        checkoutPage.getShippingMethodInput().should("contain.value", checkout.shippingMethod);

        checkoutPage.choosePaymentMethod(checkout.paymentMethod);
        checkoutPage.getPaymentMethodInput().should("have.value", checkout.paymentMethod);
    };

    // Cart -> checkout -> guest details -> shipping -> payment, stopping before
    // "Confirm Order".
    const reachOrderReview = () => {
        proceedToCheckout();

        checkoutPage.selectGuestCheckout();
        checkoutPage.fillCustomerDetails(newGuest());
        checkoutPage.submitDetails().its("response.body.success").should("exist");
        checkoutPage.waitForSummaryReload();
        checkoutPage
            .getSuccessAlert()
            .should("contain.text", "Your guest account information has been saved!");

        chooseShippingAndPayment();
    };

    describe("Guest Account", () => {
        it("TC-CHECKOUT-001, TC-CHECKOUT-004: should complete checkout as a guest, show the order confirmation and empty the cart @smoke", () => {
            cy.addProductToCart(products.iphone.id, 1);
            reachOrderReview();

            checkoutPage.getSummaryItem(products.iphone.name).should("be.visible");
            placeOrderAndVerify();
        });

        it("TC-CHECKOUT-002: should block checkout when mandatory fields are missing", () => {
            cy.addProductToCart(products.iphone.id, 1);
            checkoutPage.visit();
            checkoutPage.selectGuestCheckout();

            checkoutPage.submitDetails().its("response.body.error").should("exist");

            const expectedErrors = {
                firstname: "First Name must be between 1 and 32 characters!",
                lastname: "Last Name must be between 1 and 32 characters!",
                email: "E-Mail address does not appear to be valid!",
                "shipping-address-1": "Address 1 must be between 3 and 128 characters!",
                "shipping-city": "City must be between 2 and 128 characters!",
                "shipping-postcode": "Postcode must be between 2 and 10 characters!",
                "shipping-zone": "Please select a region / state!",
            };
            Object.entries(expectedErrors).forEach(([field, message]) => {
                checkoutPage.getFieldError(field).should("be.visible").and("have.text", message);
            });

            // fixing one field must not be enough: the rest stay invalid
            checkoutPage.getFirstNameInput().type(checkout.customer.firstName);
            checkoutPage
                .submitDetails()
                .its("response.body.error")
                .should("not.have.property", "firstname");
            checkoutPage.getFieldError("firstname").should("not.be.visible");
            checkoutPage.getFieldError("lastname").should("be.visible");

            checkoutPage.getConfirmOrderButton().should("be.disabled");
            cy.url().should("include", "route=checkout/checkout");
        });

        it("TC-CHECKOUT-003: should show an order summary that matches the cart @smoke", () => {
            const { iphone, ipodNano } = products;
            cy.addProductToCart(iphone.id, 1);
            cy.addProductToCart(ipodNano.id, 1);

            // capture what the cart shows, then compare the checkout summary to it
            cartPage.visit();
            cartPage.getUnitPrice(iphone.name).invoke("text").as("iphonePrice", { type: "static" });
            cartPage.getUnitPrice(ipodNano.name).invoke("text").as("ipodPrice", { type: "static" });
            cartPage.getTotal("Sub-Total").invoke("text").as("cartSubTotal", { type: "static" });

            reachOrderReview();

            checkoutPage.getSummaryItems().should("have.length", 2);
            [
                [iphone, "@iphonePrice"],
                [ipodNano, "@ipodPrice"],
            ].forEach(([product, priceAlias]) => {
                cy.get(priceAlias).then((price) => {
                    checkoutPage.getSummaryItemQuantity(product.name).should("have.text", "1");
                    checkoutPage.getSummaryItemPrice(product.name).should("have.text", price);
                });
            });

            cy.get("@cartSubTotal").then((cartSubTotal) => {
                checkoutPage.getSummaryTotal("Sub-Total").should("have.text", cartSubTotal);
            });
            checkoutPage.getSummaryTotal(checkout.shippingMethod).should("be.visible");

            // Total = sum of every amount row (sub-total, shipping, taxes)
            checkoutPage.getSummaryAmountRows().then(($rows) => {
                const sum = [...$rows].reduce(
                    (acc, row) => acc + toCents(row.querySelector("td.text-end").innerText),
                    0,
                );
                checkoutPage
                    .getSummaryTotal("Total")
                    .invoke("text")
                    .then((total) => {
                        expect(toCents(total), "Total equals sum of summary lines").to.eq(sum);
                    });
            });
        });

        // Known defect BUG-009: the Checkout button stays enabled (clicking it
        // just reloads the cart).
        it("TC-CHECKOUT-005: should disable the Checkout button when a product is not in stock [BUG-009] @known-bug", () => {
            cy.addProductToCart(products.iphone.id, 9999);
            cartPage.visit();
            cartPage.getStockWarning().should("be.visible");
            cartPage.getOutOfStockMarker(products.iphone.name).should("be.visible");

            cartPage.getCheckoutButton().should("have.class", "disabled");
        });
    });

    // Uses the shared test account, which must have at least two saved
    // addresses. Its cart is kept server-side between runs, so each test
    // empties it first.
    describe("Existing customer", () => {
        beforeEach(() => {
            cy.login();
            cy.clearCart();
        });

        it("TC-CHECKOUT-006: should complete checkout as a logged-in customer with a saved address @smoke", () => {
            cy.addProductToCart(products.iphone.id, 1);
            proceedToCheckout({ loggedIn: true });

            // the guest/register form is replaced by the account's details
            checkoutPage.getGuestCheckoutRadio().should("not.exist");
            checkoutPage.getRegisterAccountRadio().should("not.exist");
            cy.env(["username"]).then(({ username }) => {
                checkoutPage.getCustomerDetails().should("contain.text", username);
            });

            checkoutPage
                .selectFirstSavedAddress()
                .its("response.body.success")
                .should("eq", "Success: You have changed shipping address!");
            checkoutPage.waitForSummaryReload();

            chooseShippingAndPayment();
            checkoutPage.getSummaryItem(products.iphone.name).should("be.visible");
            placeOrderAndVerify();
        });

        // Known defect BUG-010: after logging in the customer lands on My Account
        // instead of back on Checkout.
        it("TC-CHECKOUT-007: should bring a customer who logs in from checkout back to checkout with their cart [BUG-010] @known-bug", () => {
            cy.logout();
            cy.addProductToCart(products.iphone.id, 1);
            checkoutPage.visit();

            checkoutPage.getLoginPageLink().click();
            cy.url().should("include", "route=account/login");
            cy.env(["username", "password"]).then(({ username, password }) => {
                loginPage.login(username, password);
                cy.url().should("include", "route=checkout/checkout");
                checkoutPage.getCustomerDetails().should("contain.text", username);
            });
            checkoutPage.getSummaryItem(products.iphone.name).should("be.visible");
        });

        it("TC-CHECKOUT-011: should let a customer with several saved addresses choose which one to ship to", () => {
            cy.addProductToCart(products.iphone.id, 1);
            proceedToCheckout({ loggedIn: true });

            checkoutPage.getUseExistingAddressRadio().should("be.checked");
            checkoutPage.getSavedAddressOptions().should("have.length.at.least", 2);

            // pick an address other than the one the session already has, so
            // the choice is a real change
            checkoutPage
                .getSavedAddressOptions()
                .not(":selected")
                .first()
                .then(($option) => {
                    const addressId = $option.val();
                    checkoutPage
                        .selectSavedAddress(addressId)
                        .its("response.body.success")
                        .should("eq", "Success: You have changed shipping address!");
                    checkoutPage.waitForSummaryReload();

                    // the choice is saved, not only shown in the dropdown
                    cy.reload();
                    checkoutPage.getSelectedSavedAddress().should("have.value", addressId);
                });

            chooseShippingAndPayment();
            checkoutPage.getSummaryItem(products.iphone.name).should("be.visible");
            placeOrderAndVerify();
        });

        // Adds an address to the shared account on every run.
        it("TC-CHECKOUT-012: should save a new address entered at checkout and ship to it", () => {
            // unique, so it can be told apart from the account's earlier addresses
            const address = {
                ...checkout.newAddress,
                address1: `${chance.integer({ min: 1, max: 999 })} ${chance.street()}`,
            };
            cy.addProductToCart(products.iphone.id, 1);
            proceedToCheckout({ loggedIn: true });

            checkoutPage
                .getSavedAddressOptions()
                .its("length")
                .then((savedBefore) => {
                    checkoutPage.selectNewAddress();
                    checkoutPage.fillNewShippingAddress(address);
                    checkoutPage
                        .saveNewShippingAddress()
                        .its("response.body.success")
                        .should("eq", "Success: You have changed shipping address!");
                    checkoutPage.waitForSummaryReload();

                    // the page goes back to the saved-address list, with the new
                    // address added and chosen
                    checkoutPage.getUseExistingAddressRadio().should("be.checked");
                    checkoutPage.getSavedAddressOptions().should("have.length", savedBefore + 1);
                    checkoutPage
                        .getSelectedSavedAddress()
                        .should("contain.text", address.address1)
                        .and("contain.text", address.city);
                });

            // saved to the account, and still the chosen address after a reload
            cy.reload();
            checkoutPage.getSelectedSavedAddress().should("contain.text", address.address1);

            chooseShippingAndPayment();
            placeOrderAndVerify();
        });

        it("TC-CHECKOUT-013: should link the Edit buttons next to the customer's name and e-mail to Edit Information", () => {
            cy.addProductToCart(products.iphone.id, 1);
            proceedToCheckout({ loggedIn: true });

            [checkoutPage.getCustomerNameEditLink, checkoutPage.getCustomerEmailEditLink].forEach(
                (getEditLink) => {
                    getEditLink()
                        .should("be.visible")
                        .and("have.attr", "href")
                        .and("include", "route=account/edit");
                },
            );
        });
    });

    describe("Register during checkout", () => {
        it("TC-CHECKOUT-008: should create an account and complete checkout when registering @smoke", () => {
            const customer = newRegistrant();
            cy.addProductToCart(products.iphone.id, 1);
            proceedToCheckout();

            // "Register Account" is the default choice
            checkoutPage.getRegisterAccountRadio().should("be.checked");
            checkoutPage.fillRegistrationDetails(customer);
            checkoutPage
                .submitDetails()
                .its("response.body.success")
                .should("eq", "Success: Your account has been created!");
            checkoutPage.waitForSummaryReload();
            checkoutPage
                .getSuccessAlert()
                .should("contain.text", "Success: Your account has been created!");
            // the account part of the form is locked once the account exists
            checkoutPage.getRegisterAccountRadio().should("be.disabled");
            checkoutPage.getPasswordInput().should("be.disabled");

            chooseShippingAndPayment();
            placeOrderAndVerify();

            // the account exists with the password chosen at checkout. (Not
            // checked by opening My Account directly: that hits BUG-002.)
            cy.logout();
            loginPage.visit();
            loginPage.login(customer.email, customer.password);
            cy.url().should("include", "route=account/account");
            accountPage.getHeading().should("be.visible");
        });

        it("TC-CHECKOUT-009: should require a password and Privacy Policy consent to register", () => {
            cy.addProductToCart(products.iphone.id, 1);
            checkoutPage.visit();
            checkoutPage.selectRegisterAccount();
            checkoutPage.fillCustomerDetails(newGuest());

            checkoutPage
                .submitDetails()
                .its("response.body.error")
                .should("have.all.keys", "password", "warning");

            checkoutPage
                .getFieldError("password")
                .should("be.visible")
                .and("have.text", "Password must be between 6 and 40 characters!");
            checkoutPage
                .getErrorAlert()
                .should("contain.text", "Warning: You must agree to the Privacy Policy!");

            checkoutPage.getConfirmOrderButton().should("be.disabled");
            cy.url().should("include", "route=checkout/checkout");
        });

        it("TC-CHECKOUT-010: should not register an e-mail that already has an account", () => {
            cy.addProductToCart(products.iphone.id, 1);
            checkoutPage.visit();
            checkoutPage.selectRegisterAccount();
            cy.env(["username"]).then(({ username }) => {
                checkoutPage.fillRegistrationDetails({ ...newRegistrant(), email: username });
            });

            checkoutPage
                .submitDetails()
                .its("response.body.error.warning")
                .should("eq", "Warning: E-Mail Address is already registered!");
            checkoutPage
                .getErrorAlert()
                .should("contain.text", "Warning: E-Mail Address is already registered!");

            // nothing was saved: the form stays editable and the order can't be placed
            checkoutPage.getPasswordInput().should("be.enabled");
            checkoutPage.getConfirmOrderButton().should("be.disabled");
        });
    });
});
