/*
 * Helpers for the TypeScript AST and type checker.
 */

import ts from 'typescript';

export const resolveAlias = <S extends ts.Symbol | undefined>(
  checker: ts.TypeChecker,
  symbol: S,
): S | ts.Symbol =>
  symbol && symbol.flags & ts.SymbolFlags.Alias
    ? checker.getAliasedSymbol(symbol)
    : symbol;

export function withoutParens(
  node: ts.TypeNode | undefined,
): ts.TypeNode | undefined {
  let type = node;
  while (type && ts.isParenthesizedTypeNode(type)) {
    type = type.type;
  }
  return type;
}

export const isProperty = (
  node: ts.Node,
): node is ts.PropertySignature | ts.PropertyDeclaration =>
  ts.isPropertySignature(node) || ts.isPropertyDeclaration(node);

// Returns the type without parentheses and, for an optional property with a
// single type, without `| undefined`, as TypeDoc shows it.
export function propertyType(
  property: ts.PropertySignature | ts.PropertyDeclaration,
): ts.TypeNode | undefined {
  const type = withoutParens(property.type);
  if (!type || !ts.isUnionTypeNode(type) || !property.questionToken) {
    return type;
  }
  const defined = type.types.filter(
    member => member.kind !== ts.SyntaxKind.UndefinedKeyword,
  );
  return defined.length === 1 ? withoutParens(defined[0]) : type;
}

// Returns the declaration a member belongs to, e.g. `Tabs` for `Tabs.Host`.
export function memberOwner(
  declaration: ts.Declaration,
):
  | ts.InterfaceDeclaration
  | ts.TypeAliasDeclaration
  | ts.VariableDeclaration
  | undefined {
  const { parent } = declaration;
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

// Returns the symbol of a property's type if it is a single named type, e.g.
// `TabsScreenIconIOS | undefined`.
export function namedTypeOf(
  checker: ts.TypeChecker,
  declaration: ts.Declaration,
): ts.Symbol | undefined {
  const node = isProperty(declaration)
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
