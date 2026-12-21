import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import vue from 'eslint-plugin-vue';
import tseslint from 'typescript-eslint';

// Solo errores probables; el formato queda fuera.
export default tseslint.config(
  { ignores: ['**/dist/**', '**/dist-e2e/**', '.claude/**', '**/node_modules/**', '**/test-results/**', '**/playwright-report/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...vue.configs['flat/essential'],
  {
    // TypeScript ya comprueba los nombres sin definir; en los .mjs, Node aporta los suyos.
    rules: {
      'no-undef': 'off',
      // `const { class: _class, ...rest }` es la forma de apartar atributos
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
    },
  },
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
    // Los componentes se registran con prefijo Ds (defineOptions).
    rules: { 'vue/multi-word-component-names': 'off' },
  },
  {
    files: ['packages/react/**/*.{ts,tsx}', 'apps/demo/**/*.tsx'],
    plugins: { 'react-hooks': reactHooks },
    rules: { 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'error' },
  },
);
