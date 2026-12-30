/**
 * iOS-specific props for {@link Stack.Screen}.
 */
export interface StackScreenPropsIOS {
  /**
   * Specifies if `contentInsetAdjustmentBehavior` of first ScrollView in first
   * descendant chain from the screen should be overridden back from `'never'`
   * to `'automatic'`.
   *
   * @remarks
   * By default, `react-native`'s ScrollView has
   * `contentInsetAdjustmentBehavior` set to `'never'` instead of UIKit-default
   * (which is `'automatic'`). This prevents ScrollViews from respecting
   * navigation bar insets. When this prop is set to `true`, `'automatic'`
   * behavior is reverted.
   *
   * @defaultValue `true`
   * @platform ios
   */
  overrideScrollViewContentInsetAdjustmentBehavior?: boolean | undefined;
}
