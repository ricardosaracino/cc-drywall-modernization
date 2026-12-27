import eslint from '@eslint/js';
import angular from 'angular-eslint';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    processor: angular.processInlineTemplates,
    plugins: { '@typescript-eslint': tseslint.plugin, '@angular-eslint': angular.tsPlugin },
    rules: {
      ...eslint.configs.recommended.rules,
      ...tseslint.configs.recommended[0].rules,
      ...tseslint.configs.recommended.at(-1).rules,
      ...angular.configs.tsRecommended.at(-1).rules,
      'no-undef': 'off',
      'no-unused-vars': 'off',
      curly: 'error',
    },
  },
  {
    files: ['**/*.html'],
    languageOptions: { parser: angular.templateParser },
    plugins: { '@angular-eslint/template': angular.templatePlugin },
    rules: {
      ...angular.configs.templateRecommended.at(-1).rules,
      ...angular.configs.templateAccessibility.at(-1).rules,
    },
  },
  {
    files: ['**/*.mjs'],
    rules: { 'no-unused-vars': 'error', curly: 'error', 'no-dupe-keys': 'error' },
  },
];
