/*
 * Enforces that components, props (including the `ios` and `android` keys),
 * fields, commands and ref keys of the public API have `@platform`, as
 * RFC-1947 requires. Declarations without a doc comment are reported by
 * `required`.
 */

import { ESLintUtils } from '@typescript-eslint/utils';
import ts from 'typescript';

import type { PublicApi } from '../public-api.ts';
import { displayName, ruleContext } from '../rule-context.ts';
import { isProperty } from '../ts-helpers.ts';

// Returns `undefined` for declarations that do not need `@platform`, e.g.
// types.
function platformKind(
  api: PublicApi,
  declaration: ts.Declaration,
): string | undefined {
  if (api.components.has(declaration)) {
    return 'component';
  }
  if (api.props.has(declaration)) {
    return 'prop';
  }
  return isProperty(declaration) ||
    ts.isMethodSignature(declaration) ||
    ts.isMethodDeclaration(declaration)
    ? 'field or command'
    : undefined;
}

export const platform = ESLintUtils.RuleCreator.withoutDocs({
  defaultOptions: [],
  meta: {
    type: 'problem',
    docs: {
      description:
        'components, props, fields, commands and ref keys have `@platform`',
    },
    schema: [],
    messages: {
      noPlatform: '`{{name}}` is a {{kind}} and has no `@platform`.',
    },
  },

  create(context) {
    const { api, publicComments, locOf } = ruleContext(context);

    return {
      Program() {
        for (const { declaration, doc } of publicComments()) {
          const kind = platformKind(api, declaration);
          if (kind && !doc.blockTag('@platform')?.content) {
            context.report({
              loc: locOf(declaration),
              messageId: 'noPlatform',
              data: { name: displayName(declaration), kind },
            });
          }
        }
      },
    };
  },
});
