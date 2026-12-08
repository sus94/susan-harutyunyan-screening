class SearchPage {
    getHeading = () => cy.get("#content h1");

    getKeywordInput = () => cy.get("#input-search");

    getCategorySelect = () => cy.get("#input-category");

    getCategoryOption = (name) =>
        this.getCategorySelect()
            .find("option")
            .filter((_, option) => option.textContent.trim() === name)
            .should("have.length", 1);

    getSubcategoryCheckbox = () => cy.get("#input-sub-category");

    getDescriptionCheckbox = () => cy.get("#input-description");

    getSearchButton = () => cy.get("#button-search");

    getResults = () => cy.get("#product-list .product-thumb");

    getResultTitles = () => cy.get("#product-list .product-thumb .caption .title a");

    getResultLinks = () =>
        this.getResultTitles().then(($links) => [...$links].map((a) => a.getAttribute("href")));

    getResultPrices = () => cy.get("#product-list .product-thumb .caption .price-new");

    getNoResultsMessage = () =>
        cy.contains("#content p", "There is no product that matches the search criteria.");

    visit = () => {
        cy.visit("/index.php?route=product/search");
    };

    // criteria: { keyword, category, includeSubcategories, searchDescriptions }
    search = ({ keyword, category, includeSubcategories = false, searchDescriptions = false }) => {
        this.getKeywordInput().clear();
        if (keyword) {
            this.getKeywordInput().type(keyword);
        }
        if (category) {
            this.getCategorySelect().select(category);
        }
        if (includeSubcategories) {
            this.getSubcategoryCheckbox().check();
        }
        if (searchDescriptions) {
            this.getDescriptionCheckbox().check();
        }
        this.getSearchButton().click();
    };

    openResult = (name) => {
        cy.contains("#product-list .caption .title a", name).click();
    };
}

export default SearchPage;
