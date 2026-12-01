import {
  I18nManager,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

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

// In RTL React Native moves `left` / `right` of a style to `start` / `end`
// before layout, unless the app turned that off.
function isLeftRightSwapped(): boolean {
  return I18nManager.isRTL && I18nManager.doLeftAndRightSwapInRTL;
}

/**
 * Flattens a style and rewrites its padding (or margin) to the keys the native
 * side reads: `Top`, `Bottom`, `Start`, `End`, `Left` and `Right`, with the
 * precedence React Native gives to the keys.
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
  const start = value('InlineStart') ?? value('Start');
  const end = value('InlineEnd') ?? value('End');
  const left = value('Left');
  const right = value('Right');

  const result: Record<string, unknown> = {};
  for (const [key, keyValue] of Object.entries(source)) {
    if (!SPACING_KEYS[property].has(key)) {
      result[key] = keyValue;
    }
  }

  result[property + 'Top'] = value('Top') ?? value('BlockStart') ?? vertical;
  result[property + 'Bottom'] =
    value('Bottom') ?? value('BlockEnd') ?? vertical;

  if (isLeftRightSwapped()) {
    result[property + 'Start'] = left ?? start ?? horizontal;
    result[property + 'End'] = right ?? end ?? horizontal;
  } else {
    result[property + 'Start'] = start;
    result[property + 'End'] = end;
    result[property + 'Left'] = left ?? horizontal;
    result[property + 'Right'] = right ?? horizontal;
  }

  return result as ViewStyle;
}
