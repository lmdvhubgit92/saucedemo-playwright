# SauceDemo E2E Automation Test Plan

## 1. Objective and Context

This plan describes automated validation of critical business workflows in the **SauceDemo** web
store, including authentication, catalog navigation, cart management, and checkout. It aims to
support stable execution, fast CI/CD feedback, and traceability when tests fail.

- **Application under test (AUT):** SauceDemo (`https://www.saucedemo.com`)
- **Test types:** End-to-end (E2E) functional UI and access-control tests.
- **Technology stack:** Playwright, TypeScript, the Page Object Model (POM), and GitHub Actions
  (CI/CD).

---

## 2. Current Scope / Implemented Coverage

Current coverage consists of scenarios implemented in `tests/`:

- **Authentication and session (TC-01–TC-05, TC-12–TC-14):** successful login, incorrect password,
  empty username, empty password, both fields empty, locked-out user, accessing inventory without a
  session, and logging out from the sidebar menu.
- **Catalog (TC-06–TC-07):** sorting by price (low to high and high to low) and by name (A–Z and
  Z–A).
- **Cart (TC-08–TC-09):** adding multiple products and checking the cart count; removing products
  from the catalog or cart; preserving cart state after reload and when switching between inventory
  and cart.
- **Checkout (TC-10–TC-11):** completing a purchase and checking the subtotal, tax, total, and
  confirmation; validating required first name, last name, and postal code fields.

### Out of Scope

- Load, stress, and performance testing.
- Offensive security testing (XSS, SQLi).
- Testing intentional bugs in special demo users (e.g., `problem_user` or `visual_user`), unless a
  separate exploratory suite is added and its findings documented.

---

## 3. Test Strategy and Architecture

- **Current execution:** the workflow runs the complete suite in Chromium on pushes and pull
  requests to `main` and `master`.
- **Independence and speed (`storageState`):**
  - Login tests exercise the authentication UI directly.
  - Authenticated tests reuse the session created by `tests/auth.setup.ts` through `storageState`;
    interactive login is also tested separately.
- **Locators and stability:** use accessible locators (`getByRole`, `getByText`) and application
  `data-test` selectors where needed. Tests do not use fixed waits (`waitForTimeout`).

---

## 4. Coverage and Risk Matrix

| ID | Feature / HU | Test Scenario | Priority | Type / Tag | Risk Mitigated |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | HU-01 Auth | Successful login with `standard_user` | High (P1) | `@smoke` | Users cannot access the application |
| **TC-02** | HU-01 Auth | Login fails with an incorrect password | High (P1) | `@regression` | Credential validation fails |
| **TC-03** | HU-01 Auth | Login with a locked-out user (`locked_out_user`) | High (P1) | `@regression` | Restricted accounts gain access |
| **TC-04** | HU-01 Auth | Direct access to `/inventory.html` without a session | Medium (P2) | `@regression` | Private routes are exposed without authentication |
| **TC-05** | HU-01 Auth | Log out using the sidebar menu | Medium (P2) | `@regression` | Session remains active after logout |
| **TC-06** | HU-02 Catalog | Sort by price (low to high and high to low) | Medium (P2) | `@regression` | Product prices are displayed in the wrong order |
| **TC-07** | HU-02 Catalog | Sort by name (A to Z and Z to A) | Low (P3) | `@regression` | Products are sorted alphabetically incorrectly |
| **TC-08** | HU-03 Cart | Add multiple products and verify the cart count | High (P1) | `@smoke` | Selected items are lost |
| **TC-09** | HU-03 Cart | Remove products from the catalog/cart and preserve cart state after reload or view changes | Medium (P2) | `@regression` | Cart state becomes inconsistent or is lost |
| **TC-10** | HU-04 Checkout | Complete a purchase (E2E) and verify totals | High (P1) | `@smoke` | Customers cannot complete purchases |
| **TC-11** | HU-04 Checkout | Validate required fields in Checkout Step 1 | Medium (P2) | `@regression` | Orders are submitted without required information |
| **TC-12** | HU-01 Auth | Login fails with an empty username | Medium (P2) | `@regression` | Authentication accepts a missing username |
| **TC-13** | HU-01 Auth | Login fails with an empty password | Medium (P2) | `@regression` | Authentication accepts a missing password |
| **TC-14** | HU-01 Auth | Login fails with both username and password empty | Medium (P2) | `@regression` | Authentication accepts missing credentials |

### Tagging Convention

Functional tests use the tag from this matrix in their title: `@smoke` for critical workflows and
`@regression` for other scenarios. `tests/auth.setup.ts` prepares a reusable session, and
`tests/seed.spec.ts` is a code-generation placeholder; both are support files, not tagged functional
scenarios.

---

## 5. Environments, Browsers, and CI/CD Strategy

- **Implemented browser:** Chromium. Firefox and WebKit are not enabled or validated in the current
  configuration.
- **Data and secrets:** credentials are supplied through environment variables (`.env` locally and
  GitHub Secrets in CI), with a versioned `.env.example` template.
- **Evidence and debugging:**
  - `trace: 'on-first-retry'`
  - `screenshot: 'only-on-failure'`
  - `video: 'retain-on-failure'`
  - The workflow uploads `playwright-report/` and `test-results/` as artifacts when the job finishes,
    unless it is cancelled.

## 6. Next Steps

- Enable and validate Firefox and WebKit execution, including in CI.
- Add product-detail coverage for navigation, information validation, and available actions.

## 7. Entry and Exit Criteria

- **Entry criteria:** SauceDemo is available, Node.js LTS is configured, dependencies are installed,
  and required environment variables are defined.
- **Exit criteria (suite definition of done):**
  - 100% of `@smoke` cases pass in CI.
  - No unexplored flaky tests; tests do not depend on execution order or fixed delays.
  - Code has been reviewed with the linter/formatter (ESLint + Prettier), and `README.md` and
    `docs/test-plan.md` are up to date.