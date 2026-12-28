import type {
  SheetBackgroundEffectIOS,
  SheetPreferredPlacementIOS,
} from '../sheet';

/**
 * Material the system renders behind the page sheet's content.
 *
 * @remarks
 * Accepts any {@link SheetBackgroundEffectIOS} value.
 */
export type PageSheetBackgroundEffectIOS = SheetBackgroundEffectIOS;

/**
 * Horizontal position of a page sheet that does not span the width of the
 * presenting view.
 *
 * @remarks
 * Accepts any {@link SheetPreferredPlacementIOS} value.
 */
export type PageSheetPreferredPlacementIOS = SheetPreferredPlacementIOS;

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
  backgroundEffect?: PageSheetBackgroundEffectIOS | undefined;

  /**
   * Horizontal position of the sheet when it does not span the width of the
   * presenting view.
   *
   * @remarks
   * It takes effect only while the sheet is narrower than the presenting
   * view.
   *
   * @defaultValue `'automatic'`
   * @see {@link https://developer.apple.com/documentation/uikit/uisheetpresentationcontroller/preferredplacement | UISheetPresentationController.preferredPlacement}
   * @platform ios >= 27
   */
  preferredPlacement?: PageSheetPreferredPlacementIOS | undefined;

  /**
   * `id` of the {@link SheetSourceView} the sheet anchors to.
   *
   * @remarks
   * The sheet moves towards the source view, as far as the screen edges allow.
   * On iPad a page sheet is almost as tall as the screen, so it moves only
   * horizontally. While the sheet spans the width of the screen, as on iPhone,
   * it has no effect. Otherwise it behaves like `ios.sourceViewID` of
   * {@link FormSheet}, including the caution about changing it while the sheet
   * dismisses.
   *
   * @defaultValue The sheet uses the default placement.
   * @see {@link https://developer.apple.com/documentation/uikit/uisheetpresentationcontroller/sourceview | UISheetPresentationController.sourceView}
   * @platform ios
   */
  sourceViewID?: string | undefined;
}
