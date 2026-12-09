import "cypress-mochawesome-reporter/register";
import "./commands";
import { register as registerCypressGrep } from "@cypress/grep";

registerCypressGrep();

// The cart page calls `$('#shopping-cart').observe(...)`, which jQuery doesn't have,
// so every cart page load throws (BUG-013). Ignored until BUG-013 is fixed; every
// other app error still fails the test.
Cypress.on("uncaught:exception", (err) => {
    if (err.message.includes("observe is not a function")) {
        return false;
    }
});
