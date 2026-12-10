import HomePage from "../pages/HomePage";
import SearchPage from "../pages/SearchPage";
import { PRICE_FORMAT } from "../support/utils";

// The site's search form offers three criteria: product name (keyword),
// category, and "search in product descriptions".
describe("Product search", () => {
    const homePage = new HomePage();
    const searchPage = new SearchPage();
    let data;

    before(() => {
        cy.fixture("products").then((products) => {
            data = products.search;
        });
    });

    it("TC-SEARCH-001: should find products by product name from the header search @smoke", () => {
        homePage.visit();
        homePage.searchFor(data.byName);

        cy.url().should("include", "search=" + data.byName);
        searchPage.getHeading().should("have.text", `Search - ${data.byName}`);
        searchPage.getResults().should("have.length.greaterThan", 0);
        searchPage.getResultTitles().each(($title) => {
            expect($title.text().toLowerCase()).to.contain(data.byName.toLowerCase());
        });
        searchPage.getResultPrices().each(($price) => {
            expect($price.text().trim()).to.match(PRICE_FORMAT);
        });
    });

    // The category filter itself runs on the server, which returns the results as a
    // finished HTML page. What the UI controls is the request, so check its query.
    it("TC-SEARCH-002a: should send the keyword and selected category with the search request", () => {
        const { keyword, selectedCategory } = data.category;

        searchPage.visit();
        searchPage
            .getCategoryOption(selectedCategory)
            .invoke("val")
            .then((categoryId) => {
                // Registered after visit(), so only the search submitted below is caught.
                cy.intercept("GET", "**route=product/search**").as("search");
                searchPage.search({
                    keyword,
                    category: selectedCategory,
                    includeSubcategories: true,
                });

                cy.wait("@search")
                    .its("request.url")
                    .then((url) => {
                        const query = new URL(url).searchParams;
                        expect(query.get("search"), "search").to.eq(keyword);
                        expect(query.get("category_id"), "category_id").to.eq(categoryId);
                        expect(query.get("sub_category"), "sub_category").to.eq("1");
                        expect(query.has("description"), "description sent").to.be.false;
                    });
            });

        searchPage
            .getCategorySelect()
            .find("option:selected")
            .should("have.text", selectedCategory);
    });

    // Blocked by BUG-005: Canon products are currently listed in Phones & PDAs, so this
    // fails whether or not the search applies the category. It can only show the
    // server-side filter works once the category data is fixed.
    it("TC-SEARCH-002b: should exclude products outside the selected category [BUG-005] @known-bug", () => {
        const { keyword, nonMatchingCategory } = data.category;

        searchPage.visit();
        searchPage.search({ keyword, category: nonMatchingCategory, includeSubcategories: true });

        searchPage
            .getCategorySelect()
            .find("option:selected")
            .should("have.text", nonMatchingCategory);
        searchPage.getNoResultsMessage().should("be.visible");
        searchPage.getResults().should("not.exist");
    });

    it("TC-SEARCH-003: should find products by text in their description only when that option is enabled", () => {
        const { phrase } = data.description;

        searchPage.visit();
        // Registered after visit(), so only the two searches submitted below are caught.
        cy.intercept("GET", "**route=product/search**").as("search");

        searchPage.search({ keyword: phrase });
        cy.wait("@search")
            .its("request.url")
            .then((url) => {
                const query = new URL(url).searchParams;
                expect(query.get("search"), "search").to.eq(phrase);
                expect(query.has("description"), "description sent").to.be.false;
            });
        searchPage.getNoResultsMessage().should("be.visible");

        searchPage.search({ keyword: phrase, searchDescriptions: true });
        cy.wait("@search")
            .its("request.url")
            .then((url) => {
                const query = new URL(url).searchParams;
                expect(query.get("search"), "search").to.eq(phrase);
                expect(query.get("description"), "description").to.eq("1");
            });
        searchPage.getDescriptionCheckbox().should("be.checked");
        searchPage.getResults().should("have.length.greaterThan", 0);

        // Result cards show only a truncated snippet, so check each product's full description.
        searchPage.getResultLinks().each((href) => {
            cy.request(href).then(({ body }) => {
                const description = Cypress.$(body).find("#tab-description").text();
                expect(description.toLowerCase(), `description of ${href}`).to.contain(
                    phrase.toLowerCase(),
                );
            });
        });
    });

    it("TC-SEARCH-004: should show an empty state for a nonexistent product", () => {
        homePage.visit();
        homePage.searchFor(data.nonexistent);

        searchPage.getHeading().should("contain.text", data.nonexistent);
        searchPage.getNoResultsMessage().should("be.visible");
        searchPage.getResults().should("not.exist");
    });

    it("TC-SEARCH-005: should handle an empty search without errors", () => {
        homePage.visit();
        homePage.searchFor("");

        cy.url().should("include", "product%2Fsearch");
        searchPage.getKeywordInput().should("have.value", "");
        searchPage.getNoResultsMessage().should("be.visible");
        searchPage.getResults().should("not.exist");
    });
});
