/*
 * Rules for the doc comments of the public API (RFC-1947, RFC-1960), from
 * which the API reference is generated. They need type information.
 */

module.exports = {
  rules: {
    links: require('./rules/links'),
  },
  configs: {
    recommended: {
      overrides: [
        {
          files: ['src/**/*.{ts,tsx}'],
          excludedFiles: ['src/legacy/**', 'src/fabric/**'],
          parser: '@typescript-eslint/parser',
          parserOptions: {
            project: ['./tsconfig.json'],
          },
          plugins: ['@swmansion/screens-doc-comments', 'eslint-comments'],
          rules: {
            '@swmansion/screens-doc-comments/links': 'error',
            // The generator has no such escape: a disabled rule only moves the
            // failure to the docs build after merge.
            'eslint-comments/no-restricted-disable': [
              'error',
              '@swmansion/screens-doc-comments/*',
            ],
          },
        },
      ],
    },
  },
};
