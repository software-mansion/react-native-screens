/*
 * The v5 public API: what the package entries (`src/index`, and the subpaths
 * in `files` with their own package.json, except `private`) export from
 * `src/components` or `src/types.ts`, and the members of those declarations.
 * An `export` in a file or in a component's own barrel does not count.
 */

const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const {
  isProperty,
  memberOwner,
  namedTypeOf,
  resolveAlias,
} = require('./ts-helpers');

const apiByProgram = new WeakMap();

function libraryRoot(program) {
  const { configFilePath } = program.getCompilerOptions();
  if (typeof configFilePath !== 'string') {
    throw new Error(
      '@swmansion/eslint-plugin-doc-comments needs parserOptions.project to be set',
    );
  }
  return path.posix.dirname(configFilePath);
}

// typescript-eslint lower-cases file names on a case-insensitive file system.
const normalizePath = fileName =>
  ts.sys.useCaseSensitiveFileNames ? fileName : fileName.toLowerCase();

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));

function entryModules(root) {
  const manifest = readJson(path.join(root, 'package.json'));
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
    const entry = readJson(subManifest)['react-native'];
    if (entry) {
      entries.push(path.posix.join(root, subpath, entry));
    }
  }
  return entries;
}

function entrySourceFile(program, entry) {
  for (const suffix of ['.ts', '.tsx', '/index.ts', '/index.tsx']) {
    const sourceFile = program.getSourceFile(entry + suffix);
    if (sourceFile) {
      return sourceFile;
    }
  }
  throw new Error(`The package entry ${entry} is not in the program`);
}

function isInScope(symbol, root) {
  const components = normalizePath(`${root}/src/components/`);
  const types = normalizePath(`${root}/src/types.ts`);
  return (symbol.declarations ?? []).some(declaration => {
    const fileName = normalizePath(declaration.getSourceFile().fileName);
    return fileName.startsWith(components) || fileName === types;
  });
}

// `export const Tabs = { Host: TabsHost, … }`.
const isNamespaceObject = declaration =>
  ts.isVariableDeclaration(declaration) &&
  declaration.initializer !== undefined &&
  ts.isObjectLiteralExpression(declaration.initializer);

// The members the API reference lists, as the generator's `membersOf` reads
// them: those of an interface, of an object type alias, of a namespace object
// and of a property's inline object type. A property typed with a named type
// has none: its members are linked through that type.
function membersOf(checker, symbol) {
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
  const isInlineObjectProperty =
    isProperty(declaration) &&
    declaration.type !== undefined &&
    ts.isTypeLiteralNode(declaration.type);
  return isInlineObjectProperty || isNamespaceObject(declaration)
    ? checker.getPropertiesOfType(checker.getTypeOfSymbol(symbol))
    : [];
}

function publicApi(program) {
  const cached = apiByProgram.get(program);
  if (cached) {
    return cached;
  }

  const root = libraryRoot(program);
  const checker = program.getTypeChecker();
  const resolve = symbol => resolveAlias(checker, symbol);
  // `exports` maps a name to its symbols; more than one means two entries
  // export different declarations under that name. `implementations` are the
  // functions behind a namespace's keys (`Host: TabsHost`): TypeDoc would show
  // their own comment as the component's. `components` are the namespace keys
  // and the other public values; `propsTypes` the types whose members are a
  // component's props, `propsTypeOwners` the components each component's own
  // props type belongs to, and `props` the members of the props types.
  const api = {
    exports: new Map(),
    declarations: new Set(),
    implementations: new Set(),
    namespaces: new Set(),
    components: new Set(),
    propsTypes: new Set(),
    propsTypeOwners: new Map(),
    props: new Set(),
  };

  // The value behind a namespace key: `Host: TabsHost`, or a key of another
  // object, `Column: SplitScreen.Column`.
  const keyValue = declaration => {
    let symbol;
    if (ts.isShorthandPropertyAssignment(declaration)) {
      symbol = resolve(checker.getShorthandAssignmentValueSymbol(declaration));
    } else if (
      ts.isPropertyAssignment(declaration) &&
      (ts.isIdentifier(declaration.initializer) ||
        ts.isPropertyAccessExpression(declaration.initializer))
    ) {
      symbol = resolve(checker.getSymbolAtLocation(declaration.initializer));
    }
    const value = symbol?.valueDeclaration;
    return value &&
      (ts.isPropertyAssignment(value) ||
        ts.isShorthandPropertyAssignment(value))
      ? keyValue(value)
      : symbol;
  };

  const addDeclarations = symbol => {
    const declarations = symbol.declarations ?? [];
    if (
      !isInScope(symbol, root) ||
      declarations.every(declaration => api.declarations.has(declaration))
    ) {
      return;
    }
    for (const declaration of declarations) {
      api.declarations.add(declaration);
      for (const implementation of keyValue(declaration)?.declarations ?? []) {
        api.implementations.add(implementation);
      }
    }
    membersOf(checker, symbol).forEach(addDeclarations);
  };

  // A props type's bases (`TabsHostPropsBase`) and the types of its `ios` and
  // `android` keys hold props too.
  const addPropsTypes = symbol => {
    if (!symbol || !isInScope(symbol, root) || api.propsTypes.has(symbol)) {
      return;
    }
    api.propsTypes.add(symbol);
    for (const declaration of symbol.declarations ?? []) {
      for (const clause of ts.isInterfaceDeclaration(declaration)
        ? declaration.heritageClauses ?? []
        : []) {
        for (const base of clause.types) {
          addPropsTypes(resolve(checker.getSymbolAtLocation(base.expression)));
        }
      }
    }
    for (const key of membersOf(checker, symbol)) {
      if (key.name === 'ios' || key.name === 'android') {
        addPropsTypes(namedTypeOf(checker, key.declarations?.[0]));
      }
    }
  };

  // The library's types in a component's props parameter, also when wrapped:
  // `Readonly<XProps>`, `PropsWithChildren<XProps>`, `XProps & {…}`, or the
  // props of `ComponentType<XProps>`, `memo` and `forwardRef`.
  const propsTypesIn = (type, found = new Set()) => {
    const named = [type.aliasSymbol, type.getSymbol()].find(
      symbol => symbol && isInScope(symbol, root),
    );
    if (named) {
      found.add(named);
      return found;
    }
    for (const part of [
      ...(type.aliasTypeArguments ?? []),
      ...(type.isUnionOrIntersection() ? type.types : []),
    ]) {
      propsTypesIn(part, found);
    }
    return found;
  };
  const addComponent = (declaration, name, value) => {
    api.components.add(declaration);
    const type = value && checker.getTypeOfSymbol(value);
    const signatures = (type?.isUnion() ? type.types : type ? [type] : [])
      .flatMap(part => [
        ...part.getCallSignatures(),
        ...part.getConstructSignatures(),
      ])
      .filter(signature => signature.parameters.length > 0);
    for (const signature of signatures) {
      const parameter = signature.parameters[0];
      const found = propsTypesIn(checker.getTypeOfSymbol(parameter));
      found.forEach(addPropsTypes);
      // TypeScript reads `type XProps = XPropsBase` as the base, so the props
      // type users see is the public one the parameter names, if any.
      const typeNode = parameter.valueDeclaration?.type;
      const written =
        typeNode && ts.isTypeReferenceNode(typeNode)
          ? resolve(checker.getSymbolAtLocation(typeNode.typeName))
          : undefined;
      const isPublic = written?.declarations?.some(declaration =>
        api.declarations.has(declaration),
      );
      if (isPublic) {
        addPropsTypes(written);
      }
      for (const props of isPublic ? [written] : found) {
        api.propsTypeOwners.set(
          props,
          (api.propsTypeOwners.get(props) ?? new Set()).add(name),
        );
      }
    }
  };

  for (const entry of entryModules(root)) {
    const moduleSymbol = checker.getSymbolAtLocation(
      entrySourceFile(program, entry),
    );
    for (const exported of checker.getExportsOfModule(moduleSymbol)) {
      const symbol = resolve(exported);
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

  // Every public value is a component or a namespace object of components.
  for (const [name, symbols] of api.exports) {
    for (const symbol of symbols) {
      const declaration = symbol.declarations?.[0];
      if (!declaration || !(symbol.flags & ts.SymbolFlags.Value)) {
        continue;
      }
      if (isNamespaceObject(declaration)) {
        api.namespaces.add(declaration);
        for (const key of membersOf(checker, symbol)) {
          const keyDeclaration = key.declarations?.[0];
          if (keyDeclaration) {
            // A key built by a call (`Host: memo(TabsHost)`) has no value
            // of its own; its type is the component's.
            addComponent(
              keyDeclaration,
              `${name}.${key.name}`,
              keyValue(keyDeclaration) ?? key,
            );
          }
        }
      } else {
        addComponent(declaration, name, symbol);
      }
    }
  }

  // A prop is a member declared in a props type.
  for (const declaration of api.declarations) {
    const owner = memberOwner(declaration);
    if (owner && api.propsTypes.has(checker.getSymbolAtLocation(owner.name))) {
      api.props.add(declaration);
    }
  }

  apiByProgram.set(program, api);
  return api;
}

// Not a member that React Native, React or the language adds (`onLayout`,
// `displayName`, `toString`).
function publicMember(program, symbol, name) {
  const member = membersOf(program.getTypeChecker(), symbol).find(
    candidate => candidate.name === name,
  );
  return member && isInScope(member, libraryRoot(program)) ? member : undefined;
}

module.exports = { publicApi, publicMember };
