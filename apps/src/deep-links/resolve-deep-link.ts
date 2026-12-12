import type React from 'react';
import { Tests } from '../tests';
import type { Scenario } from '../tests/shared/helpers';

const DEEP_LINK_SCHEME = 'fabricexample';

const SCHEME_PREFIX = `${DEEP_LINK_SCHEME}://`;
const PATH_REGEX = /^(?<kind>scenario|issue)\/(?<name>[^/?#]+)\/?(?:[?#].*)?$/;

function findScenario(key: string): Scenario | undefined {
  return [...Object.values(Tests.Feature), ...Object.values(Tests.Integration)]
    .flatMap(group => Object.values<Scenario>(group.scenarios))
    .find(scenario => scenario.scenarioDescription.key === key);
}

function findIssueTest(name: string): React.ComponentType | undefined {
  // `Object.keys` skips the non-enumerable `__esModule` marker of the module object.
  return Object.keys(Tests.Issue).includes(name)
    ? (Tests.Issue[name as keyof typeof Tests.Issue] as React.ComponentType)
    : undefined;
}

export type DeepLinkResolution =
  | { type: 'screen'; component: React.ComponentType }
  | { type: 'examples-list' }
  | { type: 'error'; message: string };

/**
 * Maps a FabricExample deep link to what the app shows. The link format is
 * described in guides/DEEP_LINKS.md.
 */
export function resolveDeepLink(
  url: string | null | undefined,
): DeepLinkResolution {
  if (!url) {
    return { type: 'examples-list' };
  }

  // iOS opens the app for `FabricExample://` too, so the scheme ignores case.
  const hasScheme =
    url.slice(0, SCHEME_PREFIX.length).toLowerCase() === SCHEME_PREFIX;
  const path = url.slice(SCHEME_PREFIX.length);
  // iOS delivers `fabricexample://` as `fabricexample:///`.
  if (hasScheme && (path === '' || path === '/')) {
    return { type: 'examples-list' };
  }

  const groups = hasScheme ? PATH_REGEX.exec(path)?.groups : undefined;
  if (!groups) {
    return {
      type: 'error',
      message: `Unsupported URL "${url}". Use ${DEEP_LINK_SCHEME}://scenario/<key> or ${DEEP_LINK_SCHEME}://issue/<name>.`,
    };
  }

  const kind = groups.kind as 'scenario' | 'issue';
  let name: string;
  try {
    name = decodeURIComponent(groups.name);
  } catch {
    return { type: 'error', message: `Malformed URL "${url}".` };
  }
  const component =
    kind === 'scenario' ? findScenario(name) : findIssueTest(name);

  if (!component) {
    return { type: 'error', message: `No ${kind} named "${name}".` };
  }

  return { type: 'screen', component };
}
