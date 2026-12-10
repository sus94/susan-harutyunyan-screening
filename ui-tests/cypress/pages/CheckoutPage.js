import { escapeRegExp } from "../support/utils";

// One-page checkout. Each section saves through its own AJAX call, so every
// action waits for its request before the next step starts. After a
// successful save the page also reloads the order summary in the background;
// the store does not lock the session, so if that reload finishes after the
// next step's request it writes back an older session and the next step fails
// (e.g. "Shipping method required!"). Successful saves therefore also wait for
// the summary reload.
//
// Three ways through the first step:
// - guest: "Guest Checkout" radio, personal details + shipping address
// - register: "Register Account" radio (the default), the same fields plus a
//   password and the Privacy Policy toggle; saving it creates the account and
//   logs the customer in
// - existing customer: logged in, the form is replaced by the customer's
//   details and a choice of their saved shipping addresses
class CheckoutPage {
    getGuestCheckoutRadio = () => cy.get("#input-guest");

    getRegisterAccountRadio = () => cy.get("#input-register");

    // "If you already have an account with us, please login at the login page."
    getLoginPageLink = () => cy.contains("#form-register a", "login page");

    getFirstNameInput = () => cy.get("#input-firstname");

    getLastNameInput = () => cy.get("#input-lastname");

    getEmailInput = () => cy.get("#input-email");

    getAddress1Input = () => cy.get("#input-shipping-address-1");

    getCityInput = () => cy.get("#input-shipping-city");

    getPostcodeInput = () => cy.get("#input-shipping-postcode");

    getCountrySelect = () => cy.get("#input-shipping-country");

    getRegionSelect = () => cy.get("#input-shipping-zone");

    getPasswordInput = () => cy.get("#input-password");

    getPrivacyPolicyToggle = () => cy.get("#input-register-agree");

    getContinueButton = () => cy.get("#button-register");

    // e.g. getFieldError('firstname'), getFieldError('shipping-city')
    getFieldError = (field) => cy.get(`#error-${field}`);

    getVisibleFieldErrors = () => cy.get("#form-register .invalid-feedback.d-block");

    getSuccessAlert = () => cy.get("#alert .alert-success").last();

    getErrorAlert = () => cy.get("#alert .alert-danger").last();

    // Logged-in customer only: name and e-mail shown in place of the form.
    getCustomerDetails = () => cy.get("#checkout-checkout .list-group").first();

    // Each row is "<label>: <value> Edit"; only "Edit" is a link (to My Account >
    // Edit Information). Name is the first row, e-mail the second.
    getCustomerNameRow = () => this.getCustomerDetails().find("li").eq(0);

    getCustomerEmailRow = () => this.getCustomerDetails().find("li").eq(1);

    getCustomerNameEditLink = () => this.getCustomerNameRow().contains("a", "Edit");

    getCustomerEmailEditLink = () => this.getCustomerEmailRow().contains("a", "Edit");

    // Logged-in customer only: "I want to use an existing address" / "... a new
    // address". The existing-address choice is only offered once the account
    // has a saved address.
    getUseExistingAddressRadio = () => cy.get("#input-shipping-existing");

    getUseNewAddressRadio = () => cy.get("#input-shipping-new");

    // Logged-in customer only: saved addresses ("--- Please Select ---" first).
    getSavedAddressSelect = () => cy.get("#input-shipping-address");

    // Saved addresses without the "--- Please Select ---" placeholder. Option
    // text: "First Last, Address 1, City, Region, Country".
    getSavedAddressOptions = () => this.getSavedAddressSelect().find('option:not([value=""])');

    getSelectedSavedAddress = () => this.getSavedAddressSelect().find("option:selected");

    // Logged-in "new address" form: its own name fields; the address fields
    // share their ids with the guest form.
    getShippingFirstNameInput = () => cy.get("#input-shipping-firstname");

    getShippingLastNameInput = () => cy.get("#input-shipping-lastname");

    getShippingMethodInput = () => cy.get("#input-shipping-method");

    getPaymentMethodInput = () => cy.get("#input-payment-method");

    getSummary = () => cy.get("#checkout-confirm");

    // Order summary item: name link, quantity badge and line price.
    getSummaryItem = (productName) =>
        cy.contains("#checkout-confirm .d-flex.align-items-center", productName);

    getSummaryItems = () => cy.get("#checkout-confirm .d-flex.align-items-center");

    getSummaryItemQuantity = (productName) => this.getSummaryItem(productName).find("img + span");

    getSummaryItemPrice = (productName) =>
        this.getSummaryItem(productName).contains("a", productName).next();

    // label: "Sub-Total", "Flat Shipping Rate", "Total", ...
    getSummaryTotal = (label) =>
        cy
            .contains("#checkout-confirm tr", new RegExp(`^\\s*${escapeRegExp(label)}:`))
            .find("td")
            .last();

    getSummaryAmountRows = () => cy.get("#checkout-confirm tbody tr").filter(":has(td.text-end)");

    getConfirmOrderButton = () => cy.contains("#checkout-payment button", "Confirm Order");

    // Guest/register form only (logged-out). Right after the page opens it
    // reloads the custom fields of the customer group, and the Customer Group
    // field is left out of the form until that request finishes. Saving the
    // form earlier makes the server fail with a PHP error instead of validating,
    // so call this before opening the page and waitForDetailsForm() after.
    interceptDetailsFormLoad = () => {
        cy.intercept("GET", "**route=account/custom_field**").as("customFields");
    };

    waitForDetailsForm = () => {
        cy.wait("@customFields");
        cy.get("#input-customer-group").should("be.enabled");
    };

    // Opens checkout as a logged-out visitor, ready to fill in the form.
    visit = () => {
        this.interceptDetailsFormLoad();
        cy.visit("/index.php?route=checkout/checkout");
        this.waitForDetailsForm();
    };

    // The theme hides the native radio/checkbox inputs (visibility: hidden)
    // and draws its own controls over them, so they are checked with force.
    selectGuestCheckout = () => {
        this.getGuestCheckoutRadio().check({ force: true }).should("be.checked");
    };

    selectRegisterAccount = () => {
        this.getRegisterAccountRadio().check({ force: true }).should("be.checked");
    };

    // Personal details and shipping address: the fields guest and register share.
    fillCustomerDetails = (customer) => {
        this.getFirstNameInput().clear().type(customer.firstName);
        this.getLastNameInput().clear().type(customer.lastName);
        this.getEmailInput().clear().type(customer.email);
        this.getAddress1Input().clear().type(customer.address1);
        this.getCityInput().clear().type(customer.city);
        this.getPostcodeInput().clear().type(customer.postcode);
        this.getCountrySelect().select(customer.country);
        // regions are loaded by AJAX after the country is chosen
        this.getRegionSelect().find("option").should("have.length.greaterThan", 1);
        this.getRegionSelect().select(customer.region);
    };

    // Register Account only: customer details plus password and consent.
    fillRegistrationDetails = (customer) => {
        this.fillCustomerDetails(customer);
        this.getPasswordInput().clear().type(customer.password, { log: false });
        this.getPrivacyPolicyToggle().check({ force: true }).should("be.checked");
    };

    interceptSummaryReload = () => {
        cy.intercept("GET", "**route=checkout/confirm.confirm**").as("loadSummary");
    };

    // Only after a save that succeeded: a failed save does not reload it.
    waitForSummaryReload = () => {
        cy.wait("@loadSummary");
    };

    // Picks a saved address by its option value (address id); the choice is
    // saved straight away. Returns the save request.
    selectSavedAddress = (addressId) => {
        cy.intercept("GET", "**route=checkout/shipping_address.address**").as("chooseAddress");
        this.interceptSummaryReload();
        this.getSavedAddressSelect().select(String(addressId));
        return cy.wait("@chooseAddress");
    };

    selectFirstSavedAddress = () =>
        this.getSavedAddressOptions()
            .first()
            .then(($option) => this.selectSavedAddress($option.val()));

    // Logged-in customer: switches to the "new address" form.
    selectNewAddress = () => {
        this.getUseNewAddressRadio().check({ force: true }).should("be.checked");
        cy.get("#form-shipping-address").should("be.visible");
    };

    fillNewShippingAddress = (address) => {
        this.getShippingFirstNameInput().clear().type(address.firstName);
        this.getShippingLastNameInput().clear().type(address.lastName);
        this.getAddress1Input().clear().type(address.address1);
        this.getCityInput().clear().type(address.city);
        this.getPostcodeInput().clear().type(address.postcode);
        this.getCountrySelect().select(address.country);
        // regions are loaded by AJAX after the country is chosen
        this.getRegionSelect().find("option").should("have.length.greaterThan", 1);
        this.getRegionSelect().select(address.region);
    };

    // Saves the new address to the account and makes it the shipping address.
    // Returns the save request; on success, call waitForSummaryReload() next.
    saveNewShippingAddress = () => {
        cy.intercept("POST", "**route=checkout/shipping_address.save**").as("saveAddress");
        this.interceptSummaryReload();
        cy.get("#button-shipping-address").click();
        return cy.wait("@saveAddress");
    };

    // Returns the save request so the caller can check success or errors. On
    // success, call waitForSummaryReload() before the next step.
    submitDetails = () => {
        cy.intercept("POST", "**route=checkout/register.save**").as("saveDetails");
        this.interceptSummaryReload();
        this.getContinueButton().click();
        return cy.wait("@saveDetails");
    };

    chooseShippingMethod = (methodName) => {
        cy.intercept("GET", "**route=checkout/shipping_method.quote**").as("shippingQuote");
        cy.intercept("POST", "**route=checkout/shipping_method.save**").as("saveShipping");
        this.interceptSummaryReload();
        cy.get("#button-shipping-methods").click();
        cy.wait("@shippingQuote");
        cy.get("#modal-shipping").should("be.visible");
        cy.contains("#modal-shipping label", methodName).click();
        cy.get("#button-shipping-method").click();
        // a non-JSON answer (server error) leaves the modal open with no message,
        // so check the response itself to get a meaningful failure
        cy.wait("@saveShipping").its("response.body").should("have.property", "success");
        this.waitForSummaryReload();
    };

    choosePaymentMethod = (methodName) => {
        cy.intercept("GET", "**route=checkout/payment_method.getMethods**").as("paymentMethods");
        cy.intercept("POST", "**route=checkout/payment_method.save**").as("savePayment");
        this.interceptSummaryReload();
        cy.get("#button-payment-methods").click();
        cy.wait("@paymentMethods");
        cy.get("#modal-payment").should("be.visible");
        cy.contains("#modal-payment label", methodName).click();
        cy.get("#button-payment-method").click();
        cy.wait("@savePayment").its("response.body").should("have.property", "success");
        this.waitForSummaryReload();
    };

    confirmOrder = () => {
        this.getConfirmOrderButton().should("be.enabled").click();
    };
}

export default CheckoutPage;
