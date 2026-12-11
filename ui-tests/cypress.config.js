const { defineConfig } = require("cypress");

module.exports = defineConfig({
    projectId: "2apca8",

    e2e: {
        baseUrl: "https://ecommerce-playground.lambdatest.io",
        specPattern: "cypress/e2e/**/*.cy.js",
        supportFile: "cypress/support/e2e.js",

        setupNodeEvents(on, config) {
            // Fail fast with a clear message instead of a type(undefined) error
            // deep inside the first test that logs in.
            const requiredEnv = {
                username: "CYPRESS_USER_EMAIL",
                password: "CYPRESS_USER_PASSWORD",
                negativeUsername: "CYPRESS_NEGATIVE_USER_EMAIL",
            };
            const missing = Object.entries(requiredEnv).filter(([key]) => !config.env[key]);
            if (missing.length) {
                throw new Error(
                    "Missing test account credentials: " +
                        missing.map(([key, envVar]) => `${key} (${envVar})`).join(", ") +
                        ". Set them in cypress.env.json (see cypress.env.example.json) " +
                        "or as environment variables.",
                );
            }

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

        defaultCommandTimeout: 5000,
        pageLoadTimeout: 10000,

        retries: {
            // One retry in CI absorbs blips from the third-party storefront;
            // none locally, so flaky tests stay visible while developing.
            runMode: process.env.CI ? 1 : 0,
            openMode: 0,
        },
    },

    // Mochawesome HTML report for people, JUnit XML for CI tooling.
    reporter: "cypress-multi-reporters",

    reporterOptions: {
        reporterEnabled: "cypress-mochawesome-reporter, mocha-junit-reporter",
        cypressMochawesomeReporterReporterOptions: {
            charts: true,
            reportPageTitle: "Toptal QA Automation Test Report",
            embeddedScreenshots: true,
            inlineAssets: true,
            saveAllAttempts: false,
        },
        mochaJunitReporterReporterOptions: {
            mochaFile: "cypress/results/junit-[hash].xml",
        },
    },
});
