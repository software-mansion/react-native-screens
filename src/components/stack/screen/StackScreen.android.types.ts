/**
 * Android-specific props for {@link Stack.Screen}.
 */
export interface StackScreenPropsAndroid {
  /**
   * Whether the screen insets its content scroll view: the content starts
   * below the header and ends above the system navigation bar, and it scrolls
   * behind them.
   *
   * @remarks
   * The content scroll view is the scroll view in a `ScrollViewMarker`. Without
   * a marker it is the first scroll view on the path of first descendants of
   * the screen. A scroll view in a container nested in the screen gets its
   * insets from that container. Only a vertical `ScrollView` gets the insets,
   * and only those that overlap it: a scroll view that starts below the header
   * gets no top inset.
   *
   * The screen searches its descendants when it appears. Thus a scroll view
   * that is mounted later needs a `ScrollViewMarker` to get the insets.
   *
   * The screen moves the content of the scroll view with `translateY`. Thus a
   * `translateY` in its `contentContainerStyle` has no effect. Set it on a view
   * inside the content instead, or set this prop to `false`.
   *
   * When a view in the scroll view gets the focus, React Native scrolls to it
   * without these insets. Thus a focused `TextInput` can stop below the bottom
   * edge of the scroll view, lower by the top inset.
   *
   * @defaultValue `true`
   * @platform android
   */
  automaticallyAdjustsContentScrollViewInsets?: boolean | undefined;
}
