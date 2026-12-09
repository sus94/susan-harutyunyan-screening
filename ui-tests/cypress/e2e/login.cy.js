import LoginPage from "../pages/LoginPage";
import AccountPage from "../pages/AccountPage";
import Chance from "chance";

const chance = new Chance();

const NO_MATCH_ERROR = "No match for E-Mail Address and/or Password.";
const WRONG_PASSWORD = "WrongPassword123!";

describe("Login functionality", () => {
    const loginPage = new LoginPage();
    const accountPage = new AccountPage();

    describe("Successful login", () => {
        it("TC-AUTH-001: should successfully log in with valid credentials @smoke", () => {
            cy.login();
            cy.url().should("include", "route=account/account");
            accountPage.getHeading().should("be.visible");
            accountPage
                .getContent()
                .should("contain.text", "Edit your account information")
                .and("be.visible");
            accountPage.getLogoutLink().should("be.visible");
        });

        it("TC-AUTH-005: should log out and block the account area afterwards", () => {
            cy.login();
            accountPage.logout();

            cy.url().should("include", "route=account/logout");
            cy.contains("#content", "You have been logged off your account.").should("be.visible");

            accountPage.visit();
            cy.url().should("include", "route=account/login");
        });
    });

    describe("Failed login", () => {
        beforeEach(() => {
            loginPage.visit();
        });

        // Uses a dedicated account (negativeUsername): repeated failed attempts
        // trigger the site's login-attempt limit and would lock the main account.
        it("TC-AUTH-002: should display an error with a registered email and wrong password", () => {
            cy.env(["negativeUsername"]).then(({ negativeUsername }) => {
                loginPage.login(negativeUsername, WRONG_PASSWORD);
            });

            loginPage.getErrorMessage().should("be.visible").and("contain.text", NO_MATCH_ERROR);
            cy.url().should("include", "route=account/login");
        });

        it("TC-AUTH-003: should display an error with an unregistered email", () => {
            const email = chance.email({ domain: "example.com" });
            cy.log(`Unregistered email: ${email}`);

            loginPage.login(email, WRONG_PASSWORD);

            loginPage.getErrorMessage().should("be.visible").and("contain.text", NO_MATCH_ERROR);
            cy.url().should("include", "route=account/login");
        });

        // Known defect BUG-001: the site answers empty fields with the generic
        // "No match..." warning instead of telling the user the fields are required.
        it("TC-AUTH-004: should display required-field validation when credentials are empty [BUG-001] @known-bug", () => {
            loginPage.clickLogin();

            loginPage
                .getErrorMessage()
                .should("be.visible")
                .invoke("text")
                .should("match", /required/i);
            cy.url().should("include", "route=account/login");
        });
    });
});
