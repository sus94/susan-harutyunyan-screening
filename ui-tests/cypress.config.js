const { defineConfig } = require("cypress");

module.exports = defineConfig({
    e2e: {
        baseUrl: "https://ecommerce-playground.lambdatest.io",
        specPattern: "cypress/e2e/**/*.cy.js",
        supportFile: "cypress/support/e2e.js",

        setupNodeEvents(on, config) {
            require("cypress-mochawesome-reporter/plugin")(on);
            const { plugin: cypressGrepPlugin } = require("@cypress/grep/plugin");
            cypressGrepPlugin(config);
            return config;
        },

        env: {
            username: process.env.CYPRESS_USER_EMAIL,
            password: process.env.CYPRESS_USER_PASSWORD,
            // Separate registered account for failed-login tests, so the
            // login-attempt limit can never lock the account the other tests use.
            negativeUsername: process.env.CYPRESS_NEGATIVE_USER_EMAIL,
        },

        viewportWidth: 1440,
        viewportHeight: 900,

        video: true,
        screenshotOnRunFailure: true,

        defaultCommandTimeout: 10000,
        pageLoadTimeout: 30000,

        retries: {
            runMode: 0,
            openMode: 0,
        },
    },

    reporter: "cypress-mochawesome-reporter",

    reporterOptions: {
        charts: true,
        reportPageTitle: "Toptal QA Automation Test Report",
        embeddedScreenshots: true,
        inlineAssets: true,
        saveAllAttempts: false,
    },
});
