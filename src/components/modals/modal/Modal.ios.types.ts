import type {
  SheetBackgroundEffectIOS,
  SheetPreferredPlacementIOS,
} from '../sheet';

/**
 * Material the system renders behind the modal's content.
 *
 * @remarks
 * Accepts any {@link SheetBackgroundEffectIOS} value.
 */
export type ModalBackgroundEffectIOS = SheetBackgroundEffectIOS;

/**
 * Horizontal position of a modal that does not span the width of the
 * presenting view.
 *
 * @remarks
 * Accepts any {@link SheetPreferredPlacementIOS} value.
 */
export type ModalPreferredPlacementIOS = SheetPreferredPlacementIOS;

/**
 * iOS-specific props for {@link Modal}.
 */
export interface ModalPropsIOS {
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
  backgroundEffect?: ModalBackgroundEffectIOS | undefined;

  /**
   * Horizontal position of the modal when it does not span the width of the
   * presenting view.
   *
   * @defaultValue `'automatic'`
   * @see {@link https://developer.apple.com/documentation/uikit/uisheetpresentationcontroller/preferredplacement | UISheetPresentationController.preferredPlacement}
   * @platform ios >= 27
   */
  preferredPlacement?: ModalPreferredPlacementIOS | undefined;

  /**
   * `id` of the {@link SheetSourceView} the modal anchors to.
   *
   * @remarks
   * Follows the style the modal resolves to: on iOS 18 and later it behaves
   * like `ios.sourceViewID` of {@link FormSheet}, earlier like that of
   * {@link PageSheet}, including the caution about changing it while the
   * modal dismisses.
   *
   * @defaultValue The modal uses the default placement.
   * @see {@link https://developer.apple.com/documentation/uikit/uisheetpresentationcontroller/sourceview | UISheetPresentationController.sourceView}
   * @platform ios
   */
  sourceViewID?: string | undefined;
}
