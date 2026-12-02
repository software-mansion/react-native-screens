/*
 * The tags RFC-1947 requires are there: every public declaration has a doc
 * comment with a summary, and a component's props type the summary
 * `Props for {@link X}.`; each type parameter, each parameter of a function
 * and a return value other than `void` are described; a namespace of
 * components has `@namespace`. `@platform` is checked by `platform`.
 */

const ts = require('typescript');

const { displayName, ruleContext } = require('../rule-context');
const { isProperty, withoutParens } = require('../ts-helpers');

const PROPS_SUMMARY = /^Props for \{@link\s+([\w$.]+)\s*(?:\|[^}]*)?\}\.$/;

// The signature a declaration documents: a function's or a method's, or the
// function type of an alias or a property, written directly. TypeDoc drops
// `| undefined` from an optional property's type, so its function type counts.
function signatureOf(declaration) {
  if (
    ts.isFunctionDeclaration(declaration) ||
    ts.isMethodSignature(declaration) ||
    ts.isMethodDeclaration(declaration)
  ) {
    return declaration;
  }
  const property = isProperty(declaration);
  if (!property && !ts.isTypeAliasDeclaration(declaration)) {
    return undefined;
  }
  let type = withoutParens(declaration.type);
  if (
    type &&
    ts.isUnionTypeNode(type) &&
    property &&
    declaration.questionToken
  ) {
    const defined = type.types.filter(
      member => member.kind !== ts.SyntaxKind.UndefinedKeyword,
    );
    type = defined.length === 1 ? withoutParens(defined[0]) : undefined;
  }
  return type && ts.isFunctionTypeNode(type) ? type : undefined;
}

// The names a comment describes with `tag`, read the way TypeDoc reads them:
// a `{type}` first is skipped, the name is `[x]` or `[x = 1]` or else the
// whole first word (`x.length` and `x-text` are not `x`), and an optional `-`
// follows. A name with no description does not count.
const describedNames = (tags, tag) =>
  new Set(
    tags
      .filter(found => found.name === tag)
      .flatMap(found => {
        let rest = found.content.replace(/^\{[^}]*\}\s*/, '');
        const name =
          /^\[\s*([^\s\]=]+)\s*(?:=[^\]]*)?\]/.exec(rest) ?? /^\S+/.exec(rest);
        if (!name) {
          return [];
        }
        rest = rest.slice(name[0].length).replace(/^\s*-?/, '');
        return rest.trim() !== '' ? [name[1] ?? name[0]] : [];
      }),
  );

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'public declarations have the doc comment tags RFC-1947 requires',
    },
    schema: [],
    messages: {
      noComment: '`{{name}}` is public and has no doc comment.',
      noSummary: 'The doc comment of `{{name}}` has no summary.',
      propsSummary:
        'The summary of `{{name}}` is `Props for {@link {{component}}}.`.',
      noTypeParam: '`{{name}}` has no `@typeParam` describing `{{parameter}}`.',
      noParam: '`{{name}}` has no `@param` describing `{{parameter}}`.',
      noReturns: '`{{name}}` returns `{{type}}` and has no `@returns`.',
      noNamespace: '`{{name}}` groups components and has no `@namespace`.',
    },
  },

  create(context) {
    const { api, checker, publicDeclarations, locOf } = ruleContext(context);

    return {
      Program() {
        for (const { declaration, comment, doc } of publicDeclarations()) {
          const name = displayName(declaration);
          const report = (messageId, data = {}) =>
            context.report({
              loc: locOf(declaration),
              messageId,
              data: { name, ...data },
            });
          if (!comment) {
            report('noComment');
            continue;
          }

          const { tags, summary } = doc;
          const owners = declaration.name
            ? api.propsTypeOwners.get(
                checker.getSymbolAtLocation(declaration.name),
              )
            : undefined;
          if (summary === '') {
            report('noSummary');
          } else if (
            owners &&
            // The generator wants `Props for {@link` as written; the link
            // itself may wrap.
            !(
              summary.startsWith('Props for {@link') &&
              owners.has(PROPS_SUMMARY.exec(summary.replace(/\s+/g, ' '))?.[1])
            )
          ) {
            report('propsSummary', { component: [...owners][0] });
          }

          if (api.namespaces.has(declaration) && !doc.tag('@namespace')) {
            report('noNamespace');
          }

          // A component's own signature is not documented; its props are.
          if (api.components.has(declaration)) {
            continue;
          }
          const signature = signatureOf(declaration);
          const typeParams = describedNames(tags, '@typeParam');
          for (const parameter of [
            ...(declaration.typeParameters ?? []),
            ...(signature && signature !== declaration
              ? signature.typeParameters ?? []
              : []),
          ]) {
            if (!typeParams.has(parameter.name.text)) {
              report('noTypeParam', { parameter: parameter.name.text });
            }
          }
          if (!signature) {
            continue;
          }
          const params = describedNames(tags, '@param');
          for (const parameter of signature.parameters) {
            const parameterName = ts.isIdentifier(parameter.name)
              ? parameter.name.text
              : undefined;
            if (
              parameterName &&
              parameterName !== 'this' &&
              !params.has(parameterName)
            ) {
              report('noParam', { parameter: parameterName });
            }
          }
          const returnType = checker.typeToString(
            checker.getReturnTypeOfSignature(
              checker.getSignatureFromDeclaration(signature),
            ),
          );
          if (returnType !== 'void' && !doc.tag('@returns')) {
            report('noReturns', { type: returnType });
          }
        }
      },
    };
  },
};
