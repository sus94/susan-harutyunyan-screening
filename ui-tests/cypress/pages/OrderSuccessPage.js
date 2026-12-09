class OrderSuccessPage {
    getHeading = () => cy.get("#content h1");

    getContent = () => cy.get("#content");

    getBreadcrumbActive = () => cy.get(".breadcrumb-item.active");
}

export default OrderSuccessPage;
