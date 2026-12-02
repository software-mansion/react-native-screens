/*
 * Rules for the doc comments of the v5 public API (RFC-1947, RFC-1960), from
 * which the API reference is generated. They need type information.
 */

module.exports = {
  rules: {
    links: require('./rules/links'),
    ...require('./rules/platform'),
    required: require('./rules/required'),
    tags: require('./rules/tags'),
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
          plugins: ['@swmansion/doc-comments', 'eslint-comments'],
          rules: {
            '@swmansion/doc-comments/links': 'error',
            '@swmansion/doc-comments/platform': 'error',
            '@swmansion/doc-comments/platform-member': 'warn',
            '@swmansion/doc-comments/required': 'error',
            '@swmansion/doc-comments/tags': 'error',
            // The generator has no such escape: a disabled rule only moves the
            // failure to the docs build after merge.
            'eslint-comments/no-restricted-disable': [
              'error',
              '@swmansion/doc-comments/*',
            ],
          },
        },
      ],
    },
  },
};
