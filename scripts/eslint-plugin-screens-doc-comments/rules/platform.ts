/*
 * Enforces the `@platform` rules of RFC-1947:
 *
 * 1. Components, props (including the `ios` and `android` keys), fields,
 *    commands and ref keys have `@platform`, and nothing else has one.
 * 2. The docs generator can parse it.
 * 3. Its platforms are in alphabetical order, and versions have no trailing
 *    `.0`.
 *
 * Declarations without a doc comment are reported by `required`.
 */

import { ESLintUtils } from '@typescript-eslint/utils';
import ts from 'typescript';

import type { PublicApi } from '../public-api.ts';
import { displayName, ruleContext } from '../rule-context.ts';
import { isProperty } from '../ts-helpers.ts';

// Keep in sync with `parsePlatformTag` in react-native-screens-docs
// (plugins/typedoc-rns/feature-map.mts).
const PLATFORMS = ['android', 'ios', 'tvos', 'visionos', 'web', 'windows'];
const VERSION = String.raw`\d+(?:\.\d+)*`;
// Matches e.g. `web`, `ios >= 18`, `ios <= 18` and `ios 16 - 18`. Upper case is
// allowed here so that `iOS` is reported as an unknown platform.
const ENTRY = new RegExp(
  `^(?<platform>[A-Za-z]+)(?: [<>]= ${VERSION}| (?<from>${VERSION}) - (?<to>${VERSION}))?$`,
);

const messages = {
  noPlatform:
    '`{{name}}` has no `@platform`; components, props, fields and commands need one.',
  problem: '`@platform`: {{problem}}.',
  notAllowed:
    '`{{name}}` takes no `@platform`; remove it. Only components, props, fields and commands take one.',
};

interface PlatformEntry {
  text: string;
  platform: string;
}

function compareVersions(a: string, b: string): number {
  const left = a.split('.').map(Number);
  const right = b.split('.').map(Number);
  for (let index = 0; index < Math.max(left.length, right.length); index++) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0);
    if (difference !== 0) {
      return difference;
    }
  }
  return 0;
}

function parsePlatform(text: string): {
  entries: PlatformEntry[];
  malformed: string[];
} {
  const entries: PlatformEntry[] = [];
  const malformed: string[] = [];
  if (text === '') {
    return { entries, malformed: ['it lists no platform'] };
  }
  for (const raw of text.split(',')) {
    const entry = raw.trim().replace(/\s*\n\s*/g, ' ');
    const groups = ENTRY.exec(entry)?.groups;
    if (entry === '') {
      malformed.push('an entry is empty (a trailing or doubled comma?)');
    } else if (!groups) {
      malformed.push(
        `\`${entry}\` is not \`<platform>\`, \`<platform> >= <version>\`, \`<platform> <= <version>\` or \`<platform> <version> - <version>\``,
      );
    } else if (raw.trim().includes('\n')) {
      malformed.push(`\`${entry}\` is split across lines; keep it on one`);
    } else if (!PLATFORMS.includes(groups.platform)) {
      malformed.push(
        `\`${groups.platform}\` is not one of ${PLATFORMS.join(', ')}`,
      );
    } else if (entries.some(known => known.platform === groups.platform)) {
      malformed.push(`\`${groups.platform}\` is listed twice`);
    } else if (groups.from && compareVersions(groups.from, groups.to) >= 0) {
      malformed.push(`in \`${entry}\` the first version is not below the last`);
    } else {
      entries.push({ text: entry, platform: groups.platform });
    }
  }
  return { entries, malformed };
}

function styleProblems(entries: PlatformEntry[]): string[] {
  const withoutZeros = (text: string) => text.replace(/(?:\.0)+(?= |$)/g, '');
  const problems: string[] = [];
  const sorted = [...entries].sort((a, b) =>
    a.platform.localeCompare(b.platform),
  );
  if (sorted.some((entry, index) => entry !== entries[index])) {
    const fixed = sorted.map(entry => withoutZeros(entry.text)).join(', ');
    problems.push(
      `the platforms are not in alphabetical order; write \`${fixed}\``,
    );
  }
  for (const { text } of entries) {
    const fixed = withoutZeros(text);
    if (fixed !== text) {
      problems.push(`\`${text}\` has a trailing \`.0\`; write \`${fixed}\``);
    }
  }
  return problems;
}

// Other declarations (types, namespaces, hooks) take no `@platform`.
const takesPlatform = (api: PublicApi, declaration: ts.Declaration) =>
  api.components.has(declaration) ||
  isProperty(declaration) ||
  ts.isMethodSignature(declaration) ||
  ts.isMethodDeclaration(declaration);

export const platform = ESLintUtils.RuleCreator.withoutDocs({
  defaultOptions: [],
  meta: {
    type: 'problem',
    docs: {
      description:
        '`@platform` is where RFC-1947 requires it, and written the way the generator reads it',
    },
    schema: [],
    messages,
  },

  create(context) {
    const { api, publicComments, locIn, locOf } = ruleContext(context);

    return {
      Program() {
        for (const found of publicComments()) {
          const { declaration } = found;
          const tag = found.doc.blockTag('@platform');
          const report = (
            messageId: keyof typeof messages,
            data?: Record<string, string>,
          ) =>
            context.report({
              loc: tag
                ? locIn(found, tag.index, tag.length)
                : locOf(declaration),
              messageId,
              data: { name: displayName(declaration), ...data },
            });

          if (!takesPlatform(api, declaration)) {
            if (tag) {
              report('notAllowed');
            }
          } else if (!tag) {
            report('noPlatform');
          } else {
            const { entries, malformed } = parsePlatform(tag.content);
            for (const problem of malformed.length > 0
              ? malformed
              : styleProblems(entries)) {
              report('problem', { problem });
            }
          }
        }
      },
    };
  },
});
