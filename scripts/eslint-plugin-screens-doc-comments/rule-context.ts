/*
 * Finds the declarations that the rules check in the linted file, and their doc
 * comments: the public API and the implementations of namespace keys. Other
 * internal code is not in the API reference, so it is not checked.
 */

import { ESLintUtils, type TSESLint } from '@typescript-eslint/utils';
import ts from 'typescript';

import { type DocComment, parseDocComment } from './comment-text.ts';
import { publicApi } from './public-api.ts';
import { memberOwner } from './ts-helpers.ts';

export interface Documented {
  declaration: ts.Declaration;
  doc: DocComment;
  // Where the text of the comment starts in the file, after its `/*`.
  docStart: number;
}

interface Undocumented {
  declaration: ts.Declaration;
  doc?: never;
}

// Returns e.g. `TabsHostPropsBase.colorScheme`, `Tabs.Host` or `SafeAreaView`.
export function displayName(declaration: ts.Declaration): string {
  const name = ts.getNameOfDeclaration(declaration)?.getText() ?? 'default';
  const owner = memberOwner(declaration);
  return owner ? `${owner.name.getText()}.${name}` : name;
}

export function ruleContext(
  context: Readonly<TSESLint.RuleContext<string, []>>,
) {
  const { sourceCode } = context;
  const services = ESLintUtils.getParserServices(context);
  const { program } = services;
  const api = publicApi(program);
  // typescript-eslint 6 types this as `any` with TypeScript 6.
  const sourceFile: ts.SourceFile = services.esTreeNodeToTSNodeMap.get(
    sourceCode.ast,
  );

  function* declarationsIn(
    declarations: Iterable<ts.Declaration>,
  ): Generator<Documented | Undocumented> {
    for (const declaration of declarations) {
      if (declaration.getSourceFile() !== sourceFile) {
        continue;
      }
      const comment = ts
        .getJSDocCommentsAndTags(declaration)
        .filter(ts.isJSDoc)
        .at(-1);
      if (!comment) {
        yield { declaration };
        continue;
      }
      // `+ 2` and `- 2` leave out the `/*` and the `*/`.
      const docStart = comment.getStart(sourceFile) + 2;
      const text = sourceFile.text.slice(docStart, comment.end - 2);
      yield { declaration, doc: parseDocComment(text), docStart };
    }
  }

  // Skips declarations without a doc comment.
  function* commentsOn(
    declarations: Iterable<ts.Declaration>,
  ): Generator<Documented> {
    for (const found of declarationsIn(declarations)) {
      if (found.doc) {
        yield found;
      }
    }
  }

  const loc = (start: number, end: number) => ({
    start: sourceCode.getLocFromIndex(start),
    end: sourceCode.getLocFromIndex(end),
  });

  return {
    program,
    checker: program.getTypeChecker(),
    api,
    publicDeclarations: () => declarationsIn(api.declarations),
    publicComments: () => commentsOn(api.declarations),
    implementationComments: () => commentsOn(api.implementations),
    // The location of `length` characters at `index` in the text of a comment.
    locIn: ({ docStart }: Documented, index: number, length: number) =>
      loc(docStart + index, docStart + index + length),
    locOf(declaration: ts.Declaration) {
      const node = ts.getNameOfDeclaration(declaration) ?? declaration;
      return loc(node.getStart(sourceFile), node.getEnd());
    },
  };
}
