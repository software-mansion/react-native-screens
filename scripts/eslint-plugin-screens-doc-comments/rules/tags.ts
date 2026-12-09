/*
 * Enforces the tag rules of RFC-1947:
 *
 * 1. Only the tags in `ORDER` and `{@link}` are used, and the tags follow that
 *    order.
 * 2. Only the tags in `REPEATABLE` are used more than once.
 * 3. `@remarks` and callouts stand alone on their line, the tags in
 *    `NEEDS_TEXT` have text, and `@namespace` and `@experimental` have none.
 * 4. The title of an `@example` is plain text.
 * 5. Text in braces does not directly follow a tag, and every `{@link}` is
 *    closed and has no braces inside.
 * 6. Components are described on their namespace key, not on their
 *    implementation (RFC-1960).
 */

import { ESLintUtils } from '@typescript-eslint/utils';

import { type Documented, ruleContext } from '../rule-context.ts';

// The sections are description (0), more information (1) and metadata (2).
// Callouts have no position, because they can be anywhere in their section.
const ORDER = new Map<string, [section: number, position?: number]>([
  ['@remarks', [0, 0]],
  ['@defaultValue', [1, 0]],
  ['@typeParam', [1, 1]],
  ['@param', [1, 2]],
  ['@returns', [1, 3]],
  ['@example', [1, 4]],
  ['@see', [1, 5]],
  ['@note', [1]],
  ['@tip', [1]],
  ['@info', [1]],
  ['@warning', [1]],
  ['@danger', [1]],
  ['@namespace', [2, 0]],
  ['@platform', [2, 1]],
  ['@experimental', [2, 2]],
  ['@deprecated', [2, 3]],
]);
const CALLOUTS = ['@note', '@tip', '@info', '@warning', '@danger'];
const REPEATABLE = new Set([
  '@typeParam',
  '@param',
  '@example',
  '@see',
  ...CALLOUTS,
]);
const STANDALONE = new Set(['@remarks', ...CALLOUTS]);
// The text of `@param` and `@typeParam` is checked by `required`.
const NEEDS_TEXT = new Set([
  '@remarks',
  '@defaultValue',
  '@returns',
  '@example',
  '@see',
  '@deprecated',
  ...CALLOUTS,
]);
const NO_TEXT = new Set(['@namespace', '@experimental']);

const messages = {
  unknownTag:
    '`{{tag}}` is not an RFC-1947 tag; if it is text, put it in backticks.',
  unknownInlineTag:
    '`{{{tag}}}` is not an RFC-1947 inline tag; only `{@link}` is.',
  unclosedInlineTag: '`{{{tag}}` has no closing `}`.',
  braceInInlineTag:
    '`{{{tag}} …}` contains a `{`; close the tag with `}`, or put the brace in backticks if it is text.',
  repeated:
    'A doc comment has at most one `{{tag}}`; remove this one or merge it into the first.',
  notStandalone:
    '`{{tag}}` stands alone on its line; write its text on the next line.',
  empty: '`{{tag}}` has no text; add the text or remove the tag.',
  unexpectedText:
    '`{{tag}}` takes no text; move the text after it to another tag.',
  exampleTitle:
    'The text on the line of `@example` is its title: plain text, without backticks, braces or links.',
  leadingBraces:
    'TypeDoc reads a `{…}` right after `{{tag}}` as a JSDoc type and can drop it; remove it, or put it in backticks if it is text.',
  order: '`{{tag}}` goes before `{{previous}}` in RFC-1947 order.',
  implementationComment:
    'A component is described on its key in the namespace, not on its implementation; move this comment there.',
};

export const tags = ESLintUtils.RuleCreator.withoutDocs({
  defaultOptions: [],
  meta: {
    type: 'problem',
    docs: {
      description: 'doc comments use RFC-1947 tags in RFC-1947 order',
    },
    schema: [],
    messages,
  },

  create(context) {
    const { publicComments, implementationComments, locIn } =
      ruleContext(context);

    function checkTags(found: Documented) {
      let previous:
        | { name: string; section: number; position: number }
        | undefined;
      const seen = new Set<string>();
      for (const tag of found.doc.tags) {
        const report = (
          messageId: keyof typeof messages,
          data?: Record<string, string>,
        ) =>
          context.report({
            loc: locIn(found, tag.index, tag.length),
            messageId,
            data: { tag: tag.name, ...data },
          });

        if (tag.inline) {
          if (tag.name !== '@link') {
            report('unknownInlineTag');
          } else if (tag.unclosed) {
            report('unclosedInlineTag');
          } else if (tag.nestedBrace) {
            report('braceInInlineTag');
          }
          continue;
        }
        const order = ORDER.get(tag.name);
        if (!order) {
          report('unknownTag');
          continue;
        }
        // The tag has to go, so its other problems are not reported.
        if (!REPEATABLE.has(tag.name) && seen.has(tag.name)) {
          report('repeated');
          continue;
        }
        seen.add(tag.name);
        if (STANDALONE.has(tag.name) && tag.rest !== '') {
          report('notStandalone');
        }
        if (NEEDS_TEXT.has(tag.name) && tag.content === '') {
          report('empty');
        }
        if (NO_TEXT.has(tag.name) && tag.content !== '') {
          report('unexpectedText');
        }
        if (tag.name === '@example' && /[`{}]/.test(tag.rest)) {
          report('exampleTitle');
        } else if (/^\{(?!\s*@)/.test(tag.content)) {
          report('leadingBraces');
        }

        const [section, position] = order;
        if (
          previous &&
          (section < previous.section ||
            (section === previous.section &&
              position !== undefined &&
              position < previous.position))
        ) {
          report('order', { previous: previous.name });
          continue;
        }
        if (position !== undefined) {
          previous = { name: tag.name, section, position };
        } else if (!previous || previous.section !== section) {
          // Within a section, `previous` stays on the last tag with a position,
          // so the order is also checked across callouts.
          previous = { name: tag.name, section, position: -1 };
        }
      }
    }

    return {
      Program() {
        for (const found of publicComments()) {
          checkTags(found);
        }
        for (const found of implementationComments()) {
          context.report({
            // Points to the opening `/**`.
            loc: locIn(found, -2, 3),
            messageId: 'implementationComment',
          });
        }
      },
    };
  },
});
