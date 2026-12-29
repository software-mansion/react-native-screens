/**
 * Animation a {@link FullScreenModalReplacingContent} opens and closes with.
 *
 * @remarks
 * The following values are supported:
 * - `'default'` — the UIKit default, `'coverVertical'`.
 * - `'none'` — the modal opens and closes without an animation.
 * - `'coverVertical'` — the content slides up from the bottom of the screen
 *   and slides back down on close.
 * - `'crossDissolve'` — the content cross-dissolves.
 * - `'flipHorizontal'` — the window flips horizontally to reveal the content.
 *
 * @see {@link https://developer.apple.com/documentation/uikit/uimodaltransitionstyle | UIModalTransitionStyle}
 */
export type FullScreenModalReplacingContentAnimationIOS =
  | 'default'
  | 'none'
  | 'coverVertical'
  | 'crossDissolve'
  | 'flipHorizontal';

/**
 * iOS-specific props for {@link FullScreenModalReplacingContent}.
 */
export interface FullScreenModalReplacingContentPropsIOS {
  /**
   * Animation the modal opens and closes with.
   *
   * @defaultValue `'default'`
   * @platform ios
   */
  animation?: FullScreenModalReplacingContentAnimationIOS | undefined;
}
