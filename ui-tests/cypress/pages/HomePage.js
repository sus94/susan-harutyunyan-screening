// Home page and the site-wide header (search bar, cart icon).
class HomePage {
    getSearchInput = () => cy.get("header .pg-search-input");

    getSearchButton = () => cy.get("header .pg-search-btn");

    getCartCounter = () => cy.get("header .pg-cart span");

    visit = () => {
        cy.visit("/");
    };

    searchFor = (term) => {
        if (term) {
            this.getSearchInput().clear().type(term);
        }
        this.getSearchButton().click();
    };
}

export default HomePage;
