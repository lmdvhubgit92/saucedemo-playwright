import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['node_modules/**', 'playwright-report/**', 'test-results/**', '.auth/**'],
  },
  {
    files: ['pages/**/*.ts', 'tests/**/*.ts', 'test-data/**/*.ts'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      playwright.configs['flat/recommended'],
      eslintConfigPrettier,
    ],
  },
  {
    files: ['tests/seed.spec.ts'],
    rules: {
      // This generated seed is a placeholder, not a runnable assertion test.
      'playwright/expect-expect': 'off',
    },
  },
);
