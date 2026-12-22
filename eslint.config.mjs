import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { importX } from 'eslint-plugin-import-x';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import n from 'eslint-plugin-n';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import security from 'eslint-plugin-security';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';
import tseslint from 'typescript-eslint';

import local from './apps/backend/eslint-rules/index.js';

const ROOT = import.meta.dirname;

const TEST_FILES = ['**/*.test.{ts,tsx,js}', '**/test/**'];
const CONFIG_FILES = ['*.config.{ts,mjs,js}', '**/*.config.{ts,mjs,js}'];

// Code that runs in both the browser and Node must not pull in either side's libraries.
const ISOMORPHIC_BANNED = {
  paths: ['express', 'sequelize', 'sequelize-typescript', 'winston', 'react', 'react-dom'].map(
    (name) => ({ name, message: 'This package must stay free of server and UI libraries.' }),
  ),
  patterns: [{ group: ['node:*', 'fs', 'path'], message: 'No Node built-ins here.' }],
};

export default defineConfig(
  globalIgnores(['**/dist/**', '**/coverage/**', 'apps/frontend/public/**']),

  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  importX.flatConfigs.recommended,
  importX.flatConfigs.typescript,
  security.configs.recommended,

  {
    name: 'project/base',
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ['vitest.config.ts'] },
        tsconfigRootDir: ROOT,
      },
    },
    settings: {
      'import-x/resolver-next': [
        createTypeScriptImportResolver({
          project: ['apps/*/tsconfig.json', 'packages/*/tsconfig.json'],
          noWarnOnMultipleProjects: true,
        }),
      ],
    },
    plugins: {
      'unused-imports': unusedImports,
      'simple-import-sort': simpleImportSort,
    },
    rules: {
      'no-console': 'error',
      eqeqeq: ['error', 'always'],
      'no-implicit-coercion': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      'no-eval': 'error',
      'no-new-func': 'error',
      'no-param-reassign': ['error', { props: false }],

      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/consistent-type-definitions': 'off',
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'typeAlias', format: ['PascalCase'], prefix: ['T'] },
        { selector: 'interface', format: ['PascalCase'] },
      ],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/require-await': 'error',
      '@typescript-eslint/return-await': ['error', 'in-try-catch'],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/explicit-module-boundary-types': 'error',

      '@typescript-eslint/no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'error',
        { args: 'after-used', argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],

      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      // TypeScript already checks these, and they misfire on CommonJS packages.
      'import-x/default': 'off',
      'import-x/named': 'off',
      'import-x/namespace': 'off',
      'import-x/no-named-as-default': 'off',
      'import-x/no-named-as-default-member': 'off',
      'import-x/no-cycle': 'error',
      'import-x/no-self-import': 'error',
      'import-x/no-extraneous-dependencies': [
        'error',
        { devDependencies: [...TEST_FILES, ...CONFIG_FILES] },
      ],

      // Flags every obj[key]; too noisy to be useful with typed keys.
      'security/detect-object-injection': 'off',
    },
  },

  {
    name: 'project/plain-js',
    files: ['**/*.{js,mjs,cjs}'],
    extends: [tseslint.configs.disableTypeChecked],
    rules: {
      '@typescript-eslint/explicit-module-boundary-types': 'off',
    },
  },

  {
    name: 'project/node',
    files: ['apps/backend/**', ...CONFIG_FILES, 'api/**'],
    languageOptions: { globals: globals.node },
  },

  {
    name: 'project/root-tooling',
    files: [...CONFIG_FILES, 'api/**', 'apps/backend/eslint-rules/**'],
    rules: {
      'import-x/no-extraneous-dependencies': [
        'error',
        {
          devDependencies: true,
          packageDir: [ROOT, `${ROOT}/apps/backend`, `${ROOT}/apps/frontend`],
        },
      ],
    },
  },

  {
    name: 'project/vercel-entry',
    files: ['api/**'],
    // Points at the bundled API, which only exists after a build.
    rules: { 'import-x/no-unresolved': 'off' },
  },

  {
    name: 'project/api',
    files: ['apps/backend/**/*.ts'],
    plugins: { local, n },
    rules: {
      'local/sequelize-table-prefix': 'error',
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['**/apps/frontend/**', '@sfc/frontend', 'react', 'react-dom'] }] },
      ],
    },
  },

  {
    name: 'project/api-src',
    files: ['apps/backend/src/**/*.ts'],
    ignores: ['apps/backend/src/config/**'],
    rules: {
      'n/no-process-env': 'error',
      'local/no-raw-query': 'error',
      'local/lock-needs-transaction': 'error',
    },
  },

  {
    name: 'project/api-repositories',
    files: ['apps/backend/src/**/*.repository.ts'],
    rules: {
      'local/repository-write-needs-transaction': 'error',
    },
  },

  {
    name: 'project/web',
    files: ['apps/frontend/src/**/*.{ts,tsx}'],
    extends: [
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      jsxA11y.configs.recommended,
    ],
    languageOptions: { globals: globals.browser },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['express', 'sequelize', 'winston'].map((name) => ({
            name,
            message: 'Server-only package.',
          })),
          patterns: [{ group: ['**/apps/backend/**', '@sfc/backend'] }],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'Render text through React; raw HTML is not allowed.',
        },
        {
          selector: "MemberExpression[object.type='MetaProperty'][property.name='env']",
          message: 'Read env values through src/config/env.ts.',
        },
      ],
    },
  },

  {
    name: 'project/web-config',
    files: ['apps/frontend/src/config/**'],
    rules: { 'no-restricted-syntax': 'off' },
  },

  {
    name: 'project/web-logger',
    files: ['apps/frontend/src/lib/logger/**'],
    rules: { 'no-console': 'off' },
  },

  {
    name: 'project/isomorphic-packages',
    files: ['packages/shared/**/*.ts', 'packages/squat-engine/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', ISOMORPHIC_BANNED] },
  },

  {
    name: 'project/tests',
    files: TEST_FILES,
    rules: {
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
    },
  },

  prettierRecommended,

  {
    name: 'project/after-prettier',
    // Braces may be dropped only for single-line bodies.
    rules: { curly: ['error', 'multi-line'] },
  },
);
