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
   * a marker it is the content scroll view of a container nested in the
   * screen, or else the first scroll view on the path of first descendants of
   * the screen. Only a vertical `ScrollView` gets the insets, and only those
   * that overlap it: a scroll view that starts below the header gets no top
   * inset.
   *
   * @defaultValue `true`
   * @platform android
   */
  automaticallyAdjustsContentScrollViewInsets?: boolean | undefined;
}
