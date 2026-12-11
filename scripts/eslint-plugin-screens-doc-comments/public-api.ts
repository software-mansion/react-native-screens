/*
 * The public API: what the package entries (`src/index`, and the subpaths
 * in `files` with their own package.json, except `private`) export from
 * `src/components` or `src/types.ts`, and the members of those declarations.
 * An `export` in a file or in a component's own barrel does not count.
 */

import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

import { isProperty, propertyType, resolveAlias } from './ts-helpers.ts';

export interface PublicApi {
  // A name maps to its symbols; more than one means two entries export
  // different declarations under that name.
  exports: Map<string, Set<ts.Symbol>>;
  declarations: Set<ts.Declaration>;
  // The declarations behind the namespace keys, e.g. `TabsHost` in
  // `Host: TabsHost`. TypeDoc would show their comments as the component's.
  implementations: Set<ts.Declaration>;
  namespaces: Set<ts.Declaration>;
  // The namespace keys and the standalone components, e.g. `SafeAreaView`.
  components: Set<ts.Declaration>;
  // Maps a props type to its components, e.g. `TabsHostProps` to `Tabs.Host`.
  componentsByPropsType: Map<ts.Symbol, Set<string>>;
}

interface Manifest {
  'react-native': string;
  files?: string[];
}

const apiByProgram = new WeakMap<ts.Program, PublicApi>();

function libraryRoot(program: ts.Program): string {
  const { configFilePath } = program.getCompilerOptions();
  if (typeof configFilePath !== 'string') {
    throw new Error(
      '@swmansion/eslint-plugin-screens-doc-comments needs parserOptions.project to be set',
    );
  }
  return path.posix.dirname(configFilePath);
}

// typescript-eslint lower-cases file names on a case-insensitive file system.
const normalizePath = (fileName: string) =>
  ts.sys.useCaseSensitiveFileNames ? fileName : fileName.toLowerCase();

const readJson = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));

function entryModules(root: string): string[] {
  const manifest: Manifest = readJson(path.join(root, 'package.json'));
  const entries = [path.posix.join(root, manifest['react-native'])];
  for (const pattern of manifest.files ?? []) {
    const subpath = pattern.replace(/\/$/, '');
    const subManifest = path.join(root, subpath, 'package.json');
    if (
      pattern.startsWith('!') ||
      subpath === 'private' ||
      !fs.existsSync(subManifest)
    ) {
      continue;
    }
    const { 'react-native': entry }: Partial<Manifest> = readJson(subManifest);
    if (entry) {
      entries.push(path.posix.join(root, subpath, entry));
    }
  }
  return entries;
}

function entrySourceFile(program: ts.Program, entry: string): ts.SourceFile {
  for (const suffix of ['.ts', '.tsx', '/index.ts', '/index.tsx']) {
    const sourceFile = program.getSourceFile(entry + suffix);
    if (sourceFile) {
      return sourceFile;
    }
  }
  throw new Error(`The package entry ${entry} is not in the program`);
}

function isInScope(symbol: ts.Symbol, root: string): boolean {
  const components = normalizePath(`${root}/src/components/`);
  const types = normalizePath(`${root}/src/types.ts`);
  return (symbol.declarations ?? []).some(declaration => {
    const fileName = normalizePath(declaration.getSourceFile().fileName);
    return fileName.startsWith(components) || fileName === types;
  });
}

// Matches a constant with an object literal, e.g.
// `export const Tabs = { Host: TabsHost, … }`. Every such public constant is
// taken for a namespace of components; the library exports no other kind.
const isNamespaceObject = (declaration: ts.Declaration) =>
  ts.isVariableDeclaration(declaration) &&
  declaration.initializer !== undefined &&
  ts.isObjectLiteralExpression(declaration.initializer);

// The members the API reference lists, as the generator's `membersOf` reads
// them: those of an interface, of an object type alias, of a namespace object
// and of a property's inline object type. A property typed with a named type
// has none: its members are linked through that type.
function membersOf(checker: ts.TypeChecker, symbol: ts.Symbol): ts.Symbol[] {
  const declaration = symbol.declarations?.[0];
  if (!declaration) {
    return [];
  }
  if (
    ts.isInterfaceDeclaration(declaration) ||
    (ts.isTypeAliasDeclaration(declaration) &&
      ts.isTypeLiteralNode(declaration.type))
  ) {
    return checker.getPropertiesOfType(checker.getDeclaredTypeOfSymbol(symbol));
  }
  if (isNamespaceObject(declaration)) {
    return checker.getPropertiesOfType(checker.getTypeOfSymbol(symbol));
  }
  const type = isProperty(declaration) ? propertyType(declaration) : undefined;
  return type && ts.isTypeLiteralNode(type)
    ? checker.getPropertiesOfType(checker.getTypeFromTypeNode(type))
    : [];
}

// Only types written outside code are read: the value of a declaration with a
// written type (`x: X = y as { … }`) and block bodies are skipped, so a return
// type inferred from a `return` is not checked. Without a written type, the
// value or an arrow's expression body is read, as it gives the type.
const isCode = (node: ts.Node, child: ts.Node) =>
  ts.isBlock(child) ||
  ((ts.isVariableDeclaration(node) || ts.isParameter(node)) &&
    node.type !== undefined &&
    child === node.initializer) ||
  (ts.isArrowFunction(node) && node.type !== undefined && child === node.body);

// Returns the members of every object type inside a declaration, e.g. in
// `ViewProps & { … }` or `{ … }[]`. The generator checks their comments, but
// only the ones from `membersOf` can be linked: the rest have no anchor.
function inlineMembers(node: ts.Node): ts.TypeElement[] {
  const members = ts.isTypeLiteralNode(node)
    ? node.members.filter(({ name }) => name)
    : [];
  ts.forEachChild(node, child => {
    if (!isCode(node, child)) {
      members.push(...inlineMembers(child));
    }
  });
  return members;
}

// Returns e.g. `TabsHost` for the key `Host: TabsHost`. The value can also be
// a key of another object, as in `Column: SplitScreen.Column`.
function keyValue(
  checker: ts.TypeChecker,
  declaration: ts.Declaration,
): ts.Symbol | undefined {
  let symbol: ts.Symbol | undefined;
  if (ts.isShorthandPropertyAssignment(declaration)) {
    symbol = checker.getShorthandAssignmentValueSymbol(declaration);
  } else if (
    ts.isPropertyAssignment(declaration) &&
    (ts.isIdentifier(declaration.initializer) ||
      ts.isPropertyAccessExpression(declaration.initializer))
  ) {
    symbol = checker.getSymbolAtLocation(declaration.initializer);
  }
  symbol = resolveAlias(checker, symbol);
  const value = symbol?.valueDeclaration;
  return value &&
    (ts.isPropertyAssignment(value) || ts.isShorthandPropertyAssignment(value))
    ? keyValue(checker, value)
    : symbol;
}

function signaturesOf(
  checker: ts.TypeChecker,
  value: ts.Symbol,
): ts.Signature[] {
  const type = checker.getTypeOfSymbol(value);
  return (type.isUnion() ? type.types : [type]).flatMap(part => [
    ...part.getCallSignatures(),
    ...part.getConstructSignatures(),
  ]);
}

// Finds our types also when they are wrapped, e.g. `Readonly<XProps>`,
// `PropsWithChildren<XProps>` or `XProps & { … }`.
function propsTypesIn(type: ts.Type, root: string): ts.Symbol[] {
  const named = [type.aliasSymbol, type.getSymbol()].find(
    symbol => symbol && isInScope(symbol, root),
  );
  return named
    ? [named]
    : [
        ...(type.aliasTypeArguments ?? []),
        ...(type.isUnionOrIntersection() ? type.types : []),
      ].flatMap(part => propsTypesIn(part, root));
}

export function publicApi(program: ts.Program): PublicApi {
  const cached = apiByProgram.get(program);
  if (cached) {
    return cached;
  }

  const root = libraryRoot(program);
  const checker = program.getTypeChecker();
  const api: PublicApi = {
    exports: new Map(),
    declarations: new Set(),
    implementations: new Set(),
    namespaces: new Set(),
    components: new Set(),
    componentsByPropsType: new Map(),
  };

  const isOverloadImplementation = (declaration: ts.Declaration) =>
    ts.isFunctionDeclaration(declaration) &&
    checker.isImplementationOfOverload(declaration) === true;

  const addInlineMembers = (declaration: ts.Declaration) => {
    if (!isOverloadImplementation(declaration)) {
      inlineMembers(declaration).forEach(member =>
        api.declarations.add(member),
      );
    }
  };

  const addDeclarations = (symbol: ts.Symbol) => {
    // `export * as X from` is declared by a whole file, which has no doc
    // comment. The implementation of an overloaded function cannot be called,
    // only the overloads can.
    const declarations = (symbol.declarations ?? []).filter(
      declaration =>
        !ts.isSourceFile(declaration) && !isOverloadImplementation(declaration),
    );
    if (
      !isInScope(symbol, root) ||
      declarations.every(declaration => api.declarations.has(declaration))
    ) {
      return;
    }
    for (const declaration of declarations) {
      api.declarations.add(declaration);
      addInlineMembers(declaration);
    }
    membersOf(checker, symbol).forEach(addDeclarations);
  };

  const addComponent = (
    declaration: ts.Declaration,
    name: string,
    value: ts.Symbol,
  ) => {
    api.components.add(declaration);
    const ownPropsTypes = signaturesOf(checker, value)
      .flatMap(signature => signature.parameters.slice(0, 1))
      .flatMap(props => propsTypesIn(checker.getTypeOfSymbol(props), root));
    for (const propsType of ownPropsTypes) {
      api.componentsByPropsType.set(
        propsType,
        (api.componentsByPropsType.get(propsType) ?? new Set()).add(name),
      );
    }
  };

  for (const entry of entryModules(root)) {
    const moduleSymbol = checker.getSymbolAtLocation(
      entrySourceFile(program, entry),
    );
    if (!moduleSymbol) {
      throw new Error(`The package entry ${entry} is not a module`);
    }
    for (const exported of checker.getExportsOfModule(moduleSymbol)) {
      const symbol = resolveAlias(checker, exported);
      if (!isInScope(symbol, root)) {
        continue;
      }
      api.exports.set(
        exported.name,
        (api.exports.get(exported.name) ?? new Set()).add(symbol),
      );
      addDeclarations(symbol);
    }
  }

  for (const [name, symbols] of api.exports) {
    for (const symbol of symbols) {
      const declaration = symbol.declarations?.[0];
      if (!declaration || !(symbol.flags & ts.SymbolFlags.Value)) {
        continue;
      }
      if (!isNamespaceObject(declaration)) {
        // As in JSX, a component starts with a capital letter. Other values,
        // e.g. hooks, are not components.
        if (/^[A-Z]/.test(name) && signaturesOf(checker, symbol).length > 0) {
          addComponent(declaration, name, symbol);
          // A component is described on its first overload, as its props are
          // described on their type.
          symbol.declarations
            ?.filter(ts.isFunctionDeclaration)
            .slice(1)
            .forEach(overload => api.declarations.delete(overload));
        }
        continue;
      }
      api.namespaces.add(declaration);
      for (const key of membersOf(checker, symbol)) {
        const keyDeclaration = key.declarations?.[0];
        if (keyDeclaration) {
          const value = keyValue(checker, keyDeclaration);
          for (const implementation of value?.declarations ?? []) {
            api.implementations.add(implementation);
            addInlineMembers(implementation);
          }
          // `Host: memo(TabsHost)` has no value symbol, but the key itself has
          // the type of the component.
          addComponent(keyDeclaration, `${name}.${key.name}`, value ?? key);
        }
      }
    }
  }

  apiByProgram.set(program, api);
  return api;
}

// Not a member that React Native, React or the language adds (`onLayout`,
// `displayName`, `toString`).
export function publicMember(
  program: ts.Program,
  symbol: ts.Symbol,
  name: string,
): ts.Symbol | undefined {
  const member = membersOf(program.getTypeChecker(), symbol).find(
    candidate => candidate.name === name,
  );
  return member && isInScope(member, libraryRoot(program)) ? member : undefined;
}
