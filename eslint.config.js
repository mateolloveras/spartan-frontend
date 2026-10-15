// @ts-check
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

const LAYER = (names) => ({
  regex: `^(\\.\\./)+(${names})(/|$)`,
  message: 'Dependencia entre capas no permitida (ver docs/decisions.md).',
});

const restrict = (files, patterns, ignores = []) => ({
  files,
  ignores,
  rules: { 'no-restricted-imports': ['error', { patterns }] },
});

module.exports = defineConfig([
  { ignores: ['dist/', '.angular/', 'coverage/', '.verify/', 'spartan-design/'] },
  {
    files: ['**/*.ts'],
    extends: [
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: ['app', 'sg'], style: 'kebab-case' },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: ['app', 'sg'], style: 'camelCase' },
      ],
      '@angular-eslint/component-class-suffix': 'off',
      '@angular-eslint/directive-class-suffix': 'off',
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {},
  },
  // Reglas de dependencia entre capas
  restrict(['src/app/core/**/*.ts'], [
    { group: ['@angular/**', '@jsverse/**'], message: 'core/ no puede depender de Angular ni de librerías de UI.' },
    LAYER('data|features|layout'),
    { regex: '^(\\.\\./){2,}shared(/|$)', message: 'core/ no puede depender de shared/.' },
  ]),
  restrict(['src/app/shared/**/*.ts'], [LAYER('data|features|layout')]),
  restrict(['src/app/features/**/*.ts'], [LAYER('data')], ['**/*.spec.ts']),
  restrict(['src/app/layout/**/*.ts'], [LAYER('data|features')]),
  restrict(['src/app/data/**/*.ts'], [
    LAYER('features|layout'),
    { regex: '(\\.\\./)+shared/ui(/|$)', message: 'data/ no puede depender de shared/ui.' },
  ]),
]);
