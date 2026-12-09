/*
 * Every `{@link}` in the doc comment of a public declaration points to a URL
 * outside our docs, or to a public declaration and its members by name, and
 * a prop does not link its own type, which its `Type:` line already shows
 * (RFC-1947).
 */

import { ESLintUtils } from '@typescript-eslint/utils';
import ts from 'typescript';

import { findLinks } from '../comment-text.ts';
import { publicApi, publicMember } from '../public-api.ts';

const NAME_PATH = /^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*$/;
// TypeDoc's test for a URL target; anything else is read as a name.
const URL = /^(http|ftp)s?:\/\//;
const OWN_DOCS = /^https?:\/\/docs\.swmansion\.com\/react-native-screens\b/i;

const docCommentOf = (declaration: ts.Declaration) =>
  ts.getJSDocCommentsAndTags(declaration).filter(ts.isJSDoc).at(-1);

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
    const { sourceCode } = context;
    const services = ESLintUtils.getParserServices(context);
    const { program } = services;
    const checker = program.getTypeChecker();
    const api = publicApi(program);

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

    // The symbol of a prop's type when it is one named type, such as
    // `TabsScreenIconIOS | undefined`.
    function ownTypeOf(declaration: ts.Declaration): ts.Symbol | undefined {
      if (
        !ts.isPropertySignature(declaration) &&
        !ts.isPropertyDeclaration(declaration)
      ) {
        return undefined;
      }
      let node = declaration.type;
      while (node && ts.isParenthesizedTypeNode(node)) {
        node = node.type;
      }
      if (!node) {
        return undefined;
      }
      const types = (ts.isUnionTypeNode(node) ? node.types : [node]).filter(
        type =>
          type.kind !== ts.SyntaxKind.UndefinedKeyword &&
          !(
            ts.isLiteralTypeNode(type) &&
            type.literal.kind === ts.SyntaxKind.NullKeyword
          ),
      );
      if (types.length !== 1 || !ts.isTypeReferenceNode(types[0])) {
        return undefined;
      }
      const symbol = checker.getSymbolAtLocation(types[0].typeName);
      return symbol && symbol.flags & ts.SymbolFlags.Alias
        ? checker.getAliasedSymbol(symbol)
        : symbol;
    }

    return {
      Program(node) {
        // typescript-eslint 6 types this as `any` with TypeScript 6.
        const sourceFile: ts.SourceFile =
          services.esTreeNodeToTSNodeMap.get(node);

        // The offset of each public doc comment in this file, with the own
        // type of the prop it describes.
        const publicComments = new Map<number, ts.Symbol | undefined>();
        for (const declaration of api.declarations) {
          const docComment =
            declaration.getSourceFile() === sourceFile &&
            docCommentOf(declaration);
          if (docComment) {
            publicComments.set(
              docComment.getStart(sourceFile),
              ownTypeOf(declaration),
            );
          }
        }

        for (const comment of sourceCode.getAllComments()) {
          const start = comment.range[0];
          if (!publicComments.has(start)) {
            continue;
          }
          for (const link of findLinks(comment.value)) {
            // `+ 2` skips the `/*` that `comment.value` leaves out.
            const linkStart = start + 2 + link.index;
            const loc = {
              start: sourceCode.getLocFromIndex(linkStart),
              end: sourceCode.getLocFromIndex(linkStart + link.length),
            };
            const result = resolve(link.target);
            if ('messageId' in result) {
              context.report({
                loc,
                messageId: result.messageId,
                data: { target: link.target, ...result.data },
              });
            } else if (
              result.symbol &&
              result.symbol === publicComments.get(start)
            ) {
              context.report({
                loc,
                messageId: 'ownType',
                data: { target: link.target },
              });
            }
          }
        }
      },
    };
  },
});
