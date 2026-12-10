import { escapeRegExp } from "../support/utils";

// Cart table columns: Image | Product | Quantity | Unit Price | Total
//
// The cart cells have no ids, names or data attributes, so price cells are
// found by position within the product's row. The chains below are made only of
// queries, so Cypress re-runs them when the table is re-rendered after an
// update or remove.
class CartPage {
    getRows = () => cy.get("#shopping-cart tbody tr");

    getRow = (productName) => cy.contains("#shopping-cart tbody tr", productName);

    getQuantityInput = (productName) => this.getRow(productName).find('input[name="quantity"]');

    getUnitPrice = (productName) => this.getRow(productName).find("td").eq(3);

    getLineTotal = (productName) => this.getRow(productName).find("td").last();

    // label: "Sub-Total", "Total", ...
    getTotal = (label) =>
        cy
            .contains("#checkout-total tr", new RegExp(`^\\s*${escapeRegExp(label)}\\s`))
            .find("td")
            .last();

    getSuccessAlert = () => cy.get("#alert .alert-success").last();

    getStockWarning = () => cy.get("#shopping-cart .alert-danger");

    getOutOfStockMarker = (productName) =>
        this.getRow(productName).contains("span.text-danger", "***");

    getEmptyCartMessage = () => cy.contains("#content p", "Your shopping cart is empty!");

    getCheckoutButton = () => cy.contains("#content a", "Checkout");

    visit = () => {
        cy.visit("/index.php?route=checkout/cart");
    };

    // Bootstrap tooltips from earlier clicks can sit on top of the row buttons.
    dismissTooltips = () => {
        cy.document().then((doc) => doc.querySelectorAll(".tooltip").forEach((t) => t.remove()));
    };

    updateQuantity = (productName, quantity) => {
        cy.intercept("POST", "**route=checkout/cart.edit**").as("cartEdit");
        cy.intercept("POST", "**route=checkout/cart.list**").as("cartList");
        this.getQuantityInput(productName).clear().type(String(quantity));
        this.dismissTooltips();
        this.getRow(productName).find('button[type="submit"]').click();
        cy.wait("@cartEdit");
        cy.wait("@cartList");
    };

    removeProduct = (productName) => {
        cy.intercept("GET", "**route=checkout/cart.remove**").as("cartRemove");
        this.dismissTooltips();
        this.getRow(productName).find("a.btn-danger").click();
        cy.wait("@cartRemove");
    };
}

export default CartPage;
