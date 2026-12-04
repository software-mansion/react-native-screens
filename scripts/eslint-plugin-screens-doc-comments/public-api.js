/*
 * The public API: what the package entries (`src/index`, and the subpaths
 * in `files` with their own package.json, except `private`) export from
 * `src/components` or `src/types.ts`, and the members of those declarations.
 * An `export` in a file or in a component's own barrel does not count.
 */

const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const apiByProgram = new WeakMap();

function libraryRoot(program) {
  const { configFilePath } = program.getCompilerOptions();
  if (typeof configFilePath !== 'string') {
    throw new Error(
      '@swmansion/eslint-plugin-screens-doc-comments needs parserOptions.project to be set',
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
    (ts.isPropertySignature(declaration) ||
      ts.isPropertyDeclaration(declaration)) &&
    declaration.type !== undefined &&
    ts.isTypeLiteralNode(declaration.type);
  const isNamespaceObject =
    ts.isVariableDeclaration(declaration) &&
    declaration.initializer !== undefined &&
    ts.isObjectLiteralExpression(declaration.initializer);
  return isInlineObjectProperty || isNamespaceObject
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
  // `exports` maps a name to its symbols; more than one means two entries
  // export different declarations under that name.
  const api = { exports: new Map(), declarations: new Set() };

  const addDeclarations = symbol => {
    if (!isInScope(symbol, root)) {
      return;
    }
    for (const declaration of symbol.declarations ?? []) {
      if (api.declarations.has(declaration)) {
        return;
      }
      api.declarations.add(declaration);
    }
    membersOf(checker, symbol).forEach(addDeclarations);
  };

  for (const entry of entryModules(root)) {
    const moduleSymbol = checker.getSymbolAtLocation(
      entrySourceFile(program, entry),
    );
    for (const exported of checker.getExportsOfModule(moduleSymbol)) {
      const symbol =
        exported.flags & ts.SymbolFlags.Alias
          ? checker.getAliasedSymbol(exported)
          : exported;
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
