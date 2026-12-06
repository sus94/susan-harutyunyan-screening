import LoginPage from "../pages/LoginPage";
import ForgottenPasswordPage from "../pages/ForgottenPasswordPage";
import Chance from "chance";

const chance = new Chance();

// The same neutral message is shown whether or not an account exists, so the
// response does not reveal which emails are registered.
const resetConfirmation = (email) =>
    `If an account exists for the email ${email}, you’ll receive a reset link within a few minutes.`;

describe("Forgotten Password functionality", () => {
    const loginPage = new LoginPage();
    const forgottenPasswordPage = new ForgottenPasswordPage();

    // Known defect BUG-003: after a valid request the login page shows the raw
    // language key "text_success" instead of a confirmation message.
    it("TC-AUTH-006: should send a reset link for a registered email [BUG-003] @known-bug", () => {
        loginPage.visit();
        loginPage.getForgottenPasswordLink().click();

        cy.url().should("include", "route=account/forgotten");
        forgottenPasswordPage.getHeading().should("be.visible");

        cy.env(["username"]).then(({ username }) => {
            forgottenPasswordPage.requestReset(username);

            cy.url().should("include", "route=account/login");
            loginPage
                .getSuccessMessage()
                .should("be.visible")
                .and("contain.text", resetConfirmation(username));
        });
    });

    // Known defect BUG-007: an unregistered email gets the error "The E-Mail
    // Address was not found in our records!", which reveals whether an account
    // exists (account enumeration).
    it("TC-AUTH-007: should not reveal whether an account exists for an unregistered email [BUG-007] @known-bug", () => {
        const email = chance.email({ domain: "example.com" });

        forgottenPasswordPage.visit();
        forgottenPasswordPage.requestReset(email);

        forgottenPasswordPage.getErrorMessage().should("not.exist");
        cy.url().should("include", "route=account/login");
        loginPage
            .getSuccessMessage()
            .should("be.visible")
            .and("contain.text", resetConfirmation(email));
    });
});
