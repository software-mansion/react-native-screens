/**
 * Android-specific props for {@link Tabs.Host}.
 */
export interface TabsHostPropsAndroid {
  /**
   * Determines whether `BottomNavigationView` applies the inset for IME (i.e.
   * keyboard).
   *
   * @remarks
   * This prop should be used with `android:windowSoftInputMode="adjustResize"`.
   *
   * Changing this prop while the keyboard is open will not take effect
   * immediately. The new value will be applied the next time the keyboard is
   * opened.
   *
   * @defaultValue `false`
   * @platform android >= 30
   */
  tabBarRespectsIMEInsets?: boolean | undefined;
  /**
   * Determines whether the tab bar moves out of the screen when the content
   * scrolls down and comes back when the content scrolls up.
   *
   * @remarks
   * The tab bar follows nested scrolling, so a `ScrollView` in a tab needs
   * `nestedScrollEnabled`.
   *
   * While the tab bar moves, the bottom inset that the tabs provide is the
   * height of its visible part.
   *
   * @defaultValue `false`
   * @platform android
   */
  tabBarHideOnScroll?: boolean | undefined;
}
