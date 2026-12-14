import type { SheetBackgroundEffect, SheetPreferredPlacement } from '../sheet';

/**
 * Material the system renders behind the form sheet's content.
 *
 * @remarks
 * Accepts any {@link SheetBackgroundEffect} value.
 */
export type FormSheetBackgroundEffect = SheetBackgroundEffect;

/**
 * Horizontal position of a form sheet that does not span the width of the
 * presenting view.
 *
 * @remarks
 * Accepts any {@link SheetPreferredPlacement} value.
 */
export type FormSheetPreferredPlacement = SheetPreferredPlacement;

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
   * Determines whether the sheet stays attached to the bottom edge of the
   * screen in a compact-height environment, such as iPhone in landscape.
   *
   * @remarks
   * When `false`, the sheet fills the screen in a compact-height environment.
   * When `true`, it stays attached to the bottom edge and is as wide as the
   * safe area, unless `widthFollowsPreferredContentSizeWhenEdgeAttached` is
   * set. It has no effect in a regular-height environment.
   *
   * @defaultValue `false`
   * @see {@link https://developer.apple.com/documentation/uikit/uisheetpresentationcontroller/prefersedgeattachedincompactheight | UISheetPresentationController.prefersEdgeAttachedInCompactHeight}
   * @platform ios
   */
  prefersEdgeAttachedInCompactHeight?: boolean | undefined;

  /**
   * Preferred size of the sheet, in density-independent pixels.
   *
   * @remarks
   * In a regular-width and regular-height environment, such as iPad in full
   * screen, it sets the size of the centered panel the sheet presents as. On
   * iOS 26 and later, the system may make the panel slightly taller than
   * requested. While the sheet is attached to the bottom edge, its height
   * comes from `detents`, and its width follows this size only in a
   * compact-height environment with `prefersEdgeAttachedInCompactHeight`,
   * when `widthFollowsPreferredContentSizeWhenEdgeAttached` is `true`.
   *
   * @defaultValue The system's default size is used.
   * @see {@link https://developer.apple.com/documentation/uikit/uiviewcontroller/preferredcontentsize | UIViewController.preferredContentSize}
   * @platform ios
   */
  preferredContentSize?: FormSheetPreferredContentSizeIOS | undefined;

  /**
   * Determines whether the width of the sheet follows the width of
   * `preferredContentSize` while the sheet is attached to the bottom edge in
   * a compact-height environment, such as iPhone in landscape.
   *
   * @remarks
   * It requires `prefersEdgeAttachedInCompactHeight`. In a compact-width and
   * regular-height environment, such as iPhone in portrait, it has no effect:
   * the sheet is as wide as the safe area. When `false`, a sheet attached to
   * the bottom edge is as wide as the safe area. When `true` without
   * `preferredContentSize`, the sheet takes the system's default form sheet
   * width, which can differ from its width when `false`.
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

  /**
   * Horizontal position of the sheet when it does not span the width of the
   * presenting view.
   *
   * @remarks
   * It takes effect only while the sheet is narrower than the presenting
   * view: on iPad, on an unfolded iPhone Duo, or on iPhone in a compact-height
   * environment when `prefersEdgeAttachedInCompactHeight` and
   * `widthFollowsPreferredContentSizeWhenEdgeAttached` are `true`. It can be
   * changed while the sheet is presented.
   *
   * @defaultValue `'automatic'`
   * @see {@link https://developer.apple.com/documentation/uikit/uisheetpresentationcontroller/preferredplacement | UISheetPresentationController.preferredPlacement}
   * @platform ios >= 27
   */
  preferredPlacement?: FormSheetPreferredPlacement | undefined;
}
