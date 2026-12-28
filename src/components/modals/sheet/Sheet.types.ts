import type { ColorValue, StyleProp, ViewProps, ViewStyle } from 'react-native';
import type {
  BlurEffectStyleIOS,
  EmptyEventPayload,
  NativeEventHandler,
} from '../../shared/types';

/**
 * Payload of the `onDetentChange` event.
 */
export interface SheetDetentChangeEvent {
  /**
   * Zero-based index of the detent the sheet settled at, in `detents`.
   *
   * @platform android, ios
   */
  index: number;
}

/**
 * Resting positions of a sheet.
 *
 * @remarks
 * The following values are supported:
 * - an array of fractions of the sheet's maximum height, each between `0.0`
 *   and `1.0`, in strictly ascending order — the sheet rests at each of them.
 * - `'fitToContents'` — a single detent with the height of the sheet's
 *   content.
 */
export type SheetDetents = number[] | 'fitToContents';

/**
 * Corner radius of a sheet.
 *
 * @remarks
 * The following values are supported:
 * - a number — the radius in density-independent pixels.
 * - `'default'` — the system's default corner radius.
 */
export type SheetPreferredCornerRadius = number | 'default';

/**
 * Largest detent of a sheet at which the content underneath is not dimmed.
 *
 * @remarks
 * The following values are supported:
 * - a number — zero-based index of a detent in `detents`; the content
 *   underneath is dimmed only at the detents above it.
 * - `'none'` — the content underneath is dimmed at every detent.
 * - `'last'` — the content underneath is never dimmed.
 */
export type SheetLargestUndimmedDetentIndex = number | 'none' | 'last';

/**
 * Detent a sheet opens at.
 *
 * @remarks
 * The following values are supported:
 * - a number — zero-based index of a detent in `detents`.
 * - `'last'` — the last, largest detent.
 */
export type SheetDefaultDetentIndex = number | 'last';

/**
 * Blur style of a {@link SheetBackgroundEffectBlurIOS}.
 *
 * @remarks
 * Accepts any {@link BlurEffectStyleIOS} value.
 *
 * @see {@link https://developer.apple.com/documentation/uikit/uiblureffect/style | UIBlurEffect.Style}
 */
export type SheetBackgroundEffectBlurStyleIOS = BlurEffectStyleIOS;

/**
 * Flat fill rendered behind the sheet's content.
 */
export interface SheetBackgroundEffectColorIOS {
  /**
   * Discriminator of the effect.
   *
   * @platform ios >= 26.1
   */
  type: 'color';
  /**
   * Color of the fill.
   *
   * @platform ios >= 26.1
   */
  color: ColorValue;
}

/**
 * Blur material rendered behind the sheet's content.
 */
export interface SheetBackgroundEffectBlurIOS {
  /**
   * Discriminator of the effect.
   *
   * @platform ios >= 26.1
   */
  type: 'blur';
  /**
   * Blur style of the material.
   *
   * @platform ios >= 26.1
   */
  style: SheetBackgroundEffectBlurStyleIOS;
}

/**
 * Material the system renders behind the sheet's content.
 *
 * @remarks
 * The following values are supported:
 * - `'automatic'` — the system's default material for sheets.
 * - `'none'` — no material at all; the sheet is transparent and only its
 *   content is drawn.
 * - {@link SheetBackgroundEffectColorIOS} — a flat fill of the given color.
 * - {@link SheetBackgroundEffectBlurIOS} — a blur of the given style.
 */
export type SheetBackgroundEffectIOS =
  | 'automatic'
  | 'none'
  | SheetBackgroundEffectColorIOS
  | SheetBackgroundEffectBlurIOS;

/**
 * Horizontal position of a sheet that does not span the width of the
 * presenting view.
 *
 * @remarks
 * The following values are supported:
 * - `'automatic'` — the system decides where the sheet sits.
 * - `'leading'` — the sheet sits at the leading edge of the presenting view.
 * - `'center'` — the sheet is centered in the presenting view.
 * - `'trailing'` — the sheet sits at the trailing edge of the presenting
 *   view.
 *
 * @see {@link https://developer.apple.com/documentation/uikit/uisheetpresentationcontroller/placement | UISheetPresentationController.Placement}
 */
export type SheetPreferredPlacementIOS =
  | 'automatic'
  | 'leading'
  | 'center'
  | 'trailing';

/**
 * Style of the native container hosting a sheet's content.
 */
export type SheetNativeContainerStyleProps = {
  /**
   * Specifies the background color of the native container hosting the sheet
   * content.
   *
   * @platform android, ios, tvos >= 26
   */
  backgroundColor?: ViewStyle['backgroundColor'] | undefined;
};

// iOS-specific props of `SheetBase`. Internal, like `SheetProps`.
export interface SheetPropsIOS {
  prefersEdgeAttachedInCompactHeight?: boolean | undefined;
  backgroundEffect?: SheetBackgroundEffectIOS | undefined;
  preferredContentSize?: { width: number; height: number } | undefined;
  widthFollowsPreferredContentSizeWhenEdgeAttached?: boolean | undefined;
  preferredPlacement?: SheetPreferredPlacementIOS | undefined;
  sourceViewID?: string | undefined;
}

// Props of `SheetBase`. Internal: each sheet component declares and documents
// its own props, sharing the compound types above.
export interface SheetProps {
  children?: ViewProps['children'] | undefined;
  isOpen: boolean;
  detents?: SheetDetents | undefined;
  prefersGrabberVisible?: boolean | undefined;
  preferredCornerRadius?: SheetPreferredCornerRadius | undefined;
  largestUndimmedDetentIndex?: SheetLargestUndimmedDetentIndex | undefined;
  defaultDetentIndex?: SheetDefaultDetentIndex | undefined;
  prefersScrollingExpandsWhenScrolledToEdge?: boolean | undefined;
  preventsNativeDismiss?: boolean | undefined;
  nativeContainerStyle?: StyleProp<SheetNativeContainerStyleProps> | undefined;
  ios?: SheetPropsIOS | undefined;

  // Events
  onWillAppear?: NativeEventHandler<EmptyEventPayload> | undefined;
  onDidAppear?: NativeEventHandler<EmptyEventPayload> | undefined;
  onWillDisappear?: NativeEventHandler<EmptyEventPayload> | undefined;
  onDidDisappear?: NativeEventHandler<EmptyEventPayload> | undefined;
  onDismiss?: NativeEventHandler<EmptyEventPayload> | undefined;
  onNativeDismiss?: NativeEventHandler<EmptyEventPayload> | undefined;
  onDetentChange?: NativeEventHandler<SheetDetentChangeEvent> | undefined;
  onNativeDismissPrevented?: NativeEventHandler<EmptyEventPayload> | undefined;
}
