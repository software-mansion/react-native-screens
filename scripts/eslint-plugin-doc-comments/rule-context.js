/*
 * What every doc comment rule needs: the program, the public API, and the
 * file's public declarations with their doc comments, each read once.
 * Comments of internal code are not in the API reference and are not checked.
 */

const ts = require('typescript');

const { parseDocComment } = require('./comment-text');
const { publicApi } = require('./public-api');
const { memberOwner } = require('./ts-helpers');

const docCommentOf = declaration =>
  ts.getJSDocCommentsAndTags(declaration).filter(ts.isJSDoc).at(-1);

// ESLint gives every rule the same comment objects, so each is read once.
const docs = new WeakMap();
function docOf(comment) {
  if (!docs.has(comment)) {
    docs.set(comment, parseDocComment(comment.value));
  }
  return docs.get(comment);
}

// `TabsHostPropsBase.colorScheme`, `Tabs.Host`, `SafeAreaView`.
function displayName(declaration) {
  const name = declaration.name?.getText() ?? 'default';
  const owner = memberOwner(declaration);
  return owner ? `${owner.name.getText()}.${name}` : name;
}

function ruleContext(context) {
  const sourceCode = context.sourceCode ?? context.getSourceCode();
  const services = sourceCode.parserServices;
  if (!services?.program) {
    throw new Error(`${context.id} needs parserOptions.project to be set`);
  }
  const program = services.program;
  const api = publicApi(program);
  const sourceFile = () => services.esTreeNodeToTSNodeMap.get(sourceCode.ast);

  // Each of `declarations` in this file with its doc comment and the comment
  // read, if it has one.
  function* declarationsIn(declarations) {
    const file = sourceFile();
    const comments = new Map(
      sourceCode
        .getAllComments()
        .filter(comment => comment.type === 'Block')
        .map(comment => [comment.range[0], comment]),
    );
    for (const declaration of declarations) {
      if (declaration && declaration.getSourceFile() === file) {
        const docComment = docCommentOf(declaration);
        const comment = docComment && comments.get(docComment.getStart(file));
        yield { declaration, comment, doc: comment && docOf(comment) };
      }
    }
  }

  // Each doc comment in this file on one of `declarations`, once.
  function* commentsOn(declarations) {
    const seen = new Set();
    for (const found of declarationsIn(declarations)) {
      if (found.comment && !seen.has(found.comment)) {
        seen.add(found.comment);
        yield found;
      }
    }
  }

  // The location of `length` characters at `index` of a comment's value.
  // `+ 2` skips the `/*` that the value leaves out.
  const locIn = (comment, index, length) => {
    const start = comment.range[0] + 2 + index;
    return {
      start: sourceCode.getLocFromIndex(start),
      end: sourceCode.getLocFromIndex(start + length),
    };
  };

  // The location of a declaration's name.
  const locOf = declaration => {
    const node = declaration.name ?? declaration;
    return {
      start: sourceCode.getLocFromIndex(node.getStart(sourceFile())),
      end: sourceCode.getLocFromIndex(node.getEnd()),
    };
  };

  return {
    program,
    checker: program.getTypeChecker(),
    api,
    publicDeclarations: () => declarationsIn(api.declarations),
    publicComments: () => commentsOn(api.declarations),
    implementationComments: () => commentsOn(api.implementations),
    locIn,
    locOf,
  };
}

module.exports = { displayName, ruleContext };
