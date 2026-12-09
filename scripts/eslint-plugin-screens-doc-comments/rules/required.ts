/*
 * Enforces the parts of a doc comment that RFC-1947 requires:
 *
 * 1. Every public declaration has a doc comment with a summary.
 * 2. The summary of a component's props type is `Props for {@link X}.`.
 * 3. Type parameters, parameters and return values other than `void` are
 *    described, with a `-` after the name. `@param` and `@returns` are used
 *    only on functions and match their signature, in its order.
 * 4. Namespaces of components, and nothing else, have `@namespace`.
 *
 * `@platform` is checked by the `platform` rules.
 */

import { ESLintUtils } from '@typescript-eslint/utils';
import ts from 'typescript';

import type { BlockTag, DocComment } from '../comment-text.ts';
import { type Documented, displayName, ruleContext } from '../rule-context.ts';
import { isProperty, propertyType, withoutParens } from '../ts-helpers.ts';

const PROPS_SUMMARY = /^Props for \{@link\s+([\w$.]+)\s*(?:\|[^}]*)?\}\.$/;

const messages = {
  noComment: '`{{name}}` is public and has no doc comment.',
  noSummary: 'The doc comment of `{{name}}` has no summary.',
  propsSummary:
    'The summary of `{{name}}` must be `Props for {@link {{component}}}.`.',
  noTypeParam: '`{{name}}` has no `@typeParam` describing `{{parameter}}`.',
  noParam: '`{{name}}` has no `@param` describing `{{parameter}}`.',
  destructuredParam:
    '`{{name}}` has a destructured parameter `{{parameter}}`; give it a name and describe it with `@param`.',
  unknownParam: '`@param {{parameter}}` names no parameter of `{{name}}`.',
  paramOrder:
    '`@param {{parameter}}` goes before `@param {{previous}}`, in the order of the signature.',
  noHyphen:
    '`{{tag}} {{parameter}}` needs a `-` between the name and the description.',
  repeatedParam:
    '`{{name}}` has more than one `@param {{parameter}}`; merge this one into the first.',
  notFunction:
    '`{{name}}` takes no `{{tag}}`; describe parameters and return values where the function type is written.',
  noReturns: '`{{name}}` returns `{{type}}` and has no `@returns`.',
  voidReturns: '`{{name}}` returns nothing; remove `@returns`.',
  noNamespace: '`{{name}}` groups components and has no `@namespace`.',
  notNamespace:
    '`{{name}}` is not a namespace of components; remove `@namespace`.',
};

// Returns the signature that the doc comment has to describe. A property typed
// with a named function type has none: that type describes it.
function signatureOf(
  declaration: ts.Declaration,
): ts.SignatureDeclaration | undefined {
  if (
    ts.isFunctionDeclaration(declaration) ||
    ts.isMethodSignature(declaration) ||
    ts.isMethodDeclaration(declaration)
  ) {
    return declaration;
  }
  let type: ts.TypeNode | undefined;
  if (ts.isVariableDeclaration(declaration)) {
    const { initializer } = declaration;
    if (
      initializer &&
      (ts.isArrowFunction(initializer) || ts.isFunctionExpression(initializer))
    ) {
      return initializer;
    }
    type = withoutParens(declaration.type);
  } else if (isProperty(declaration)) {
    type = propertyType(declaration);
  } else if (ts.isTypeAliasDeclaration(declaration)) {
    type = withoutParens(declaration.type);
  }
  return type && ts.isFunctionTypeNode(type) ? type : undefined;
}

// Returns true also for e.g. `((x: number) => void) | null`. Members are
// skipped, because they have their own doc comments.
function hasFunctionType(node: ts.Node): boolean {
  if (isProperty(node) || ts.isMethodSignature(node)) {
    return false;
  }
  return (
    ts.isFunctionLike(node) || ts.forEachChild(node, hasFunctionType) === true
  );
}

interface NameTag {
  tag: BlockTag;
  name: string;
  isDescribed: boolean;
  hasHyphen: boolean;
}

// Parses the tags the way TypeDoc does: a leading `{type}` is skipped, the name
// can be written as `[x]` or `[x = 1]`, and otherwise it is the whole first
// word, so `x.length` does not describe `x`.
function nameTags(doc: DocComment, tagName: '@param' | '@typeParam') {
  return doc.blockTags(tagName).map((tag): NameTag => {
    const text = tag.content.replace(/^\{[^}]*\}\s*/, '');
    const match =
      /^\[\s*([^\s\]=]+)\s*(?:=[^\]]*)?\]/.exec(text) ?? /^(\S*)/.exec(text);
    const rest = text.slice(match?.[0].length);
    return {
      tag,
      name: match?.[1] ?? '',
      isDescribed: rest.replace(/^[\s-]*/, '') !== '',
      hasHyphen: /^\s*-/.test(rest),
    };
  });
}

const describes = (tags: NameTag[], name: string) =>
  tags.some(tag => tag.isDescribed && tag.name === name);

export const required = ESLintUtils.RuleCreator.withoutDocs({
  defaultOptions: [],
  meta: {
    type: 'problem',
    docs: {
      description:
        'public declarations have the doc comment parts RFC-1947 requires',
    },
    schema: [],
    messages,
  },

  create(context) {
    const { api, checker, publicDeclarations, locIn, locOf } =
      ruleContext(context);

    // Reports on the tag if there is one, and on the declaration otherwise.
    function report(
      found: Documented,
      messageId: keyof typeof messages,
      data?: Record<string, string>,
      tag?: BlockTag,
    ) {
      context.report({
        loc: tag
          ? locIn(found, tag.index, tag.length)
          : locOf(found.declaration),
        messageId,
        data: { name: displayName(found.declaration), ...data },
      });
    }

    // Returns the components that have this declaration as their props type.
    function componentsOf(declaration: ts.Declaration) {
      const name = ts.getNameOfDeclaration(declaration);
      const symbol = name && checker.getSymbolAtLocation(name);
      return symbol && api.componentsByPropsType.get(symbol);
    }

    function checkSummary(found: Documented) {
      const { summary } = found.doc;
      if (summary === '') {
        report(found, 'noSummary');
        return;
      }
      const components = componentsOf(found.declaration);
      if (!components) {
        return;
      }
      // The generator looks for `Props for {@link` literally, so a line can
      // break only after it.
      const component = summary.startsWith('Props for {@link')
        ? PROPS_SUMMARY.exec(summary.replace(/\s+/g, ' '))?.[1]
        : undefined;
      if (!component || !components.has(component)) {
        report(found, 'propsSummary', { component: [...components][0] });
      }
    }

    function checkNamespace(found: Documented) {
      const isNamespace = api.namespaces.has(found.declaration);
      const hasTag = found.doc.blockTag('@namespace') !== undefined;
      if (isNamespace !== hasTag) {
        report(found, isNamespace ? 'noNamespace' : 'notNamespace');
      }
    }

    function checkHyphens(found: Documented) {
      for (const tagName of ['@typeParam', '@param'] as const) {
        for (const { tag, name, isDescribed, hasHyphen } of nameTags(
          found.doc,
          tagName,
        )) {
          // `x-` is reported as naming no parameter, as no name has a `-`.
          if (isDescribed && !hasHyphen && !name.includes('-')) {
            report(found, 'noHyphen', { tag: tagName, parameter: name }, tag);
          }
        }
      }
    }

    function checkTypeParams(
      found: Documented,
      signature: ts.SignatureDeclaration | undefined,
    ) {
      const { declaration } = found;
      const typeParams = nameTags(found.doc, '@typeParam');
      for (const { name } of [
        ...(ts.isInterfaceDeclaration(declaration) ||
        ts.isTypeAliasDeclaration(declaration)
          ? declaration.typeParameters ?? []
          : []),
        ...(signature?.typeParameters ?? []),
      ]) {
        if (!describes(typeParams, name.text)) {
          report(found, 'noTypeParam', { parameter: name.text });
        }
      }
    }

    function checkParamNames(
      found: Documented,
      signature: ts.SignatureDeclaration,
    ) {
      const names = signature.parameters.map(({ name }) => name);
      // TypeDoc can name a destructured parameter after its `@param`, so the
      // names are not checked there.
      if (!names.every(ts.isIdentifier)) {
        return;
      }
      const seen = new Set<string>();
      let latest: { name: string; index: number } | undefined;
      for (const { tag, name } of nameTags(found.doc, '@param')) {
        const index = names.findIndex(({ text }) => text === name);
        const data = { parameter: name };
        if (index === -1) {
          report(found, 'unknownParam', data, tag);
        } else if (seen.has(name)) {
          report(found, 'repeatedParam', data, tag);
        } else if (latest && index < latest.index) {
          report(found, 'paramOrder', { ...data, previous: latest.name }, tag);
        } else {
          latest = { name, index };
        }
        seen.add(name);
      }
    }

    function checkParamsAndReturns(
      found: Documented,
      signature: ts.SignatureDeclaration,
    ) {
      const params = nameTags(found.doc, '@param');
      for (const { name } of signature.parameters) {
        if (!ts.isIdentifier(name)) {
          // TypeDoc cannot always match `@param` with it, e.g. in a type alias.
          const parameter = name.getText().replace(/\s+/g, ' ');
          report(found, 'destructuredParam', { parameter });
        } else if (name.text !== 'this' && !describes(params, name.text)) {
          report(found, 'noParam', { parameter: name.text });
        }
      }
      const returnType = checker
        .getSignatureFromDeclaration(signature)
        ?.getReturnType();
      const type = returnType && checker.typeToString(returnType);
      const returnsTag = found.doc.blockTag('@returns');
      if (type === 'void' && returnsTag) {
        report(found, 'voidReturns', {}, returnsTag);
      } else if (type && type !== 'void' && !returnsTag) {
        report(found, 'noReturns', { type });
      }
    }

    function checkNotFunction(found: Documented) {
      const { declaration, doc } = found;
      const node = isProperty(declaration) ? declaration.type : declaration;
      // The value of a variable can be a function, e.g. `memo(…)`.
      if (!node || ts.isVariableDeclaration(node) || hasFunctionType(node)) {
        return;
      }
      for (const tag of [
        ...doc.blockTags('@param'),
        ...doc.blockTags('@returns'),
      ]) {
        report(found, 'notFunction', { tag: tag.name }, tag);
      }
    }

    return {
      Program() {
        for (const found of publicDeclarations()) {
          const { declaration } = found;
          if (!found.doc) {
            context.report({
              loc: locOf(declaration),
              messageId: 'noComment',
              data: { name: displayName(declaration) },
            });
            continue;
          }
          checkSummary(found);
          checkNamespace(found);
          checkHyphens(found);

          const signature = signatureOf(declaration);
          if (signature) {
            checkParamNames(found, signature);
          }
          // Components are described by their props type, not their signature.
          if (api.components.has(declaration)) {
            continue;
          }
          checkTypeParams(found, signature);
          if (signature) {
            checkParamsAndReturns(found, signature);
          } else {
            checkNotFunction(found);
          }
        }
      },
    };
  },
});
