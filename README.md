# OrangeHRM Test Automation — Playwright + TypeScript

[![Playwright Tests](https://github.com/Nikhil-sdet-org/orangehrm/actions/workflows/playwright.yml/badge.svg)](https://github.com/Nikhil-sdet-org/orangehrm/actions/workflows/playwright.yml)
![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Allure](https://img.shields.io/badge/Report-Allure-orange)

An end-to-end **UI and REST API** test automation framework for [OrangeHRM](https://opensource-demo.orangehrmlive.com), an open-source HR management app.
It is built with Playwright and TypeScript and runs in GitHub Actions on every push and every night.

---

## Highlights

- **UI + API in one framework.** The UI tests use the Page Object Model. The API tests use a layered design: request handler → API clients → specs.
- **Hybrid tests.** Test data is created through the API and then checked in the UI (see `QA-602`). This makes the tests faster and more reliable than setting everything up through the UI.
- **JSON schema validation.** Every API response is checked against a JSON schema with [AJV](https://ajv.js.org/), using custom matchers (`shouldMatchSchema`, `shouldEqual`).
- **Self-cleaning tests.** Any data a test creates is deleted in `try/finally`, so the shared demo stays clean even when a test fails.
- **Dynamic and per-environment test data.** Data is generated with Faker, and the test data has separate sets for `qa`, `rc` and `regression`, picked with `TEST_ENV`.
- **Stable locators.** Locators are role- and label-based (`getByRole`, `getByLabel`) wherever the app allows it.
- **CI/CD.** GitHub Actions runs separate API and UI jobs, type-checks first, runs nightly, and uploads reports, traces, screenshots and videos of failures.
- **Reporting.** Playwright HTML report and an Allure report with a step-by-step timeline.

---

## Tech stack

| Area | Tool |
|---|---|
| Test runner / browser automation | Playwright Test |
| Language | TypeScript |
| API schema validation | AJV |
| Test data | @faker-js/faker |
| Reporting | Playwright HTML, Allure |
| Config | dotenv |
| CI | GitHub Actions |

---

## Project structure

```
orangehrm/
├── .github/workflows/playwright.yml   # CI: API + UI jobs, nightly schedule
├── playwright.config.ts               # projects (api, chromium), reporters, timeouts
├── allurerc.mjs                       # Allure report config
├── tests/
│   ├── API/
│   │   ├── auth/                      # login API tests
│   │   └── pim/                       # employee API tests
│   └── UI/
│       ├── admin/                     # job titles, qualifications
│       ├── my-info/                   # personal details, emergency contacts
│       ├── pim/                       # employee list (UI + API)
│       └── recruitment/               # candidates, vacancies
└── playwright-utils/
    ├── API/
    │   ├── core/                      # request handler, schema validator, custom expect, logger
    │   ├── clients/                   # API clients per module (auth, admin, pim)
    │   ├── fixtures/                  # signed-in API session fixture
    │   ├── helpers/                   # session creation, data generator
    │   ├── request-objects/           # request payload templates
    │   ├── response-schemas/          # JSON schemas per endpoint
    │   └── test-data/                 # per-environment API test data
    └── UI/
        ├── pages/                     # page objects per module
        ├── helpers/                   # shared UI methods, API helper for UI tests
        └── test-data/                 # per-environment UI test data
```

---

## Test coverage

| ID | Type | Module | Scenario |
|---|---|---|---|
| QA-101 | UI | My Info | Update personal details, custom fields, attachments and contact details |
| QA-102 | UI | My Info | Add an emergency contact |
| QA-201 | UI | Recruitment | Add a candidate and find it in the candidates list |
| QA-202 | UI | Recruitment | Take a candidate on a new vacancy from application to hire, checking every stage in the history |
| QA-301 | API | Auth | Sign in through the API and confirm the session belongs to that user |
| QA-302 | API | Auth | Sign-in with a wrong password / unknown username is rejected (data-driven) |
| QA-401 | UI | Admin | Add a skill and see it in the skills list |
| QA-411 | UI | Admin | Add a job title with a specification image |
| QA-412 | UI | Admin → Recruitment | A new job title shows up in the Recruitment Job Title filter |
| QA-601 | API | PIM | Add an employee, read it back, find it, delete it |
| QA-602 | UI + API | PIM | Employee created through the API can be searched in the UI and is gone once deleted |

Tests are tagged `@sanity` and `@regression` so you can run a subset.

---

## Getting started

### Prerequisites
- Node.js 18 or later (LTS recommended)
- Git

### Install

```bash
git clone https://github.com/Nikhil-sdet-org/orangehrm.git
cd orangehrm
npm ci
npx playwright install chromium
```

### Configure credentials

The config reads `.env/.demo.env`, which is gitignored. Create it from the example:

```bash
mkdir -p .env
cp .env.example .env/.demo.env
```

Then fill in `TEST_USERNAME` and `TEST_PASSWORD`. The public demo shows its credentials on its login page.

---

## Running the tests

```bash
npm test                                   # everything (API + UI)
npx playwright test --project=api          # API tests only
npx playwright test --project=chromium     # UI tests only
npx playwright test --grep @sanity         # sanity subset
npx playwright test -g "QA-601"            # a single test by ID
npm run headed                             # watch the browser
npm run ui                                 # Playwright UI mode
npm run typecheck                          # TypeScript check
```

To use another test data set: `TEST_ENV=rc npm test` (default is `qa`).

---

## Reports

**Playwright HTML report**
```bash
npm run report
```

**Allure report**
```bash
npm run test:allure     # clean, run the tests, generate the report
npm run allure:open
```

<!-- Add a screenshot of your Allure report here, for example:
![Allure report](docs/allure-report.png) -->

---

## CI/CD

The workflow in `.github/workflows/playwright.yml` runs:
- on every push and pull request to `main`
- every night at 02:00 UTC, to catch changes on the demo site

It has two jobs:
1. **API tests.** Type check first, then the API suite. No browser is installed.
2. **UI tests (Chromium).** Installs Chromium and runs the UI suite.

Both jobs upload the HTML report. When a UI test fails, its traces, screenshots and videos are uploaded too.
Credentials come from the repository secrets `TEST_USERNAME` and `TEST_PASSWORD`.

---

## Author

**Nikhil** — QA / SDET
<!-- Add your LinkedIn link here: [LinkedIn](https://www.linkedin.com/in/your-profile) -->
