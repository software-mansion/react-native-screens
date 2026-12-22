import React from 'react';
import ScrollViewMarkerNativeComponent from '../../fabric/ScrollViewMarkerNativeComponent';
import type { ScrollViewMarkerScrollEdgeEffectIOS } from './ScrollViewMarker.ios.types';
import type { ScrollViewMarkerProps } from './ScrollViewMarker.types';

/**
 * Marks the scroll view it wraps as the content scroll view of the nearest
 * native screen.
 *
 * @warning
 * When the marker does not find a scroll view among its children, the app
 * crashes on Android, and an assertion fails in debug builds on iOS.
 *
 * @platform android, ios
 */
export function ScrollViewMarker(props: ScrollViewMarkerProps) {
  const { ios, ...baseProps } = props;
  const scrollEdgeEffects = ios?.scrollEdgeEffects;

  return (
    <ScrollViewMarkerNativeComponent
      leftScrollEdgeEffect={mapScrollEdgeEffectToNative(
        scrollEdgeEffects?.left,
      )}
      topScrollEdgeEffect={mapScrollEdgeEffectToNative(scrollEdgeEffects?.top)}
      rightScrollEdgeEffect={mapScrollEdgeEffectToNative(
        scrollEdgeEffects?.right,
      )}
      bottomScrollEdgeEffect={mapScrollEdgeEffectToNative(
        scrollEdgeEffects?.bottom,
      )}
      {...baseProps}
    />
  );
}

function mapScrollEdgeEffectToNative(
  effect: ScrollViewMarkerScrollEdgeEffectIOS | undefined,
) {
  return effect === 'none' ? 'hidden' : effect;
}
