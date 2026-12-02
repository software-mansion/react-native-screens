/*
 * The doc comment of a public declaration uses only RFC-1947's tags, in its
 * order: Description (summary, `@remarks`), More information (`@defaultValue`,
 * `@typeParam`, `@param`, `@returns`, `@example`, `@see`, with callouts
 * anywhere in it), Metadata (`@namespace`, `@platform`, `@experimental`,
 * `@deprecated`). Only `@typeParam`, `@param`, `@example`, `@see` and the
 * callouts may repeat. `@remarks` and the callouts stand alone on their line;
 * `@namespace` and `@experimental` take no text. A component is described on
 * its key in the namespace, not on the function that implements it
 * (RFC-1960).
 */

const { ruleContext } = require('../rule-context');

// [section, position in it]; a callout has no position of its own.
const ORDER = new Map([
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
const NO_TEXT = new Set(['@namespace', '@experimental']);

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'doc comments use RFC-1947 tags in RFC-1947 order',
    },
    schema: [],
    messages: {
      unknownTag:
        '`{{tag}}` is not an RFC-1947 tag; if it is text, put it in backticks.',
      unknownInlineTag:
        '`{{{tag}}}` is not an RFC-1947 inline tag; only `{@link}` is.',
      unclosedInlineTag: '`{{{tag}}` has no closing `}`.',
      braceInInlineTag:
        '`{{{tag}} …}` contains a `{`; put braces in its text in backticks.',
      repeated:
        'A doc comment has at most one `{{tag}}`; merge this one into the first.',
      notStandalone:
        '`{{tag}}` stands alone on its line; write its text on the next line.',
      text: '`{{tag}}` takes no text. Move it to another tag.',
      order: '`{{tag}}` goes before `{{previous}}` in RFC-1947 order.',
      implementationComment:
        'A component is described on its key in the namespace, not on the function that implements it.',
    },
  },

  create(context) {
    const { publicComments, implementationComments, locIn } =
      ruleContext(context);

    function checkTags(comment, doc) {
      let previous;
      const seen = new Set();
      for (const tag of doc.tags) {
        const report = (messageId, data = {}) =>
          context.report({
            loc: locIn(comment, tag.index, tag.length),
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
        // Merging the repeated tag also fixes anything else about it.
        if (!REPEATABLE.has(tag.name) && seen.has(tag.name)) {
          report('repeated');
          continue;
        }
        seen.add(tag.name);
        if (STANDALONE.has(tag.name) && tag.rest !== '') {
          report('notStandalone');
        }
        if (NO_TEXT.has(tag.name) && tag.content !== '') {
          report('text');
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
          // A callout keeps the last positioned tag of its section, so the
          // tags after it are still ordered against that one.
          previous = { name: tag.name, section, position: -1 };
        }
      }
    }

    return {
      Program() {
        for (const { comment, doc } of publicComments()) {
          checkTags(comment, doc);
        }
        for (const { comment } of implementationComments()) {
          context.report({
            // The comment's `/**`.
            loc: locIn(comment, -2, 3),
            messageId: 'implementationComment',
          });
        }
      },
    };
  },
};
