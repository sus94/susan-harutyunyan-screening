
class AccountPage {
    getHeading = () => cy.contains('#content', 'My Account');

    getLogoutLink = () => cy.get('a[href*="route=account/logout"]');

    getContent = () => cy.get('#content');

    visit = () => {
        cy.visit('/index.php?route=account/account');
    };

    logout = () => {
        this.getLogoutLink().click();
    };
}

export default AccountPage;
