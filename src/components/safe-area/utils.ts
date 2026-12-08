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

const PADDING_KEYS = new Set<string>(
  KEY_SUFFIXES.map(suffix => 'padding' + suffix),
);

/**
 * Flattens a style and rewrites its padding to the keys the native side reads:
 * `Top`, `Bottom`, `Start`, `End`, `Left`, `Right` and `Horizontal`, with the
 * precedence React Native gives to the keys.
 */
export function resolvePaddingPerEdge(style: StyleProp<ViewStyle>): ViewStyle {
  const source = (StyleSheet.flatten(style) ?? {}) as Record<string, unknown>;
  const value = (suffix: KeySuffix) => source['padding' + suffix] ?? undefined;

  const all = value('');
  const vertical = value('Block') ?? value('Vertical') ?? all;
  const horizontal = value('Inline') ?? value('Horizontal') ?? all;

  const result: Record<string, unknown> = {};
  for (const [key, keyValue] of Object.entries(source)) {
    if (!PADDING_KEYS.has(key)) {
      result[key] = keyValue;
    }
  }

  result.paddingTop = value('Top') ?? value('BlockStart') ?? vertical;
  result.paddingBottom = value('Bottom') ?? value('BlockEnd') ?? vertical;
  result.paddingStart = value('InlineStart') ?? value('Start');
  result.paddingEnd = value('InlineEnd') ?? value('End');
  result.paddingLeft = value('Left');
  result.paddingRight = value('Right');
  result.paddingHorizontal = horizontal;

  return result as ViewStyle;
}
