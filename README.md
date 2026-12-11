# Toptal QA Automation Project

A comprehensive QA automation project demonstrating UI testing, REST API testing, and performance testing.

**Project demo:** [docs/project-demo.mp4](docs/project-demo.mp4), a short video walkthrough of the project (~5 min).

| Suite                                      | Target                                                                          | Tooling             | Runs in CI |
| ------------------------------------------ | ------------------------------------------------------------------------------- | ------------------- | ---------- |
| [UI tests](#ui-tests-cypress)              | [LambdaTest E-commerce Playground](https://ecommerce-playground.lambdatest.io)  | Cypress, JavaScript | Yes        |
| [API tests](#api-tests-pytest)             | [OpenWeatherMap Weather Stations API v3.0](https://openweathermap.org/stations) | Python, pytest      | No         |
| [Performance tests](#performance-tests-k6) | [QuickPizza](https://quickpizza.grafana.com) homepage                           | k6                  | No         |

**Contents:** [Technology Stack](#technology-stack) · [Project Structure](#project-structure) · [Execution](#execution) · [Credentials](#credentials) · [Continuous Integration](#continuous-integration)

## Technology Stack

- **UI Automation:** Cypress, JavaScript, `@cypress/grep`, ESLint, Prettier
- **API Automation:** Python, pytest, Requests
- **Performance Testing:** k6
- **Reporting:** Mochawesome and JUnit XML, plus Cypress Cloud (UI), pytest-html (API), k6 text summary (performance)
- **CI/CD:** GitHub Actions (UI tests only)

## Project Structure

| Path                 | Contents                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------ |
| `ui-tests/`          | E-commerce UI automation, with its [test plan, test cases and bug reports](ui-tests/docs/) |
| `api-tests/`         | REST API automation, with its [test cases and bug reports](api-tests/docs/)                |
| `performance-tests/` | HTTP load test, its results and [analysis](performance-tests/README.md)                    |
| `.github/workflows/` | GitHub Actions workflows for the UI tests (smoke and regression builds)                    |

## Execution

### UI tests (Cypress)

These tests cover the [LambdaTest E-commerce Playground](https://ecommerce-playground.lambdatest.io), a demo storefront: login, forgotten password, search, cart and checkout. They run against the live site.

**Requirements:**

- Node.js 22, 24 or 26+, and npm (the versions Cypress 16 supports)
- Google Chrome, for `cy:run:chrome` (the default runs use Cypress's bundled Electron)
- A registered account on the storefront (see [Credentials](#ui-tests))

```bash
cd ui-tests
npm install
cp cypress.env.example.json cypress.env.json   # then fill in the account details
```

| Command                           | What it does                                                                                  |
| --------------------------------- | --------------------------------------------------------------------------------------------- |
| `npm run cy:open`                 | Interactive runner                                                                            |
| `npm test`                        | Headless run of the whole suite in Electron (same as `npm run cy:run`)                        |
| `npm run cy:run:chrome`           | Headless run of the whole suite in Chrome                                                     |
| `npm run cy:run:smoke`            | Only the `@smoke` tests (Critical-priority cases), without `@known-bug`                       |
| `npm run cy:run:regression`       | Every test except the `@smoke` and `@known-bug` ones                                          |
| `npm run cy:run:known-bugs`       | Only the `@known-bug` tests (see below)                                                       |
| `npm run report:open`             | Open the Mochawesome HTML report (macOS; on Windows: `start cypress\reports\html\index.html`) |
| `npm run lint` / `lint:fix`       | ESLint check / autofix                                                                        |
| `npm run format:check` / `format` | Prettier check / rewrite                                                                      |

`cy:run:smoke`, `cy:run:regression` and `cy:run:known-bugs` together cover the whole suite. Each run writes a Mochawesome HTML report to `cypress/reports/html/` and JUnit XML to `cypress/results/`. A sample report from a full run is committed at [`reports/ui-test-report.html`](ui-tests/reports/ui-test-report.html).

**Cypress Cloud:** the project is connected to [Cypress Cloud](https://cloud.cypress.io) (`projectId` in `cypress.config.js`). To record a local run there, set the project's record key and add `--record` to any run command:

```bash
export CYPRESS_RECORD_KEY=<record key>   # from the project's settings in Cypress Cloud
npm run cy:run:smoke -- --record
```

Runs without `--record` stay local, as before. CI records its runs automatically when the key is set (see [Cypress Cloud in CI](#cypress-cloud)).

**Known failures:** tests tagged `@known-bug` cover open defects and include the bug id in their title, e.g. `[BUG-001]`. They assert the correct behaviour, so they **fail until the defect is fixed**, and a full run (`npm test`) is expected to report them as failures. They are left out of the smoke and regression runs, and so out of CI, so that a red pipeline always means a new failure. Run them on their own with `npm run cy:run:known-bugs` to check whether a defect has been fixed; once it is, remove the `@known-bug` tag and the test joins smoke or regression again (`TC-CART-001b [BUG-004]` is already tagged `@smoke` for that).

**Documentation:**

- [Test plan](ui-tests/docs/test-plan.md)
- [Test cases](ui-tests/docs/test-cases.md)
- [Bug reports](ui-tests/docs/bug-reports.md): BUG-001 to BUG-013

**Layout** (under `ui-tests/`):

| Path                | Contents                                                   |
| ------------------- | ---------------------------------------------------------- |
| `cypress/e2e/`      | Specs: login, forgotten password, search, cart, checkout   |
| `cypress/pages/`    | Page objects, one per page of the storefront               |
| `cypress/support/`  | Custom commands, helpers and global setup (grep, reporter) |
| `cypress/fixtures/` | Test data: products and checkout details                   |
| `cypress.config.js` | Base URL, timeouts, retries, reporters and plugin setup    |
| `reports/`          | Sample HTML report from a full run                         |

### API tests (pytest)

These tests cover the [OpenWeatherMap Weather Stations API v3.0](https://openweathermap.org/stations). They create, read, update and delete weather stations with valid data, invalid data and edge cases, and they check access without a valid API key. The tests run against the live API, and every station a run creates is deleted when it ends.

**Requirements:** Python 3.10 or newer, and a free OpenWeatherMap API key (see [Credentials](#api-tests)).

1. Install the dependencies in a virtual environment:

   ```bash
   cd api-tests
   python3 -m venv .venv
   source .venv/bin/activate          # Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. Add your API key:

   ```bash
   cp .env.example .env               # then set OWM_API_KEY in .env
   ```

3. Run the tests:

   ```bash
   pytest                                                        # whole suite
   pytest tests/test_create_station.py                           # one file
   pytest -m smoke                                               # happy-path checks only
   pytest -rx                                                    # list expected failures with their bug ids
   pytest --html=reports/report.html --self-contained-html       # with an HTML report
   open reports/report.html                                      # macOS; on Windows: start reports\report.html
   ```

**Markers:**

| Marker     | Meaning                              |
| ---------- | ------------------------------------ |
| `smoke`    | Core happy-path checks               |
| `negative` | Invalid input or unauthorized access |

**Known failures:** tests that hit an open defect are marked `xfail` with the bug id as the reason (BUG-API-001 to BUG-API-003), so they are reported as `XFAIL` and do not fail the build; `pytest -rx` lists them. `xfail_strict = true` is set in `pytest.ini`, so once a defect is fixed its test reports `XPASS(strict)` and fails the build until the `xfail` marker is removed. `raises=AssertionError` keeps unrelated errors, such as a timeout, from being hidden as expected failures. BUG-API-004 (the id field is `ID` in POST responses but `id` in GET and PUT) is a contract inconsistency that the client handles, so no test is marked for it.

**Documentation:**

- [Test cases](api-tests/docs/test-cases.md): TC-API-001 to TC-API-025
- [Bug reports](api-tests/docs/bug-reports.md): BUG-API-001 to BUG-API-004

**Layout** (under `api-tests/`):

| Path                     | Contents                                                                          |
| ------------------------ | --------------------------------------------------------------------------------- |
| `api/stations_client.py` | Client for the `/stations` endpoints; records and deletes the stations it creates |
| `api/payloads.py`        | Test data builders                                                                |
| `tests/conftest.py`      | Fixtures, API key loading and check                                               |
| `tests/test_*.py`        | Tests for create, read, update, delete and authorization                          |

### Performance tests (k6)

A k6 load test in which 1000 virtual users open the [QuickPizza](https://quickpizza.grafana.com) homepage within 15 seconds, measuring response time before, during and after the load. QuickPizza is a demo application Grafana Labs hosts for load-testing practice.

**Requirements:** [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/). No credentials are needed.

Run from the repository root, because k6 resolves the output paths from the folder it is started in:

```bash
k6 run performance-tests/load-test.js
```

The k6 summary is written to `performance-tests/results/summary.txt`, next to the captured HTTP/S responses in `responses.txt`. The test design, results and analysis are in [performance-tests/README.md](performance-tests/README.md).

## Credentials

No credentials are stored in this repository.

### API tests

The API tests need an OpenWeatherMap API key:

1. Sign up for a free account at https://home.openweathermap.org/users/sign_up.
2. Copy your key from https://home.openweathermap.org/api_keys. A new key can take up to about 2 hours to start working; until then requests return 401.
3. Put the key in `api-tests/.env` as `OWM_API_KEY=<your key>`. `.env` is gitignored, so it is never committed.

Every test needs the key. Without it, pytest stops before running anything and says how to set it.

| Variable       | Required | Purpose                                                                        |
| -------------- | -------- | ------------------------------------------------------------------------------ |
| `OWM_API_KEY`  | Yes      | OpenWeatherMap API key                                                         |
| `OWM_BASE_URL` | No       | Overrides the API base URL (default `https://api.openweathermap.org/data/3.0`) |

### UI tests

The UI tests need a registered account on the storefront, plus a second one for failed-login tests. Provide their details:

- **Locally:** in `ui-tests/cypress.env.json`, copied from `cypress.env.example.json`. It is gitignored, so it is never committed.
- **In CI:** as repository secrets, under **Settings → Secrets and variables → Actions → New repository secret**.

| `cypress.env.json` key | GitHub secret                 | Purpose                                                                       |
| ---------------------- | ----------------------------- | ----------------------------------------------------------------------------- |
| `username`             | `CYPRESS_USER_EMAIL`          | Email of the account most tests log in with                                   |
| `password`             | `CYPRESS_USER_PASSWORD`       | Its password                                                                  |
| `negativeUsername`     | `CYPRESS_NEGATIVE_USER_EMAIL` | A separate account for failed-login tests, so lockouts never hit the main one |

Recording to Cypress Cloud also needs the project's record key, `CYPRESS_RECORD_KEY`. It is optional, and it is never put in `cypress.env.json` or committed: export it in your shell for local runs, and add it as a repository secret for CI.

## Continuous Integration

CI covers the **UI tests only**. The API and performance tests are run locally.

### GitHub Actions

CI runs on GitHub Actions, on GitHub's free hosted runners. There are two separate builds, each a workflow of its own; both call the shared steps in [`.github/workflows/cypress-run.yml`](.github/workflows/cypress-run.yml): lint (ESLint, failing on warnings such as a leftover `.only`, and a Prettier check), then the Cypress suite in Chrome.

| Workflow                                                                             | Runs on                                                                                                        | What it tests                                 |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| **UI smoke tests** ([`ui-smoke.yml`](.github/workflows/ui-smoke.yml))                | Pull requests and pushes to `main` that change `ui-tests/` or the smoke workflow; weekly schedule; manual runs | Only the `@smoke` tests, without `@known-bug` |
| **UI regression tests** ([`ui-regression.yml`](.github/workflows/ui-regression.yml)) | Weekly schedule; manual runs                                                                                   | Every test except `@smoke` and `@known-bug`   |

Both are scheduled weekly (Monday 02:00 UTC), so together they run the whole suite except the `@known-bug` tests. The schedule is weekly rather than nightly to stay inside the free Actions minutes of a private repository; change the `cron` in the workflows to run them more often.

**Running a build by hand:** **Actions → UI smoke tests** or **UI regression tests → Run workflow**, or from the terminal: `gh workflow run "UI regression tests" --ref main`. Each runs only its own suite: regression does not run smoke first.

The Cypress jobs run on `ubuntu-latest`, which has Chrome preinstalled, with Node 24. They share one concurrency group, `storefront-account`, across both workflows, so two runs never use the storefront account at the same time: a run started while another is using the account waits for it. A failed test is retried once in CI. A newer push to the same branch or pull request cancels a smoke run still in progress.

**Secrets:** the three account secrets listed under [Credentials → UI tests](#ui-tests) are required. `CYPRESS_RECORD_KEY` is optional (see below).

**Reports:** each Cypress job writes a results table to the run's summary page: passed, failed and skipped tests per spec, and the name and error of each failed test, readable in the browser without downloading anything. The full Mochawesome HTML report, with a screenshot of each failure embedded, is uploaded as a single file (`cypress-smoke-report.html`, `cypress-regression-report.html`), not a zip, and kept for 14 days. The summary links to it; it opens in any browser. Videos are turned off in CI.

### Cypress Cloud

When the `CYPRESS_RECORD_KEY` secret is set, both Cypress jobs also record their runs to [Cypress Cloud](https://cloud.cypress.io), tagged `smoke` or `regression`, so the run history, failures and screenshots of every CI build can be browsed in one place. The Cypress step's log links to each recorded run. Without the secret, the jobs run exactly as before and record nothing. CI runs have no videos in Cypress Cloud, because videos are turned off in CI.

Recorded test results count against the Cypress Cloud plan's monthly limit; the free plan has a cap, so check it before running the suites more often.

**Setting it up on GitHub:**

1. Create an empty **private** repository on GitHub (no README, `.gitignore` or license).
2. Push this repository to it:
   ```bash
   git remote add github git@github.com:<your-user>/<repo>.git
   git push github main
   ```
3. Add the three secrets (see [Credentials → UI tests](#ui-tests)), and `CYPRESS_RECORD_KEY` to record runs to Cypress Cloud.
4. Start a run from **Actions → UI smoke tests** (or **UI regression tests**) **→ Run workflow**. The first push only starts a smoke run if it changes `ui-tests/` or the smoke workflow.
