/*
 * Enforces that the public API has `@platform` where RFC-1947 requires it.
 * ESLint sets the severity per rule, so there are two rules:
 *
 * 1. `platform` (error): components and props, including the `ios` and
 *    `android` keys.
 * 2. `platform-member` (warning): fields, commands and ref keys.
 *
 * Declarations without a doc comment are reported by `required`.
 */

import { ESLintUtils } from '@typescript-eslint/utils';
import ts from 'typescript';

import type { PublicApi } from '../public-api.ts';
import { displayName, ruleContext } from '../rule-context.ts';
import { isProperty } from '../ts-helpers.ts';

type Kind = 'component' | 'prop' | 'field or command';

// Returns `undefined` for declarations that do not need `@platform`, e.g.
// types.
function platformKind(
  api: PublicApi,
  declaration: ts.Declaration,
): Kind | undefined {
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

const platformRule = (
  kinds: Kind[],
  type: 'problem' | 'suggestion',
  description: string,
) =>
  ESLintUtils.RuleCreator.withoutDocs({
    defaultOptions: [],
    meta: {
      type,
      docs: { description },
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
            if (
              kind &&
              kinds.includes(kind) &&
              !doc.blockTag('@platform')?.content
            ) {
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

export const platform = platformRule(
  ['component', 'prop'],
  'problem',
  'components and props have `@platform`',
);

export const platformMember = platformRule(
  ['field or command'],
  'suggestion',
  'fields, commands and ref keys of the public API have `@platform`',
);
