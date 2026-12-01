/*
 * Writes the `commonHeaderSearchPaths` and `gammaHeaderSearchPaths` lists in
 * `Package.swift`.
 *
 * SPM has no header maps, so every directory under `ios/` that holds a header
 * must be listed for bare-name imports (`#import "RNSFoo.h"`) to resolve.
 * Directories under `ios/gamma` go to the gamma list, which the manifest uses
 * only with `RNS_GAMMA_ENABLED=1`; `ios/stubs` takes their place otherwise and
 * is named in the manifest itself. `common/cpp` and `cpp` are fixed include
 * roots: their headers are included by path
 * (e.g. `<react/renderer/components/rnscreens/...>`).
 *
 * Usage: `node scripts/generate-spm-header-paths.js [--check]`. With
 * `--check`, nothing is written; the script exits 1 if `Package.swift` is out
 * of date.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PACKAGE_SWIFT = path.join(ROOT, 'Package.swift');
const GAMMA_ROOT = 'ios/gamma';
const STUBS_ROOT = 'ios/stubs';
const FIXED_ROOTS = ['common/cpp', 'cpp'];
const LIST_NAMES = ['commonHeaderSearchPaths', 'gammaHeaderSearchPaths'];

function listPattern(name) {
  return new RegExp(`(let ${name}: \\[String\\] = \\[\\n)([\\s\\S]*?)(\\n\\])`);
}

function isUnder(dir, root) {
  return dir === root || dir.startsWith(`${root}/`);
}

function listHeaderDirs(dir) {
  const entries = fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true });
  const hasHeader = entries.some(
    entry => entry.isFile() && entry.name.endsWith('.h'),
  );
  return [
    ...(hasHeader ? [dir] : []),
    ...entries
      .filter(entry => entry.isDirectory())
      .flatMap(entry => listHeaderDirs(`${dir}/${entry.name}`)),
  ];
}

/** Expected entries of each list, keyed by the list's name in Package.swift. */
function computeHeaderSearchPaths() {
  const headerDirs = listHeaderDirs('ios').sort();
  return {
    commonHeaderSearchPaths: [
      ...headerDirs.filter(
        dir => !isUnder(dir, GAMMA_ROOT) && !isUnder(dir, STUBS_ROOT),
      ),
      ...FIXED_ROOTS,
    ],
    gammaHeaderSearchPaths: headerDirs.filter(dir => isUnder(dir, GAMMA_ROOT)),
  };
}

function readList(contents, name) {
  const match = contents.match(listPattern(name));
  if (!match) {
    throw new Error(`\`${name}\` list not found in Package.swift`);
  }
  return [...match[2].matchAll(/"([^"]+)"/g)].map(m => m[1]);
}

/** Returns a description of each difference; empty when up to date. */
function checkHeaderSearchPaths() {
  const contents = fs.readFileSync(PACKAGE_SWIFT, 'utf8');
  const expectedLists = computeHeaderSearchPaths();
  return LIST_NAMES.flatMap(name => {
    const expected = expectedLists[name];
    const entries = readList(contents, name);
    const missing = expected.filter(entry => !entries.includes(entry));
    const extra = entries.filter(entry => !expected.includes(entry));
    return [
      ...missing.map(
        entry => `Package.swift: "${entry}" is missing from ${name}`,
      ),
      ...extra.map(entry => `Package.swift: stale "${entry}" in ${name}`),
      ...(missing.length === 0 &&
      extra.length === 0 &&
      expected.join() !== entries.join()
        ? [`Package.swift: ${name} is not in generated order`]
        : []),
    ];
  });
}

function writeHeaderSearchPaths() {
  const expectedLists = computeHeaderSearchPaths();
  const contents = LIST_NAMES.reduce((current, name) => {
    readList(current, name);
    const list = expectedLists[name].map(entry => `    "${entry}",`).join('\n');
    return current.replace(
      listPattern(name),
      (_, open, __, close) => open + list + close,
    );
  }, fs.readFileSync(PACKAGE_SWIFT, 'utf8'));
  fs.writeFileSync(PACKAGE_SWIFT, contents);
}

module.exports = { checkHeaderSearchPaths };

if (require.main === module) {
  if (process.argv.includes('--check')) {
    const problems = checkHeaderSearchPaths();
    if (problems.length > 0) {
      console.error(problems.join('\n'));
      console.error(
        '\nRun `yarn generate-spm-header-paths` to update Package.swift.',
      );
      process.exit(1);
    }
  } else {
    writeHeaderSearchPaths();
  }
}
