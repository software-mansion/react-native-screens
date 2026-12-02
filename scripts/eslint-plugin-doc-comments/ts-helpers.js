/*
 * Small helpers over the TypeScript AST and checker, shared by the public API
 * and the rules.
 */

const ts = require('typescript');

const resolveAlias = (checker, symbol) =>
  symbol && symbol.flags & ts.SymbolFlags.Alias
    ? checker.getAliasedSymbol(symbol)
    : symbol;

function withoutParens(node) {
  let type = node;
  while (type && ts.isParenthesizedTypeNode(type)) {
    type = type.type;
  }
  return type;
}

const isProperty = declaration =>
  ts.isPropertySignature(declaration) || ts.isPropertyDeclaration(declaration);

// The declaration a member belongs to: an interface, an alias of an object
// type, or a variable holding an object (`Tabs` for `Tabs.Host`).
function memberOwner(declaration) {
  const parent = declaration.parent;
  if (ts.isInterfaceDeclaration(parent)) {
    return parent;
  }
  if (
    ts.isTypeLiteralNode(parent) &&
    ts.isTypeAliasDeclaration(parent.parent)
  ) {
    return parent.parent;
  }
  if (
    ts.isObjectLiteralExpression(parent) &&
    ts.isVariableDeclaration(parent.parent)
  ) {
    return parent.parent;
  }
  return undefined;
}

// The symbol of a property's type when it is one named type, such as
// `TabsScreenIconIOS | undefined`, with aliases resolved.
function namedTypeOf(checker, declaration) {
  const node =
    declaration && isProperty(declaration)
      ? withoutParens(declaration.type)
      : undefined;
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
  return types.length === 1 && ts.isTypeReferenceNode(types[0])
    ? resolveAlias(checker, checker.getSymbolAtLocation(types[0].typeName))
    : undefined;
}

module.exports = {
  isProperty,
  memberOwner,
  namedTypeOf,
  resolveAlias,
  withoutParens,
};
