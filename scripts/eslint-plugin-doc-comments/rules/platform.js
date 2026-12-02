/*
 * `@platform` with at least one platform where RFC-1947 requires it. ESLint
 * sets the severity per rule, so there are two: `platform` for components and
 * props, the `ios` and `android` keys included (an error), and
 * `platform-member` for the fields of public types, commands and a ref's keys
 * (a warning). A declaration with no doc comment is reported by `required`.
 */

const ts = require('typescript');

const { displayName, ruleContext } = require('../rule-context');
const { isProperty } = require('../ts-helpers');

// What a declaration is, for `@platform`: a component, a prop, another
// member, or nothing that needs the tag.
function platformKind(api, declaration) {
  if (api.components.has(declaration)) {
    return 'component';
  }
  if (api.props.has(declaration)) {
    return 'prop';
  }
  return isProperty(declaration) ||
    ts.isMethodSignature(declaration) ||
    ts.isMethodDeclaration(declaration)
    ? 'member'
    : undefined;
}

function platformRule(kinds, type, description) {
  return {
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
            if (kinds.includes(kind) && !doc.tag('@platform')?.content) {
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
  };
}

module.exports = {
  platform: platformRule(
    ['component', 'prop'],
    'problem',
    'components and props have `@platform`',
  ),
  'platform-member': platformRule(
    ['member'],
    'suggestion',
    'fields, commands and ref keys of the public API have `@platform`',
  ),
};
