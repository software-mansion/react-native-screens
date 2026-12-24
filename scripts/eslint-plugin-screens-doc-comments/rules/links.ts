/*
 * Every `{@link}` in the doc comment of a public declaration points to a URL
 * outside our docs, or to a public declaration and its members by name, and
 * a prop does not link its own type, which its `Type:` line already shows
 * (RFC-1947).
 */

import { ESLintUtils } from '@typescript-eslint/utils';
import type ts from 'typescript';

import { publicMember } from '../public-api.ts';
import { ruleContext } from '../rule-context.ts';
import { namedTypeOf } from '../ts-helpers.ts';

const NAME_PATH = /^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*$/;
// TypeDoc's test for a URL target; anything else is read as a name.
const URL = /^(http|ftp)s?:\/\//;
const OWN_DOCS = /^https?:\/\/docs\.swmansion\.com\/react-native-screens\b/i;

const messages = {
  empty: '`{@link}` has no target.',
  ownDocsUrl:
    '`{@link {{target}}}` links our own docs by URL; link the type by name.',
  hashSeparator:
    '`{@link {{target}}}` uses the old `X#y` separator; write `X.y`.',
  notNamePath:
    '`{@link {{target}}}` is not a `Type.member` path; link text goes after `|`.',
  notPublic:
    '`{@link {{target}}}`: `{{name}}` is not exported by the package from src/components or src/types.ts, so it has no page.',
  ambiguous:
    '`{@link {{target}}}`: the package exports different declarations named `{{name}}`.',
  noMember:
    '`{@link {{target}}}`: the API reference lists no member `{{name}}` under `{{owner}}`; link a member through the type that declares it.',
  ownType:
    "`{@link {{target}}}` links the prop's own type; the page already shows it on the prop's `Type:` line.",
};

type MessageId = keyof typeof messages;

// What is wrong with a link, or the declaration it points to (none for a URL).
type Resolution =
  | { messageId: MessageId; data?: Record<string, string> }
  | { symbol?: ts.Symbol };

export const links = ESLintUtils.RuleCreator.withoutDocs({
  defaultOptions: [],
  meta: {
    type: 'problem',
    docs: {
      description:
        '`{@link}` points to the public API or to a page outside our docs',
    },
    schema: [],
    messages,
  },

  create(context) {
    const { program, checker, api, publicComments, locIn } =
      ruleContext(context);

    function resolve(target: string): Resolution {
      if (target === '') {
        return { messageId: 'empty' };
      }
      if (URL.test(target)) {
        return OWN_DOCS.test(target) ? { messageId: 'ownDocsUrl' } : {};
      }
      if (target.includes('#')) {
        return { messageId: 'hashSeparator' };
      }
      if (!NAME_PATH.test(target)) {
        return { messageId: 'notNamePath' };
      }

      const [name, ...members] = target.split('.');
      const symbols = api.exports.get(name);
      if (!symbols) {
        return { messageId: 'notPublic', data: { name } };
      }
      if (symbols.size > 1) {
        return { messageId: 'ambiguous', data: { name } };
      }
      let [symbol] = symbols;
      for (const member of members) {
        const next = publicMember(program, symbol, member);
        if (!next) {
          return {
            messageId: 'noMember',
            data: { owner: symbol.name, name: member },
          };
        }
        symbol = next;
      }
      return { symbol };
    }

    return {
      Program() {
        for (const found of publicComments()) {
          const ownType = namedTypeOf(checker, found.declaration);
          for (const tag of found.doc.tags) {
            // Malformed links are reported by `tags`.
            if (
              !tag.inline ||
              tag.name !== '@link' ||
              tag.unclosed ||
              tag.nestedBrace
            ) {
              continue;
            }
            const target = tag.content.split('|')[0].trim();
            const loc = locIn(found, tag.start, tag.span);
            const result = resolve(target);
            if ('messageId' in result) {
              context.report({
                loc,
                messageId: result.messageId,
                data: { target, ...result.data },
              });
            } else if (result.symbol && result.symbol === ownType) {
              context.report({ loc, messageId: 'ownType', data: { target } });
            }
          }
        }
      },
    };
  },
});
