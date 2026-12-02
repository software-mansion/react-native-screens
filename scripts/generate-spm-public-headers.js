/*
 * Writes the public header directories of the Swift package, `spm/include`
 * and `spm/include-gamma`.
 *
 * SwiftPM gives a package that depends on RNScreens one include directory,
 * the target's `publicHeadersPath`, and builds the `RNScreens` module from
 * every header in it. `ios/` cannot be that directory: its headers import
 * headers of other subdirectories by bare name (`#import "RNSDefines.h"`),
 * which only the target's own header search paths resolve. So each public
 * header gets a forwarding header in one flat directory, the way CocoaPods
 * links them into `Headers/Public`.
 *
 * The two directories hold what the podspec makes public in each mode:
 * `spm/include` every header under `ios/` except `ios/gamma`,
 * `spm/include-gamma` every header except `ios/stubs`. `Package.swift` picks
 * one by `RNS_GAMMA_ENABLED`.
 *
 * Usage: `node scripts/generate-spm-public-headers.js [--check]`. With
 * `--check`, nothing is written; the script exits 1 if a directory is out of
 * date.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const HEADERS_ROOT = 'ios';
const VARIANTS = [
  { dir: 'spm/include', excludedRoot: 'ios/gamma' },
  { dir: 'spm/include-gamma', excludedRoot: 'ios/stubs' },
];

function listHeaders(dir) {
  return fs
    .readdirSync(path.join(ROOT, dir), { withFileTypes: true })
    .flatMap(entry => {
      const entryPath = `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        return entry.name.endsWith('.xcodeproj') ? [] : listHeaders(entryPath);
      }
      return entry.name.endsWith('.h') ? [entryPath] : [];
    });
}

/** Forwarding header contents of one directory, keyed by file name. */
function computeForwardingHeaders({ dir, excludedRoot }) {
  const toRepositoryRoot = path.relative(dir, '.');
  const forwardingHeaders = new Map();
  listHeaders(HEADERS_ROOT)
    .filter(header => !header.startsWith(`${excludedRoot}/`))
    .sort()
    .forEach(header => {
      const name = path.basename(header);
      if (forwardingHeaders.has(name)) {
        throw new Error(
          `${name} exists in more than one directory under ${HEADERS_ROOT}/; public header names must be unique`,
        );
      }
      forwardingHeaders.set(name, `#import "${toRepositoryRoot}/${header}"\n`);
    });
  return forwardingHeaders;
}

function listExistingFiles(dir) {
  const absolutePath = path.join(ROOT, dir);
  return fs.existsSync(absolutePath) ? fs.readdirSync(absolutePath) : [];
}

/** Returns a description of each difference; empty when up to date. */
function checkPublicHeaders() {
  return VARIANTS.flatMap(variant => {
    const expected = computeForwardingHeaders(variant);
    const existing = listExistingFiles(variant.dir);
    return [
      ...[...expected.keys()]
        .filter(name => !existing.includes(name))
        .map(name => `${variant.dir}/${name} is missing`),
      ...existing
        .filter(name => !expected.has(name))
        .map(name => `${variant.dir}/${name} has no header to forward to`),
      ...existing
        .filter(
          name =>
            expected.has(name) &&
            fs.readFileSync(path.join(ROOT, variant.dir, name), 'utf8') !==
              expected.get(name),
        )
        .map(name => `${variant.dir}/${name} forwards to the wrong header`),
    ];
  });
}

function writePublicHeaders() {
  VARIANTS.forEach(variant => {
    const expected = computeForwardingHeaders(variant);
    const absolutePath = path.join(ROOT, variant.dir);
    fs.mkdirSync(absolutePath, { recursive: true });
    listExistingFiles(variant.dir)
      .filter(name => !expected.has(name))
      .forEach(name => fs.rmSync(path.join(absolutePath, name)));
    expected.forEach((contents, name) =>
      fs.writeFileSync(path.join(absolutePath, name), contents),
    );
  });
}

module.exports = { checkPublicHeaders };

if (require.main === module) {
  if (process.argv.includes('--check')) {
    const problems = checkPublicHeaders();
    if (problems.length > 0) {
      console.error(problems.join('\n'));
      console.error(
        '\nRun `yarn generate-spm-public-headers` to update the directories.',
      );
      process.exit(1);
    }
  } else {
    writePublicHeaders();
  }
}
