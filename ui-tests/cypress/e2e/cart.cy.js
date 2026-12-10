import HomePage from "../pages/HomePage";
import SearchPage from "../pages/SearchPage";
import ProductPage from "../pages/ProductPage";
import CartPage from "../pages/CartPage";
import { toCents } from "../support/utils";

// Cypress clears cookies between tests, so each guest test starts with an
// empty cart. The logged-in tests clear the account's cart themselves.
describe("Shopping cart", () => {
    const homePage = new HomePage();
    const searchPage = new SearchPage();
    const productPage = new ProductPage();
    const cartPage = new CartPage();
    let iphone;
    let ipodNano;

    before(() => {
        cy.fixture("products").then((products) => {
            ({ iphone, ipodNano } = products);
        });
    });

    // Opens a product from the search results, adds it to the cart and
    // returns its displayed price as a Cypress alias (@<alias>).
    const addFromSearchResults = (product, alias) => {
        homePage.visit();
        homePage.searchFor(product.name);
        searchPage.openResult(product.name);
        productPage.getName().should("have.text", product.name);
        productPage
            .getPrice()
            .invoke("text")
            .then((text) => cy.wrap(text).as(alias));
        productPage.addToCart();
        productPage
            .getSuccessAlert()
            .should("be.visible")
            .and("contain.text", `You have added ${product.name} to your shopping cart`);
    };

    describe("Guest user", () => {
        it("TC-CART-001a: should add a product to the cart with correct name, price and quantity @smoke", () => {
            addFromSearchResults(iphone, "iphonePrice");
            cartPage.visit();

            cartPage.getRows().should("have.length", 1);
            cartPage.getRow(iphone.name).should("be.visible");
            cartPage.getQuantityInput(iphone.name).should("have.value", "1");
            cy.get("@iphonePrice").then((price) => {
                cartPage.getUnitPrice(iphone.name).should("have.text", price);
                cartPage.getLineTotal(iphone.name).should("have.text", price);
                cartPage.getTotal("Total").should("have.text", price);
            });
        });

        // Known defect BUG-004: the header cart counter stays at 0.
        it.only("TC-CART-001b: should update the header cart counter after adding a product [BUG-004] @known-bug @smoke", () => {
            productPage.visit(iphone.id);
            productPage.addToCart(2);
            productPage.getSuccessAlert().should("be.visible");

            cartPage.visit();
            homePage.getCartCounter().should("have.text", "2");
        });

        it("TC-CART-002: should add multiple different products to the cart", () => {
            addFromSearchResults(iphone, "iphonePrice");
            addFromSearchResults(ipodNano, "ipodPrice");
            cartPage.visit();

            cartPage.getRows().should("have.length", 2);
            cy.get("@iphonePrice").then((iphonePrice) => {
                cy.get("@ipodPrice").then((ipodPrice) => {
                    cartPage.getUnitPrice(iphone.name).should("have.text", iphonePrice);
                    cartPage.getUnitPrice(ipodNano.name).should("have.text", ipodPrice);
                    cartPage
                        .getTotal("Total")
                        .invoke("text")
                        .then((total) => {
                            expect(toCents(total)).to.eq(toCents(iphonePrice) + toCents(ipodPrice));
                        });
                });
            });
        });

        // Known defect BUG-006: for quantity > 1 the line total is $2.00 short per
        // extra unit (the grand total is correct).
        it("TC-CART-003: should recalculate totals when the quantity is updated [BUG-006] @known-bug", () => {
            const newQuantity = 3;
            cy.addProductToCart(iphone.id, 1);
            cartPage.visit();

            cartPage.updateQuantity(iphone.name, newQuantity);

            cartPage
                .getSuccessAlert()
                .should("contain.text", "You have modified your shopping cart!");
            cartPage.getQuantityInput(iphone.name).should("have.value", String(newQuantity));
            cartPage
                .getUnitPrice(iphone.name)
                .invoke("text")
                .then((unitPrice) => {
                    const expected = toCents(unitPrice) * newQuantity;
                    cartPage
                        .getTotal("Total")
                        .invoke("text")
                        .then((total) => {
                            expect(toCents(total), "cart total").to.eq(expected);
                        });
                    cartPage
                        .getLineTotal(iphone.name)
                        .invoke("text")
                        .then((lineTotal) => {
                            expect(toCents(lineTotal), "line total").to.eq(expected);
                        });
                });
        });

        it("TC-CART-004: should remove products and show the empty cart message", () => {
            cy.addProductToCart(iphone.id, 1);
            cy.addProductToCart(ipodNano.id, 1);
            cartPage.visit();
            cartPage.getRows().should("have.length", 2);

            cartPage.removeProduct(iphone.name);
            cartPage
                .getSuccessAlert()
                .should("contain.text", "You have removed an item from your shopping cart!");
            cartPage.getRows().should("have.length", 1);
            cartPage.getRow(ipodNano.name).should("be.visible");
            cy.contains("#shopping-cart tbody", iphone.name).should("not.exist");
            cartPage
                .getUnitPrice(ipodNano.name)
                .invoke("text")
                .then((price) => {
                    cartPage.getTotal("Total").should("have.text", price);
                });

            cartPage.removeProduct(ipodNano.name);
            cartPage.getEmptyCartMessage().should("be.visible");
            cartPage.getRows().should("not.exist");
        });

        it("TC-CART-005: should keep cart contents after a page refresh", () => {
            cy.addProductToCart(iphone.id, 2);
            cartPage.visit();
            cartPage.getQuantityInput(iphone.name).should("have.value", "2");

            cy.reload();

            cartPage.getRows().should("have.length", 1);
            cartPage.getQuantityInput(iphone.name).should("have.value", "2");
        });

        it("TC-CART-008: should add the quantity chosen on the product page to the cart", () => {
            const quantity = 3;
            productPage.visit(iphone.id);
            productPage.getName().should("have.text", iphone.name);
            productPage
                .getPrice()
                .invoke("text")
                .then((text) => cy.wrap(text).as("productPrice"));

            productPage.addToCart(quantity);
            productPage
                .getSuccessAlert()
                .should("be.visible")
                .and("contain.text", `You have added ${iphone.name} to your shopping cart`);

            cartPage.visit();
            cartPage.getRows().should("have.length", 1);
            cartPage.getQuantityInput(iphone.name).should("have.value", String(quantity));

            // The line total is not checked here: BUG-006 (see TC-CART-003).
            cy.get("@productPrice").then((price) => {
                cartPage.getUnitPrice(iphone.name).should("have.text", price);
                cartPage
                    .getTotal("Total")
                    .invoke("text")
                    .then((total) => {
                        expect(toCents(total), "cart total").to.eq(toCents(price) * quantity);
                    });
            });
        });

        // The store lets the product into the cart, then flags it and blocks
        // checkout (OpenCart with "Stock Checkout" turned off).
        it("TC-CART-009: should flag a quantity above the available stock and block checkout", () => {
            const quantity = 9999;
            productPage.visit(iphone.id);

            productPage.addToCart(quantity);
            productPage
                .getSuccessAlert()
                .should("be.visible")
                .and("contain.text", `You have added ${iphone.name} to your shopping cart`);

            cartPage.visit();
            cartPage.getQuantityInput(iphone.name).should("have.value", String(quantity));
            cartPage
                .getStockWarning()
                .should("be.visible")
                .and(
                    "contain.text",
                    "Products marked with *** are not available in the desired quantity or not in stock!",
                );
            cartPage.getOutOfStockMarker(iphone.name).should("be.visible");

            cartPage.getCheckoutButton().click();

            cy.location("search").should("include", "route=checkout/cart");
            cartPage.getStockWarning().should("be.visible");
        });
    });

    // A logged-in customer's cart is saved to the account on the server, so it
    // outlives the browser session. The shared test account keeps whatever an
    // earlier test or run left behind, so each test empties it first.
    describe("Logged-in user", () => {
        // Ends the session completely: logs out and drops the session cookie, so
        // what's in the cart afterwards can only come from the account.
        const endSession = () => {
            cy.logout();
            cy.clearCookies();
        };

        // Every test starts as a guest with a fresh session and an empty account
        // cart, and logs in itself where the scenario needs it.
        beforeEach(() => {
            cy.login();
            cy.clearCart();
            endSession();
        });

        it("TC-CART-006: should keep the account's cart after logging out and back in", () => {
            cy.login();
            cy.addProductToCart(iphone.id, 2);
            endSession();

            cy.login();

            cartPage.visit();
            cartPage.getRows().should("have.length", 1);
            cartPage.getQuantityInput(iphone.name).should("have.value", "2");
        });

        it("TC-CART-007: should merge the guest cart into the account cart on login", () => {
            cy.login();
            cy.addProductToCart(iphone.id);
            cartPage.visit();
            cartPage.getRows().should("have.length", 1);
            cartPage.getRow(iphone.name).should("be.visible");
            endSession();

            // A guest adds a different product, then logs in.
            cy.addProductToCart(ipodNano.id);
            cartPage.visit();
            cartPage.getRows().should("have.length", 1);
            cartPage.getRow(ipodNano.name).should("be.visible");
            cy.login();

            cartPage.visit();
            cartPage.getRows().should("have.length", 2);
            cartPage.getRow(iphone.name).should("be.visible");
            cartPage.getRow(ipodNano.name).should("be.visible");
        });
    });
});
