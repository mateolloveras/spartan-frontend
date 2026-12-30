// @ts-check
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

const LAYER = (names) => ({
  regex: `^(\\.\\./)+(${names})(/|$)`,
  message: 'Dependencia entre capas no permitida (ver docs/decisions.md).',
});

const KEYCLOAK = {
  group: ['keycloak-js', 'keycloak-js/*'],
  message: 'keycloak-js solo se importa en data/auth/.',
};

const DATA_LAYERS = [
  LAYER('features|layout'),
  { regex: '(\\.\\./)+shared/ui(/|$)', message: 'data/ no puede depender de shared/ui.' },
];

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
  // Reglas de dependencia entre capas. En flat config la regla posterior reemplaza a la anterior.
  restrict(['src/**/*.ts'], [KEYCLOAK], ['src/app/data/auth/**']),
  restrict(
    ['src/app/core/**/*.ts'],
    [
      {
        group: ['@angular/**', '@jsverse/**'],
        message: 'core/ no puede depender de Angular ni de librerías de UI.',
      },
      LAYER('data|features|layout'),
      { regex: '^(\\.\\./){2,}shared(/|$)', message: 'core/ no puede depender de shared/.' },
      KEYCLOAK,
    ],
  ),
  restrict(['src/app/shared/**/*.ts'], [LAYER('data|features|layout'), KEYCLOAK]),
  restrict(['src/app/features/**/*.ts'], [LAYER('data'), KEYCLOAK], ['**/*.spec.ts']),
  restrict(['src/app/layout/**/*.ts'], [LAYER('data|features'), KEYCLOAK]),
  restrict(['src/app/data/**/*.ts'], DATA_LAYERS),
  restrict(['src/app/data/**/*.ts'], [...DATA_LAYERS, KEYCLOAK], ['src/app/data/auth/**']),
]);
