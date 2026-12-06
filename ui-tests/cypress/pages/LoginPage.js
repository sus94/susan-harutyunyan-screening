class LoginPage {
    getEmailInput = () => cy.get("#input-email");

    getPasswordInput = () => cy.get("#input-password");

    getLoginButton = () => cy.contains('#form-login button[type="submit"]', "Login");

    getErrorMessage = () => cy.get("#alert .alert-danger");

    getSuccessMessage = () => cy.get("#account-login .alert-success");

    getForgottenPasswordLink = () => cy.contains("#form-login a", "Forgotten Password");

    visit = () => {
        cy.visit("/index.php?route=account/login");
    };

    enterEmail = (email) => {
        this.getEmailInput().clear().type(email);
    };

    enterPassword = (password) => {
        this.getPasswordInput().clear().type(password, { log: false });
    };

    clickLogin = () => {
        this.getLoginButton().click();
    };

    login = (email, password) => {
        this.enterEmail(email);
        this.enterPassword(password);
        this.clickLogin();
    };
}

export default LoginPage;
