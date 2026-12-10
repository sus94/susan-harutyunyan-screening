# Toptal QA Automation Project

A comprehensive QA automation project demonstrating UI testing, REST API testing, and performance testing.

## Technology Stack

- **UI Automation:** Cypress, JavaScript
- **API Automation:** Python, Pytest, Requests
- **Performance Testing:** k6
- **Reporting:** Mochawesome, Pytest HTML
- **CI/CD:** GitLab CI/CD

## Project Structure

- `ui-tests/` — E-commerce UI automation; test plan, test cases and bug reports in `ui-tests/docs/`
- `api-tests/` — REST API automation; test cases and bug reports in `api-tests/docs/`
- `performance-tests/` — HTTP load testing; design, results and analysis in `performance-tests/README.md`
- `.gitlab-ci.yml` — GitLab CI/CD pipeline for the UI tests

## Execution

### UI tests (Cypress)

These tests cover the [LambdaTest E-commerce Playground](https://ecommerce-playground.lambdatest.io), a demo storefront: login, forgotten password, search, cart and checkout. They run against the live site.

**Requirements:**

- Node.js 22 or newer, and npm (Cypress 16 does not support older versions)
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
| `npm run cy:run:regression`       | Every test except the `@smoke` ones                                                           |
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

A k6 load test over HTTPS in which 1000 users visit the [QuickPizza](https://quickpizza.grafana.com) homepage within 15 seconds, measuring response time before, during and after the load. QuickPizza is a demo application Grafana Labs hosts for load-testing practice.

**Requirements:** [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/). No credentials are needed.

Run from the repository root, because k6 resolves the output path from the folder it is started in:

```bash
k6 run performance-tests/load-test.js
```

The run takes about 55 seconds. It fails if more than 1% of visits fail, or if the p95 response time goes over 1 s, either for the 1000 users or for a single visitor measured during the load.

**Documentation:**

- [Test design, results and analysis](performance-tests/README.md)
- [k6 summary of the run](performance-tests/results/summary.txt): rewritten on every run
- [Captured HTTP/S responses](performance-tests/results/responses.txt): the responses analysed in the README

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

The UI suite runs as two builds:

- **Smoke** (`ui:smoke`): only the `@smoke` tests, for fast feedback on every merge request and push to `main`.
- **Regression** (`ui:regression`): every test **except** `@smoke`, on a nightly or weekly schedule.

| Pipeline                                           | `ui:lint` | `ui:smoke` | `ui:regression` |
| -------------------------------------------------- | :-------: | :--------: | :-------------: |
| Merge request, push to `main` (1)                  |    Yes    |    Yes     |       No        |
| Schedule                                           |    No     |    Yes     |       Yes       |
| Manual run (**Build → Pipelines → Run pipeline**)  |    Yes    |    Yes     |       No        |
| Manual run with variable `RUN_REGRESSION` = `true` |    Yes    |    Yes     |       Yes       |

(1) Only if a file under `ui-tests/` or `.gitlab-ci.yml` changed. A push to a branch without an open merge request starts no pipeline, and a newer push cancels a pipeline that is still running (except a regression run).

A scheduled pipeline runs smoke and regression together, so it covers the whole suite. `ui:lint` (`npm run lint`, which fails on warnings such as a leftover `.only`, plus the Prettier check) runs on Node alone; the test jobs run in Chrome inside the `cypress/included` Docker image. The same filters run locally with `npm run cy:run:smoke` and `npm run cy:run:regression`.

**Setting up the schedule:** in **Build → Pipeline schedules → New schedule**, target the default branch with a cron expression such as `0 2 * * *` (nightly at 02:00) or `0 2 * * 1` (weekly, Monday at 02:00).

**Known bugs:** the `@known-bug` tests fail their build until their defects are fixed (see [UI tests](#ui-tests-cypress)). One of them, TC-CART-001 (BUG-004), is also `@smoke`, so the smoke build fails until BUG-004 is fixed. In CI each failing test is retried once (`retries.runMode` is 1 when `CI` is set, 0 locally), to absorb blips from the third-party storefront.

**Variables:** the three account variables listed under [Credentials → UI tests](#ui-tests) are required. Set them to _Masked_ but **not** _Protected_: protected variables reach only protected branches, so merge request pipelines would run without them.

**One account, one run at a time:** every run logs in with the same storefront account, so `ui:smoke` and `ui:regression` share a GitLab `resource_group` and never run at the same time, in any pipeline.

**Cypress Cloud (optional):** set `CYPRESS_RECORD_KEY` and `CYPRESS_PROJECT_ID` to run regression as `ui:regression:cloud` instead, which records the run to Cypress Cloud. It runs on a single machine, without parallelization: every test uses the same storefront account, so tests running side by side would interfere with each other.

**Reports:** each test job uploads the Mochawesome HTML report and failure screenshots as job artifacts, kept for 14 days (videos are turned off in CI to keep artifacts small). Open the smoke report from the MR widget (**Cypress smoke report**), or any report from the job page (**Browse → ui-tests/cypress/reports/html/index.html**). A JUnit report is also uploaded, so failed tests appear in the merge request's test summary and the pipeline's **Tests** tab.
