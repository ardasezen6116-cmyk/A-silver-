import js from '@eslint/js'
import ts from 'typescript-eslint'
export default [
  ...ts.configs.recommended,
  {
    files: ['**/*.ts'],
    rules: {
      ...js.configs.recommended.rules,
      'no-undef': 'off',
      'no-unused-vars': 'off',
      'no-redeclare': 'off',
    },
  },
]
