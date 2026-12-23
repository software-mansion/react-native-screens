/**
 * Animation a {@link FullScreenModalOverContent} opens and closes with.
 *
 * @remarks
 * The following values are supported:
 * - `'default'` — the UIKit default, `'coverVertical'`.
 * - `'none'` — the modal opens and closes without an animation.
 * - `'coverVertical'` — the content slides up from the bottom of the screen
 *   and slides back down on close.
 * - `'crossDissolve'` — the content cross-dissolves.
 *
 * @see {@link https://developer.apple.com/documentation/uikit/uimodaltransitionstyle | UIModalTransitionStyle}
 */
export type FullScreenModalOverContentAnimationIOS =
  | 'default'
  | 'none'
  | 'coverVertical'
  | 'crossDissolve';

/**
 * iOS-specific props for {@link FullScreenModalOverContent}.
 */
export interface FullScreenModalOverContentPropsIOS {
  /**
   * Animation the modal opens and closes with.
   *
   * @defaultValue `'default'`
   * @platform ios
   */
  animation?: FullScreenModalOverContentAnimationIOS | undefined;
}
