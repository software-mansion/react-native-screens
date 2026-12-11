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
   * Whether changes of {@link TabsHostPropsBase.tabBarHidden | tabBarHidden}
   * are animated.
   *
   * @remarks
   * When `true`, the tab bar slides out below the bottom edge when hidden and
   * slides back in when shown. When `false`, the tab bar disappears and
   * reappears immediately.
   *
   * The tab bar is drawn over the content, so the slide doesn't change the
   * layout of the tab's content.
   *
   * @defaultValue `true`
   * @platform android
   */
  tabBarHiddenAnimationEnabled?: boolean | undefined;
}
