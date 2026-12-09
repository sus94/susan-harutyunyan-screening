class ProductPage {
    getName = () => cy.get("#content h1");

    getPrice = () => cy.get("#content h2 .price-new").first();

    getQuantityInput = () => cy.get("#input-quantity");

    getAddToCartButton = () => cy.get("#button-cart");

    getSuccessAlert = () => cy.get("#alert .alert-success");

    visit = (productId) => {
        cy.visit(`/index.php?route=product/product&product_id=${productId}`);
    };

    addToCart = (quantity = 1) => {
        cy.intercept("POST", "**route=checkout/cart.add**").as("addToCart");
        this.getQuantityInput().clear().type(String(quantity));
        this.getAddToCartButton().click();
        cy.wait("@addToCart");
    };
}

export default ProductPage;
