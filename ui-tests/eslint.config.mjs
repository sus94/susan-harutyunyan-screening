import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import globals from "globals";
import pluginCypress from "eslint-plugin-cypress";
import mochaPlugin from "eslint-plugin-mocha";
import eslintConfigPrettier from "eslint-config-prettier/flat";

export default defineConfig([
    globalIgnores([
        "node_modules/",
        "cypress/reports/",
        "cypress/videos/",
        "cypress/screenshots/",
        "cypress/results/",
    ]),

    // Base rules for every JS file
    js.configs.recommended,

    // Node-side files (Cypress config, CI scripts) use CommonJS
    {
        files: ["cypress.config.js", "scripts/**/*.js"],
        languageOptions: {
            sourceType: "commonjs",
            globals: globals.node,
        },
    },

    // Browser-side Cypress code (specs, page objects, support) is bundled as ES modules
    {
        files: ["cypress/**/*.js"],
        ...pluginCypress.configs.recommended,
        languageOptions: {
            ...pluginCypress.configs.recommended.languageOptions,
            sourceType: "module",
        },
    },

    // Mocha rules only for spec files
    {
        files: ["cypress/e2e/**/*.cy.js"],
        ...mochaPlugin.configs.recommended,
        rules: {
            ...mochaPlugin.configs.recommended.rules,
            // Cypress specs conventionally use arrow functions
            "mocha/no-mocha-arrows": "off",
            // Cypress chainables (cy.x().then()) look like promises but are not
            "mocha/no-async-in-sync-tests": "off",
            // A leftover `.only` is reported by the rule below, with a clearer
            // message than the plugin's "Unexpected exclusive mocha test".
            "mocha/no-exclusive-tests": "off",
            "no-restricted-syntax": [
                "error",
                {
                    selector:
                        "CallExpression > MemberExpression.callee[property.name='only'][object.name=/^(describe|context|it|specify)$/]",
                    message:
                        "Remove `.only` before committing: it makes Cypress run only this test/suite and silently skip every other test in the file.",
                },
            ],
        },
    },

    // Must be last: turns off ESLint rules that conflict with Prettier formatting
    eslintConfigPrettier,
]);
