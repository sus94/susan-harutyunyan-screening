# Toptal QA Automation Project

A comprehensive QA automation project demonstrating UI testing, REST API testing, and performance testing.

| Suite                                      | Target                                                                          | Tooling             | Runs in CI |
| ------------------------------------------ | ------------------------------------------------------------------------------- | ------------------- | ---------- |
| [UI tests](#ui-tests-cypress)              | [LambdaTest E-commerce Playground](https://ecommerce-playground.lambdatest.io)  | Cypress, JavaScript | Yes        |
| [API tests](#api-tests-pytest)             | [OpenWeatherMap Weather Stations API v3.0](https://openweathermap.org/stations) | Python, pytest      | No         |
| [Performance tests](#performance-tests-k6) | [QuickPizza](https://quickpizza.grafana.com) homepage                           | k6                  | No         |

**Contents:** [Technology Stack](#technology-stack) · [Project Structure](#project-structure) · [Execution](#execution) · [Credentials](#credentials) · [Continuous Integration](#continuous-integration-gitlab-cicd)

## Technology Stack

- **UI Automation:** Cypress, JavaScript, `@cypress/grep`, ESLint, Prettier
- **API Automation:** Python, pytest, Requests
- **Performance Testing:** k6
- **Reporting:** Mochawesome, pytest-html
- **CI/CD:** GitLab CI/CD (UI tests only)

## Project Structure

| Path                 | Contents                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------ |
| `ui-tests/`          | E-commerce UI automation, with its [test plan, test cases and bug reports](ui-tests/docs/) |
| `api-tests/`         | REST API automation, with its [test cases and bug reports](api-tests/docs/)                |
| `performance-tests/` | HTTP load test, its results and [analysis](performance-tests/README.md)                    |
| `.gitlab-ci.yml`     | GitLab CI/CD pipeline                                                                      |

## Execution

### UI tests (Cypress)

These tests cover the [LambdaTest E-commerce Playground](https://ecommerce-playground.lambdatest.io), a demo storefront: login, forgotten password, search, cart and checkout. They run against the live site.

**Requirements:**

- Node.js 20.19 or newer, and npm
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
| `npm run cy:run:smoke`            | Only the `@smoke` tests (Critical-priority cases)                                             |
| `npm run cy:run:known-bugs`       | Only the `@known-bug` tests (see below)                                                       |
| `npm run report:open`             | Open the Mochawesome HTML report (macOS; on Windows: `start cypress\reports\html\index.html`) |
| `npm run lint` / `lint:fix`       | ESLint check / autofix                                                                        |
| `npm run format:check` / `format` | Prettier check / rewrite                                                                      |

**Known failures:** tests tagged `@known-bug` cover open defects and include the bug id in their title, e.g. `[BUG-001]`. They assert the correct behaviour, so they **fail until the defect is fixed**; a full run is expected to report them as failures. Run them on their own with `npm run cy:run:known-bugs` to check whether a defect has been fixed.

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
| `cypress.config.js` | Base URL, timeouts, reporter and plugin setup              |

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
k6 run --out csv=performance-tests/results/raw.csv performance-tests/load-test.js
```

Results are written to `performance-tests/results/`. The test design, results and analysis are in [performance-tests/README.md](performance-tests/README.md).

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
- **In CI:** as GitLab CI/CD variables set to _Masked_. A project Maintainer adds them under **Settings → CI/CD → Variables**.

| `cypress.env.json` key | CI/CD variable                | Purpose                                                                       |
| ---------------------- | ----------------------------- | ----------------------------------------------------------------------------- |
| `username`             | `CYPRESS_USER_EMAIL`          | Email of the account most tests log in with                                   |
| `password`             | `CYPRESS_USER_PASSWORD`       | Its password                                                                  |
| `negativeUsername`     | `CYPRESS_NEGATIVE_USER_EMAIL` | A separate account for failed-login tests, so lockouts never hit the main one |

## Continuous Integration (GitLab CI/CD)

The pipeline is defined in [`.gitlab-ci.yml`](.gitlab-ci.yml) and covers the **UI tests only**. The API and performance tests are run locally.

A pipeline starts on merge requests, pushes to `main`, scheduled pipelines and manual runs (**Build → Pipelines → Run pipeline**). On merge requests and pushes, the UI jobs run only if a file under `ui-tests/` or `.gitlab-ci.yml` changed; scheduled and manual pipelines always run them.

| Job            | Stage | What it does                                                                             |
| -------------- | ----- | ---------------------------------------------------------------------------------------- |
| `ui:lint`      | lint  | ESLint (fails on warnings, e.g. a leftover `.only`) and Prettier check                   |
| `ui:e2e`       | test  | Runs the whole Cypress suite in Chrome inside the `cypress/included` Docker image        |
| `ui:e2e:cloud` | test  | _Optional:_ records the run to Cypress Cloud, splitting specs across 2 parallel machines |

Because `ui:e2e` runs the whole suite, the `@known-bug` tests fail it until their defects are fixed (see [UI tests](#ui-tests-cypress)).

**Variables:** the three account variables listed under [Credentials → UI tests](#ui-tests) are required.

**Cypress Cloud (optional):** set `CYPRESS_RECORD_KEY` and `CYPRESS_PROJECT_ID`. The `ui:e2e:cloud` job is added to the pipeline only when `CYPRESS_RECORD_KEY` is set. On merge requests it is a manual job that may fail without blocking; on `main`, scheduled and manual pipelines it runs automatically.

**Reports:** each `ui:e2e` run uploads the Mochawesome HTML report, failure screenshots and videos as job artifacts, kept for 14 days. Open them from the MR widget (**Cypress HTML report**) or the job page (**Browse → ui-tests/cypress/reports/html/index.html**).
