[![Playwright Tests](https://github.com/lmdvhubgit92/saucedemo-playwright/actions/workflows/playwright.yml/badge.svg)](https://github.com/lmdvhubgit92/saucedemo-playwright/actions/workflows/playwright.yml)
# SauceDemo Playwright Automation

An end-to-end UI automation project for validating key shopping workflows in the SauceDemo demo
application. Built with Playwright and TypeScript, it focuses on readable tests, reusable page
objects, and reliable CI feedback.

## What This Project Tests

The suite covers authentication—including missing username and password validation—catalog sorting,
cart updates and persistence, and checkout totals and required-field validation. The application
under test is [SauceDemo](https://www.saucedemo.com). The scope, test scenarios, priorities, and
associated risks are documented in [`docs/test-plan.md`](docs/test-plan.md).

## Test Coverage

| Spec file | Tests | `@smoke` | `@regression` |
| --- | ---: | ---: | ---: |
| `login.spec.ts` | 7 | 1 | 6 |
| `catalog.spec.ts` | 4 | 0 | 4 |
| `cart.spec.ts` | 5 | 1 | 4 |
| `checkout.spec.ts` | 4 | 1 | 3 |
| `logout.spec.ts` | 1 | 0 | 1 |
| **Total** | **21** | **3** | **18** |

## Architecture and Practices

- **Page Object Model:** reusable page interactions and locators live in `pages/`.
- **Reusable authenticated session:** `tests/auth.setup.ts` signs in and saves Playwright
  `storageState` to `.auth/standard-user.json`; the authenticated Chromium project reuses it.
- **Centralized data:** checkout field-validation scenarios are maintained in
  `test-data/checkout-data.ts`.
- **Shared utilities:** `pages/price.utils.ts` parses displayed prices consistently.
- **Test labels:** `@smoke` marks critical-path checks and `@regression` marks broader functional
  coverage.
- **Test planning:** the current plan and risk coverage are in `docs/test-plan.md`. `specs/` is
  reserved for test-plan files.
- **Playwright agents:** `.github/agents/` contains Planner, Generator, and Healer agent
  definitions for test planning, creation, and debugging.

## Quality and CI

- Type-checking: `npx tsc --noEmit`.
- Linting and formatting: ESLint with `eslint-plugin-playwright`, plus Prettier.
- GitHub Actions workflow: `.github/workflows/playwright.yml` runs on pushes and pull requests to
  `main` and `master`, checks types, installs Chromium, runs the tests, and uploads the Playwright
  report and test results.
- Configuration: local settings are loaded from `.env` using the variable names in
  `.env.example`. In CI, configure `BASE_URL`, `STANDARD_USER`, `SAUCE_PASSWORD`, and
  `LOCKED_OUT_USER` as GitHub Secrets. Do not commit `.env`.

## Getting Started

Requires Node.js (the CI workflow uses the current LTS release).

```sh
npm ci
cp .env.example .env
npx playwright install chromium
```

Edit `.env` with the appropriate SauceDemo values before running tests.

## Useful Commands

```sh
npx playwright test
npm test
npx playwright test --grep @smoke
npm run test:smoke
npx playwright test --grep @regression
npm run test:regression
npx playwright show-report
npx tsc --noEmit
npm run typecheck
npm run lint
npm run format:check
npm run format
```

## Author

Luis Manuel de Veer - QA Analyst | [LinkedIn](https://www.linkedin.com/in/luisdeveer)