import type { SheetBackgroundEffect } from '../sheet';

/**
 * Material the system renders behind the form sheet's content.
 *
 * @remarks
 * Accepts any {@link SheetBackgroundEffect} value.
 */
export type FormSheetBackgroundEffect = SheetBackgroundEffect;

/**
 * Preferred size of a form sheet, in density-independent pixels.
 */
export interface FormSheetPreferredContentSizeIOS {
  /**
   * Preferred width of the sheet.
   *
   * @platform ios
   */
  width: number;
  /**
   * Preferred height of the sheet.
   *
   * @platform ios
   */
  height: number;
}

/**
 * iOS-specific props for {@link FormSheet}.
 */
export interface FormSheetPropsIOS {
  /**
   * Preferred size of the sheet, in density-independent pixels.
   *
   * @remarks
   * On iPad, it sets the size of the centered panel the sheet presents as.
   * While the sheet is attached to the bottom edge (in compact width, or in
   * compact height with `prefersEdgeAttachedInCompactHeight`), its height
   * comes from `detents`, and its width follows this size only when
   * `widthFollowsPreferredContentSizeWhenEdgeAttached` is `true`. If not set,
   * the system's default size is used.
   *
   * @see {@link https://developer.apple.com/documentation/uikit/uiviewcontroller/preferredcontentsize | UIViewController.preferredContentSize}
   * @platform ios
   */
  preferredContentSize?: FormSheetPreferredContentSizeIOS | undefined;

  /**
   * Determines whether the width of the sheet follows the width of
   * `preferredContentSize` while the sheet is attached to the bottom edge.
   *
   * @remarks
   * When `false`, a sheet attached to the bottom edge is as wide as the safe
   * area. It has no effect without `preferredContentSize`.
   *
   * @defaultValue `false`
   * @see {@link https://developer.apple.com/documentation/uikit/uisheetpresentationcontroller/widthfollowspreferredcontentsizewhenedgeattached | UISheetPresentationController.widthFollowsPreferredContentSizeWhenEdgeAttached}
   * @platform ios
   */
  widthFollowsPreferredContentSizeWhenEdgeAttached?: boolean | undefined;

  /**
   * Material the system renders behind the sheet's content.
   *
   * @remarks
   * The material is drawn behind the native container, so an opaque
   * `nativeContainerStyle.backgroundColor` covers it.
   *
   * @defaultValue `'automatic'`
   * @see {@link https://developer.apple.com/documentation/uikit/uipresentationcontroller/backgroundeffect | UIPresentationController.backgroundEffect}
   * @platform ios >= 26.1
   */
  backgroundEffect?: FormSheetBackgroundEffect | undefined;
}
