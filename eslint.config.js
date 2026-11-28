// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const { createConfig: createBoundariesConfig } = require('eslint-plugin-boundaries/config');

module.exports = defineConfig([
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        [
          {
            type: 'element',
            prefix: 'app',
            style: 'kebab-case',
          },
          {
            type: 'attribute',
            prefix: 'app',
            style: 'camelCase',
          },
        ],
      ],
    },
  },

  // Architecture boundaries
  {
    files: ['src/app/**/*.ts'],

    settings: {
      'import/resolver': {
        typescript: {
          project: './tsconfig.json',
        },
      },
    },
  },

  createBoundariesConfig({
    files: ['src/app/**/*.ts'],

    settings: {
      'boundaries/elements': [
        { type: 'entity', pattern: 'src/app/entities/*' },
        { type: 'feature', pattern: 'src/app/features/*' },
        { type: 'page', pattern: 'src/app/pages/*' },
        { type: 'layout', pattern: 'src/app/layout' },
        { type: 'shared', pattern: 'src/app/shared' },
        { type: 'app', pattern: 'src/app' },
      ],
    },

    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',

          policies: [
            {
              from: { element: { type: 'app' } },
              allow: {
                to: [
                  { element: { type: ['layout', 'page', 'shared'] } },
                  {
                    element: {
                      type: ['entity', 'feature'],
                      fileInternalPath: 'index.ts',
                    },
                  },
                ],
              },
            },
            {
              from: { element: { type: ['layout', 'page'] } },
              allow: {
                to: [
                  { element: { type: 'shared' } },
                  {
                    element: {
                      type: ['feature', 'entity'],
                      fileInternalPath: 'index.ts',
                    },
                  },
                ],
              },
            },
            {
              from: { element: { type: 'feature' } },
              allow: {
                to: [
                  { element: { type: 'shared' } },
                  {
                    element: {
                      type: 'entity',
                      fileInternalPath: 'index.ts',
                    },
                  },
                ],
              },
            },
            {
              from: { element: { type: 'entity' } },
              allow: {
                to: { element: { type: 'shared' } },
              },
            },
          ],
        },
      ],
    },
  }),

  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {},
  },
]);
