import type { SheetBackgroundEffect, SheetPreferredPlacement } from '../sheet';

/**
 * Material the system renders behind the page sheet's content.
 *
 * @remarks
 * Accepts any {@link SheetBackgroundEffect} value.
 */
export type PageSheetBackgroundEffect = SheetBackgroundEffect;

/**
 * Horizontal position of a page sheet that does not span the width of the
 * presenting view.
 *
 * @remarks
 * Accepts any {@link SheetPreferredPlacement} value.
 */
export type PageSheetPreferredPlacement = SheetPreferredPlacement;

/**
 * iOS-specific props for {@link PageSheet}.
 */
export interface PageSheetPropsIOS {
  /**
   * Determines whether the sheet stays attached to the bottom edge of the
   * screen in a compact-height environment, such as iPhone in landscape.
   *
   * @remarks
   * When `false`, the sheet fills the screen in a compact-height environment.
   * When `true`, it stays attached to the bottom edge and is as wide as the
   * safe area. It has no effect in a regular-height environment.
   *
   * @defaultValue `false`
   * @see {@link https://developer.apple.com/documentation/uikit/uisheetpresentationcontroller/prefersedgeattachedincompactheight | UISheetPresentationController.prefersEdgeAttachedInCompactHeight}
   * @platform ios
   */
  prefersEdgeAttachedInCompactHeight?: boolean | undefined;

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
  backgroundEffect?: PageSheetBackgroundEffect | undefined;

  /**
   * Horizontal position of the sheet when it does not span the width of the
   * presenting view.
   *
   * @remarks
   * It takes effect only while the sheet is narrower than the presenting
   * view, such as on iPad in landscape or on an unfolded iPhone Duo. It can be
   * changed while the sheet is presented.
   *
   * @defaultValue `'automatic'`
   * @see {@link https://developer.apple.com/documentation/uikit/uisheetpresentationcontroller/preferredplacement | UISheetPresentationController.preferredPlacement}
   * @platform ios >= 27
   */
  preferredPlacement?: PageSheetPreferredPlacement | undefined;
}
