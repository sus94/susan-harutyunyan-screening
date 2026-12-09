import LoginPage from "../pages/LoginPage";

Cypress.Commands.add("login", () => {
    cy.env(["username", "password"]).then(({ username, password }) => {
        const loginPage = new LoginPage();

        loginPage.visit();
        loginPage.login(username, password);
        cy.url().should("include", "route=account/account");
    });
});

Cypress.Commands.add("logout", () => {
    cy.visit("/index.php?route=account/logout");
    cy.contains("#content", "You have been logged off your account.").should("be.visible");
});

// Test setup only: empties the current session's cart. A logged-in account's
// cart is stored server-side and survives between tests and runs, so tests that
// log in call this first. Each row's remove button is a plain link
// (route=checkout/cart.remove&key=...), so it can be requested directly.
Cypress.Commands.add("clearCart", () => {
    cy.visit("/index.php?route=checkout/cart");
    cy.get("#content").then(($content) => {
        const removeUrls = $content
            .find("#shopping-cart tbody a.btn-danger")
            .toArray()
            .map((link) => link.href);
        removeUrls.forEach((url) => cy.request(url));
    });
    cy.reload();
    cy.contains("#content p", "Your shopping cart is empty!").should("be.visible");
});

// Test setup only: puts a product in the current session's cart through the
// same endpoint the storefront uses, so cart/checkout tests don't depend on the
// product page UI. Adding to cart through the UI is covered in cart.cy.js.
Cypress.Commands.add("addProductToCart", (productId, quantity = 1) => {
    cy.request({
        method: "POST",
        url: "/index.php?route=checkout/cart.add&language=en-gb",
        form: true,
        body: { product_id: productId, quantity },
    })
        .its("body.success")
        .should("contain", "You have added");
});
