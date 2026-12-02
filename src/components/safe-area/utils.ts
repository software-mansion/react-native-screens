import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

const KEY_SUFFIXES = [
  '',
  'Vertical',
  'Horizontal',
  'Top',
  'Bottom',
  'Left',
  'Right',
  'Start',
  'End',
  'Block',
  'BlockStart',
  'BlockEnd',
  'Inline',
  'InlineStart',
  'InlineEnd',
] as const;

type KeySuffix = (typeof KEY_SUFFIXES)[number];

const SPACING_KEYS = {
  padding: new Set<string>(KEY_SUFFIXES.map(suffix => 'padding' + suffix)),
  margin: new Set<string>(KEY_SUFFIXES.map(suffix => 'margin' + suffix)),
};

/**
 * Flattens a style and rewrites its padding (or margin) to the keys the native
 * side reads: `Top`, `Bottom`, `Start`, `End`, `Left`, `Right` and
 * `Horizontal`, with the precedence React Native gives to the keys.
 */
export function resolveSpacingPerEdge(
  style: StyleProp<ViewStyle>,
  property: 'padding' | 'margin',
): ViewStyle {
  const source = (StyleSheet.flatten(style) ?? {}) as Record<string, unknown>;
  const value = (suffix: KeySuffix) => source[property + suffix] ?? undefined;

  const all = value('');
  const vertical = value('Block') ?? value('Vertical') ?? all;
  const horizontal = value('Inline') ?? value('Horizontal') ?? all;

  const result: Record<string, unknown> = {};
  for (const [key, keyValue] of Object.entries(source)) {
    if (!SPACING_KEYS[property].has(key)) {
      result[key] = keyValue;
    }
  }

  result[property + 'Top'] = value('Top') ?? value('BlockStart') ?? vertical;
  result[property + 'Bottom'] =
    value('Bottom') ?? value('BlockEnd') ?? vertical;
  result[property + 'Start'] = value('InlineStart') ?? value('Start');
  result[property + 'End'] = value('InlineEnd') ?? value('End');
  result[property + 'Left'] = value('Left');
  result[property + 'Right'] = value('Right');
  result[property + 'Horizontal'] = horizontal;

  return result as ViewStyle;
}
