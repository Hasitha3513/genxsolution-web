import globals from 'globals'
import react from 'eslint-plugin-react'
export default [
  { ignores: ['dist/**', 'public/**', 'node_modules/**'] },
  {
    files: ['src/**/*.{js,jsx}', 'tests/**/*.{js,jsx}', 'tools/*.{js,mjs,jsx}', 'vite.config.js'],
    plugins: { react },
    languageOptions: { globals: { ...globals.browser }, parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: {
      'no-undef': 'error',
      'no-redeclare': 'error',
      'no-unreachable': 'error',
      'no-dupe-keys': 'error',
      'no-const-assign': 'error',
      'react/jsx-no-undef': 'error',
      'react/jsx-key': 'error',
      'react/jsx-no-duplicate-props': 'error',
    },
  },
  {
    files: ['tests/**/*.{js,jsx}', 'tools/*.{js,mjs,jsx}', 'vite.config.js'],
    languageOptions: { globals: globals.node },
  },
]
