class ForgottenPasswordPage {
    getHeading = () => cy.contains("#account-forgotten h1", "Forgot Your Password?");

    getEmailInput = () => cy.get("#form-forgotten #input-email");

    getContinueButton = () => cy.contains('#form-forgotten button[type="submit"]', "Continue");

    getErrorMessage = () => cy.get("#alert .alert-danger");

    visit = () => {
        cy.visit("/index.php?route=account/forgotten");
    };

    requestReset = (email) => {
        this.getEmailInput().clear().type(email);
        this.getContinueButton().click();
    };
}

export default ForgottenPasswordPage;
