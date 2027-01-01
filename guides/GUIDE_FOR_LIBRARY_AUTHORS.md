# Guide for navigation library authors

If you are building a navigation library you may want to use react-native-screens to have control over which parts of the React component tree are attached to the native view hierarchy.
To do that react-native-screens provides you with two components documented below:

## `<ScreenContainer/>`

This component is a container for one or more `Screen` components.
It does not accept other component types as direct children.
The role of the container is to control which of its children's screens should be attached to the view hierarchy.
It does that by monitoring the `activityState` property of each of its children.
It is possible to have as many active children as you'd like but for the component to be the most efficient, we should keep the number of active screens to a minimum.
In the case of a stack navigator or tabs navigator, we only want to have one active screen (the topmost view on a stack or the selected tab).
While transitioning between views we may want to activate a second screen for the duration of the transition, and then go back to just one active screen.

## `<Screen/>`

This component is a container for views we want to display on a navigation screen.
It is designed to only be rendered as a direct child of `ScreenContainer` or `ScreenStack`.
In addition to plain React Native [View props](http://facebook.github.io/react-native/docs/view#props) this component only accepts a single additional property called `activityState`.
When `activityState` is set to `0`, the parent container will detach its views from the native view hierarchy. When `activityState` is set to `1`, the `Screen` will stay attached, but on iOS it will not respond to touches. We only want to set `activityState` to `1` for during the transition or e.g. for modal presentation, where the previous screen should be visible, but not interactive. When `activityState` is set to `2`, the views will be attached and will respond to touches as long as the parent container is attached too. When one of the `Screen` components get the `activityState` value set to `2`, we interpret it as the end of the transition.

### Example

```js
<ScreenContainer>
  <Screen>{tab1}</Screen>
  <Screen activityState={2}>{tab2}</Screen>
  <Screen>{tab3}</Screen>
</ScreenContainer>
```

When used in `<ScreenStack />` `activityState` can only be increased. The checks are added (in both native sides and JS part) to prevent situation when it's being removed, but still exists in in React Tree or if someones tries to preload already displayed screen.

## `<ScreenStack>`

Screen stack component expects one or more `ScreenStackItem` components as direct children and renders them in a platform-native stack container (for iOS it is `UINavigationController` and for Android inside `Fragment` container). For `ScreenStackItem` components placed as children of `ScreenStack` the `activityState` property is ignored and instead the screen that corresponds to the last child is rendered as active. All types of updates done to the list of children are acceptable when the top element is exchanged the container will use platform default (unless customized) animation to transition between screens.

## `<ScreenStackItem>`

The `ScreenStackItem` component is a convenience wrapper around `Screen` that's meant to be used as a direct child of `ScreenStack`. It takes care of setting the appropriate props necessary to work with `ScreenStack`, adds functionality such as displaying header in modals, as well as workarounds such as proper handling of `LogBox`. It is recommended to use `ScreenStackItem` instead of `Screen` when working with `ScreenStack`.

Below is the list of additional properties that can be used for `ScreenStackItem` component:

### `customAnimationOnSwipe` (iOS only)

Boolean indicating that swipe dismissal should trigger animation provided by `stackAnimation`. Defaults to `false`.

### `freezeOnBlur`

Whether inactive screens should be suspended from re-rendering.

Defaults to `false`. When `enableFreeze()` is run at the top of the application defaults to `true`.

### `fullScreenSwipeEnabled` (iOS only)

Boolean indicating whether the swipe gesture should work on whole screen. The behavior depends on iOS version.

For iOS prior to 26, swiping with this option results in the same transition animation as `simple_push` by default.
It can be changed to other custom animations with `customAnimationOnSwipe` prop, but default iOS swipe animation
is not achievable due to usage of custom recognizer.

For iOS 26 and up, native `interactiveContentPopGestureRecognizer` is used for all cases except for `customAnimationOnSwipe`,
however the prop still can be used to controls whether it should be enabled or not.

When not set, it defaults to `false` on iOS < 26 and `true` for iOS >= 26.

### `fullScreenSwipeShadowEnabled` (iOS only)

Boolean indicating whether the full screen dismiss gesture has shadow under view during transition. The gesture uses custom transition and thus
doesn't have a shadow by default. When enabled, a custom shadow view is added during the transition which tries to mimic the
default iOS shadow. Defaults to `true`.
IMPORTANT: Starting from iOS 26, full screen swipe is handled by native recognizer, and this prop is ignored. We still fallback
to the legacy implementation when handling custom animations, but we assume `true` for shadows.

### `gestureEnabled` (iOS only)

When set to `false` the back swipe gesture will be disabled. The default value is `true`.

#### `gestureResponseDistance` (iOS only)

Use it to restrict the distance from the edges of screen in which the gesture should be recognized. To be used alongside `fullScreenSwipeEnabled`. The responsive area is covered with 4 values: `start`, `end`, `top`, `bottom`. Example usage:
```tsx
gestureResponseDistance: {
  start: 200,
  end: 250,
  top: 100,
  bottom: 150,
}
```

### `hideKeyboardOnSwipe` (iOS only)

Whether the keyboard should hide when swiping to the previous screen. Defaults to `false`.

### `homeIndicatorHidden` (iOS only)

Whether the home indicator should be hidden on this screen. Defaults to `false`.

### `nativeBackButtonDismissalEnabled` (Android only)

Boolean indicating whether, when the Android default back button is clicked, the `pop` action should be performed on the native side or on the JS side to be able to prevent it.
Unfortunately the same behavior is not available on iOS since the behavior of native back button cannot be changed there.

Defaults to `false`.

### `scrollEdgeEffects` (>= iOS 26 only)

Configures the scroll edge effect for the _content ScrollView_ (the ScrollView that is present in first descendants chain of the Screen).
Depending on values set, it will blur the scrolling content below certain UI elements (e.g. header items, search bar) for the specified edge of the ScrollView.
When set in nested containers, i.e. Stack inside Tabs, or the other way around, the ScrollView will use only the innermost one's config.

Edge effects can be configured for each edge separately. The following values are currently supported:

- `automatic` - the automatic scroll edge effect style,
- `hard` - a scroll edge effect with a hard cutoff and dividing line,
- `soft` - a soft-edged scroll edge effect,
- `hidden` - no scroll edge effect.

Defaults to `automatic` for each edge.

**Note:** Using both `blurEffect` and `scrollEdgeEffects` (>= iOS 26) simultaneously may cause overlapping effects.

### `navigationBarColor` (Android only)

This prop has been **deprecated** due to [edge-to-edge enforcement starting from Android SDK 35](https://developer.android.com/about/versions/15/behavior-changes-15#ux). Setting it has no effect as native code related to this prop has been removed. Kept only for backward compatibility. Will be removed in next major release.

Sets the navigation bar color. Defaults to initial status bar color.

### `navigationBarHidden` (Android only)

Sets the visibility of the navigation bar. Defaults to `false`.

### `navigationBarTranslucent` (Android only)

This prop has been **deprecated** due to [edge-to-edge enforcement starting from Android SDK 35](https://developer.android.com/about/versions/15/behavior-changes-15#ux). Setting it has no effect as native code related to this prop has been removed. Kept only for backward compatibility. Will be removed in next major release.

Sets the translucency of the navigation bar. Defaults to `false`.

### `onAppear`

A callback that gets called when the current screen appears.

### `onDisappear`

A callback that gets called when the current screen disappears.

### `onDismissed`

A callback that gets called when the current screen is dismissed by hardware back (on Android) or dismiss gesture (swipe back or down). The callback takes no arguments.

### `onHeaderBackButtonClicked` (Android only)

A callback that gets called when the native header back button is clicked on Android and `enableNativeBackButtonDismissal` is set to `false`.

### `onNativeDismissCancelled` (iOS only)

An internal callback called when screen is dismissed by gesture or by native header back button and `preventNativeDismiss` is set to `true`.

### `onWillAppear`

A callback that gets called when the current screen will appear. This is called as soon as the transition begins.

### `onWillDisappear`

A callback that gets called when the current screen will disappear. This is called as soon as the transition begins.

### `preventNativeDismiss` (iOS only)

Boolean indicating whether to prevent current screen from being dismissed. Defaults to `false`.

### `popAnimation` (Android and iOS only)

Allows for the customization of the type of animation to use when the stack goes back to this screen because the screens above it were removed from JS. The screen stays mounted in both cases. Dismissals that start natively, such as the swipe gesture, and dismissals of modals always use the pop animation. So does going back to a `transparentModal` or a `formSheet`. A back action handled in JS counts as a removal from JS. The following values are currently supported:

- `push` – this screen comes in over the removed one with its own push animation
- `pop` – the removed screen performs its pop animation (default)

### `replaceAnimation`

Allows for the customization of the type of animation to use when this screen replaces another screen at the top of the stack. The following values are currently supported:

- `push` – performs push animation
- `pop` – performs pop animation (default)

### `screenOrientation`

Sets the current screen's available orientations and forces rotation if current orientation is not included. On iOS, if you have supported orientations set in `info.plist`, they will take precedence over this prop. Possible values:

- `default` - on iOS, it resolves to [UIInterfaceOrientationMaskAllButUpsideDown](https://developer.apple.com/documentation/uikit/uiinterfaceorientationmask/uiinterfaceorientationmaskallbutupsidedown?language=objc), with
exception for iPad devices, where it resolves to [UIInterfaceOrientationMaskAll](https://developer.apple.com/documentation/uikit/uiinterfaceorientationmask/all?language=objc). On Android, this lets the system decide the best orientation.
- `all`
- `portrait`
- `portrait_up`
- `portrait_down`
- `landscape`
- `landscape_left`
- `landscape_right`

Defaults to `default` on iOS.

> [!NOTE]
> iOS only: when `screenOrientation` is **not set at all** and the
> `featureFlags.experiment.iosOrientationInheritanceFixEnabled` flag is enabled
> (the default), a legacy (Stack v4) screen defers to its parent screen's
> orientation instead of forcing `UIInterfaceOrientationMaskAllButUpsideDown`,
> ultimately falling back to the orientations declared in `Info.plist`. Setting
> `screenOrientation` to `default` explicitly keeps the previous behavior. See
> [#4408](https://github.com/software-mansion/react-native-screens/pull/4408).

### `sheetAllowedDetents`

Describes heights where a sheet can rest.
Works only when `presentation` is set to `formSheet`.

Heights should be described as fraction (a number from `[0, 1]` interval) of screen height / maximum detent height.
There is also possibility to specify `fitToContents` literal, which intents to set the sheet height
to the height of its contents.

Please note that the array **must** be sorted in ascending order.

There are also legacy & **deprecated** options available:

- `medium` - corresponds to `[0.5]` detent value, around half of the screen height,
- `large` - corresponds to `[1.0]` detent value, maximum height,
- `all` - corresponds to `[0.5, 1.0]` value, the name is deceiving due to compatibility reasons.

Defaults to `[1.0]` literal.

### `sheetBackgroundEffect` (iOS only)

Material rendered by the system behind the sheet's content.
Works only when `stackPresentation` is set to `formSheet`.

- `automatic` - whatever the system uses for sheets on the current iOS version; on iOS 26 this is Liquid Glass,
  including its interactive highlight,
- `color` - a flat fill with the screen's `backgroundColor`, which makes the sheet look opaque.

Defaults to `automatic`. Has no effect on iOS versions below 26.1.

### `sheetExpandsWhenScrolledToEdge` (iOS only)

Whether the sheet should expand to larger detent when scrolling.
Works only when `stackPresentation` is set to `formSheet`.

Defaults to `true`.

### `sheetCornerRadius`

The corner radius that the sheet will try to render with.
Works only when `stackPresentation` is set to `formSheet`.

If set to non-negative value it will try to render sheet with provided radius, else it will apply system default.

Defaults to system default.

### `sheetGrabberVisible` (iOS only)

Boolean indicating whether the sheet shows a grabber at the top.
Works only when `stackPresentation` is set to `formSheet`.
Defaults to `false`.

### `sheetLargestUndimmedDetentIndex`

The largest sheet detent for which a view underneath won't be dimmed.
Works only when `stackPresentation` is set to `formSheet`.

This prop can be set to an number, which indicates index of detent in `sheetAllowedDetents` array for which
there won't be a dimming view beneath the sheet.

Additionaly there are following options available:

- `none` - there will be dimming view for all detents levels,
- `last` - there won't be a dimming view for any detent level.

There also legacy & **deprecated** prop values available: `medium`, `large` (don't confuse with `last`), `all`, which work in tandem with
corresponding legacy prop values for `sheetAllowedDetents` prop.

Defaults to `none`, indicating that the dimming view should be always present.

### `sheetShouldOverflowTopInset` (Android only)

Whether the sheet content should be rendered behind the Status Bar or display cutouts.

When set to `true`, the sheet will extend to the physical edges of the stack, allowing content to be visible behind the status bar or display cutouts. Detent ratios in sheetAllowedDetents will be measured relative to the full stack height.

When set to `false`, the sheet's layout will be constrained by the inset from the top and the detent ratios will then be measured relative to the adjusted height (excluding the top inset). This means that sheetAllowedDetents will result in different sheet heights depending on this prop.

Defaults to `false`.

### `sheetDefaultResizeAnimationEnabled` (Android only)

Whether the default native animation should be used when the sheet's with `fitToContents` content size changes.

When set to `true`, the sheet uses internal logic to synchronize size updates and translation animations during entry, exit, or content updates. This ensures a smooth transition for standard, static content mounting/unmounting.

When set to `false`, the internal animation and translation logic is ignored. This allows the sheet to adjust its size dynamically based on the current dimensions of the content provided by the developer, allowing implementing custom resizing animations.

Defaults to `true`.

### `stackAnimation`

Allows for the customization of how the given screen should appear/disappear when pushed or popped at the top of the stack. The following values are currently supported:

- `"default"` – uses a platform default animation
- `"fade"` – fades screen in or out
- `fade_from_bottom` – performs a fade from bottom animation
- `"flip"` – flips the screen, requires `stackPresentation: "modal"` (iOS only)
- `"simple_push"` – performs a default animation, but without native header transition (iOS only)
- `"slide_from_bottom"` - slide in the new screen from bottom to top
- `"slide_from_right"` - slide in the new screen from right to left (Android only, resolves to default transition on iOS)
- `"slide_from_left"` - slide in the new screen from left to right
- `"ios_from_right"` - iOS like slide in animation. pushes in the new screen from right to left (Android only, resolves to default transition on iOS)
- `"ios_from_left"` - iOS like slide in animation. pushes in the new screen from left to right (Android only, resolves to default transition on iOS)
- `"none"` – the screen appears/disappears without an animation

### `stackPresentation`

Defines how the method that should be used to present the given screen. It is a separate property from `stackAnimation` as the presentation mode can carry additional semantic. The allowed values are:

- `push` – the new screen will be pushed onto a stack which on iOS means that the default animation will be slide from the side, the animation on Android may vary depending on the OS version and theme.
- `modal` – Explained below.
- `transparentModal` – Explained below.
- `containedModal` – Explained below.
- `containedTransparentModal` – Explained below.
- `fullScreenModal` – Explained below.
- `formSheet` – Explained below.
- `pageSheet` - Explained below.

Using `containedModal` and `containedTransparentModal` with other types of modals in one native stack navigator is not recommended and can result in a freeze or a crash of the application.

For iOS:

- `modal` will use:
   *  on iOS 18 and later [`UIModalPresentationAutomatic`](https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/uimodalpresentationautomatic?language=objc). However, since the iOS 18 changed the default behaviour from `UIModalPresentationPageSheet` to `UIModalPresentationFormSheet` (it looks vastly different on regular size classes devices, e.g. iPad), for the sake of backward compatibility, we keep the default behaviour from before iOS 18. *This might change in future major release of `react-native-screens`.
   *  on iOS 13 and later [`UIModalPresentationAutomatic`](https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/uimodalpresentationautomatic?language=objc)
   * on iOS 12 and earlier will use [`UIModalPresentationFullScreen`](https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/uimodalpresentationfullscreen?language=objc).
- `fullScreenModal` will use [`UIModalPresentationFullScreen`](https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/uimodalpresentationfullscreen?language=objc)
- `formSheet` will use [`UIModalPresentationFormSheet`](https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/uimodalpresentationformsheet?language=objc)
- `pageSheet` will use [`UIModalPresentationPageSheet`](https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/pagesheet?language=objc)
- `transparentModal` will use [`UIModalPresentationOverFullScreen`](https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/uimodalpresentationoverfullscreen?language=objc)
- `containedModal` will use [`UIModalPresentationCurrentContext`](https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/uimodalpresentationcurrentcontext?language=objc)
- `containedTransparentModal` will use [`UIModalPresentationOverCurrentContext`](https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/uimodalpresentationovercurrentcontext?language=objc)

For Android:

`modal`, `containedModal`, `fullScreenModal`, `pageSheet` will use `Screen.StackPresentation.MODAL`.

`formSheet` will use `Screen.StackPresentation.FORM_SHEET`.

`transparentModal`, `containedTransparentModal` will use `Screen.StackPresentation.TRANSPARENT_MODAL`.

### `statusBarAnimation`

Sets the status bar animation (similar to the `StatusBar` component). Requires enabling (or deleting) `View controller-based status bar appearance` in your Info.plist file. Possible values: `fade`, `none`, `slide`. On Android, this prop considers the transition of changing status bar color (see <https://reactnative.dev/docs/statusbar#animated>). There will be no animation if `none` provided.

Defaults to `fade` on iOS and `none` on Android.

### `statusBarColor` (Android only)

This prop has been **deprecated** due to [edge-to-edge enforcement starting from Android SDK 35](https://developer.android.com/about/versions/15/behavior-changes-15#ux). Setting it has no effect as native code related to this prop has been removed. Kept only for backward compatibility. Will be removed in next major release.

Sets the status bar color (similar to the `StatusBar` component). Defaults to initial status bar color.

### `statusBarHidden`

When set to true, the status bar for this screen is hidden. Requires enabling (or deleting) `View controller-based status bar appearance` in your Info.plist file.

Defaults to `false`.

### `statusBarStyle`

Sets the status bar color (similar to the `StatusBar` component). Requires enabling (or deleting) `View controller-based status bar appearance` in your Info.plist file. On iOS, the possible values are: `auto` (based on [user interface style](https://developer.apple.com/documentation/uikit/uiuserinterfacestyle?language=objc)), `inverted` (colors opposite to `auto`), `light`, `dark`. On Android, the status bar will be dark if set to `dark` and `light` otherwise.

Defaults to `auto`.

### `statusBarTranslucent` (Android only)

This prop has been **deprecated** due to [edge-to-edge enforcement starting from Android SDK 35](https://developer.android.com/about/versions/15/behavior-changes-15#ux). Setting it has no effect as native code related to this prop has been removed. Kept only for backward compatibility. Will be removed in next major release.

Sets the translucency of the status bar (similar to the `StatusBar` component). Defaults to `false`.

### `swipeDirection` (iOS only)

Sets the direction in which you should swipe to dismiss the screen. The following values are supported:

- `vertical` – dismiss screen vertically
- `horizontal` – dismiss screen horizontally (default)

When using `vertical` option, options `fullScreenSwipeEnabled: true`, `customAnimationOnSwipe: true` and `stackAnimation: 'slide_from_bottom'` are set by default.

### `transitionDuration` (iOS only)

Changes the duration (in milliseconds) of `slide_from_bottom`, `fade_from_bottom`, `fade` and `simple_push` transitions on iOS. Defaults to `500`.
For screens with `default` and `flip` transitions, and, as of now, for screens with `presentation` set to `modal`, `formSheet`, `pageSheet` (regardless of transition), the duration isn't customizable.

### `useTransitionProgress`

Hook providing context value of transition progress of the current screen to be used with `react-native` `Animated`. It consists of 2 values:

- `progress` - `Animated.Value` between `0.0` and `1.0` with the progress of the current transition.
- `closing` - `Animated.Value` of `1` or `0` indicating if the current screen is being navigated into or from.
- `goingForward` - `Animated.Value` of `1` or `0` indicating if the current transition is pushing or removing screens.

```jsx
import { Animated } from 'react-native';
import { useTransitionProgress } from 'react-native-screens';

function Home() {
  const { progress } = useTransitionProgress();

  const opacity = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1.0, 0.0, 1.0],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      style={{ opacity, height: 50, width: '100%', backgroundColor: 'green' }}
    />
  );
}
```

### `useReanimatedTransitionProgress`

A callback called every frame during the transition of screens to be used with `react-native-reanimated` version `2.x`. It consists of 2 shared values:

- `progress` - between `0.0` and `1.0` with the progress of the current transition.
- `closing` - `1` or `0` indicating if the current screen is being navigated into or from.
- `goingForward` - `1` or `0` indicating if the current transition is pushing or removing screens.

In order to use it, you need to have `react-native-reanimated` version `2.x` installed in your project and wrap your code with `ReanimatedScreenProvider`, like this:

```jsx
import { ReanimatedScreenProvider } from 'react-native-screens/reanimated';

export default function App() {
  return (
    <ReanimatedScreenProvider>
      <YourApp />
    </ReanimatedScreenProvider>
  );
}
```

Then you can use `useReanimatedTransitionProgress` to get the shared values:

```jsx
import { useReanimatedTransitionProgress } from 'react-native-screens/reanimated';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';

function Home() {
  const reaProgress = useReanimatedTransitionProgress();
  const sv = useDerivedValue(
    () =>
      (reaProgress.progress.value < 0.5
        ? reaProgress.progress.value * 50
        : (1 - reaProgress.progress.value) * 50) + 50,
  );
  const reaStyle = useAnimatedStyle(() => {
    return {
      width: sv.value,
      height: sv.value,
      backgroundColor: 'blue',
    };
  });

  return <Animated.View style={reaStyle} />;
}
```

### `unstable_sheetFooter` (Android only)

Footer component that can be used alongside form sheet stack presentation style.

This option is provided, because due to implementation details it might be problematic
to implement such layout with JS-only code.

Please note that this prop is marked as unstable and might be subject of breaking changes,
even removal.

Currently supported on Android only.

### `contentStyle`

Style object that will be applied to the view that wraps the content of the screen.

### `headerConfig`

The `headerConfig` prop is an alternative to `ScreenStackHeaderConfig` component. It is recommended to use `headerConfig` prop instead of `ScreenStackHeaderConfig` so that `ScreenStackItem` can configure the screen appropriately.

It takes an object that can contain the props accepted by `ScreenStackHeaderConfig` component:

```jsx
<ScreenStack>
  <ScreenStackItem
    headerConfig={{
      title: 'First screen',
      headerLargeTitle: true,
      children: <>
        <ScreenStackHeaderRightView>
          <Button title="Save" />
        </ScreenStackHeaderRightView>,
      </>,
    }}>
    {/* content of the first screen */}
  </ScreenStackItem>
  <ScreenStackItem
    headerConfig={{
      title: 'Second screen',
    }}>
    {/* content of the second screen */}
  </ScreenStackItem>
</ScreenStackIte>
```

## `<ScreenStackHeaderConfig>`

The config component is expected to be rendered as a direct child of `<Screen>`. It provides an ability to configure native navigation header that gets rendered as a part of the native screen stack. The component acts as a "virtual" element that is not directly rendered under `Screen`. You can use its properties to customize platform native header for the parent screen and also render react-native components that you'd like to be displayed inside the header (e.g. in the title are or on the side).

Along with this component's properties that can be used to customize header behavior, one can also use one of the below component containers to render custom react-native content in different areas of the native header:

#### `ScreenStackHeaderCenterView`
The children will render in the center of the native navigation bar.

#### `ScreenStackHeaderRightView` / `ScreenStackHeaderLeftView`
The children will render on the right-hand or left-hand side of the navigation bar (or on the opposite side in case LTR locales are set on the user's device). Supports these properties:

- `hidesSharedBackground?: boolean` - Hide shared background (iOS 26+). Read more: https://developer.apple.com/documentation/uikit/uibarbuttonitem/hidessharedbackground
- `axisBehavior?: 'automatic' | 'horizontalOnly' | 'verticalPreferred'` - Controls whether the item can move into the vertical bar on iPhone Duo (iOS 27.1+). With the default `automatic`, an item with a custom view stays in the horizontal bar. Read more: https://developer.apple.com/documentation/uikit/uibarbuttonitem/axisbehavior-swift.property

#### `ScreenStackHeaderSearchBarView`

Used for rendering `<SearchBar>` component. It will appear in the bottom of the native navigation bar on iOS and as search icon on Android.

To render a search bar use `ScreenStackHeaderSearchBarView` with `<SearchBar>` component provided as a child. `<SearchBar>` component that comes from react-native-screens supports various properties:

- `autoCapitalize` - Controls whether the text is automatically auto-capitalized as it is entered by the user. Can be one of these: `systemDefault`, `none`, `words`, `sentences`, `characters`. Defaults to `systemDefault` which is the same as `sentences` on iOS and `none` on Android.
- `autoFocus` - If `true` automatically focuses search bar when screen is appearing. (Android only)
- `barTintColor` - The search field background color. By default bar tint color is translucent.
- `tintColor` - The color for the cursor caret and cancel button text. (iOS only)
- `cancelButtonText` - The text to be used instead of default `Cancel` button text. Has no effect starting from iOS 26. **Deprecated**. (iOS only)
- `disableBackButtonOverride` - Default behavior is to prevent screen from going back when search bar is open (`disableBackButtonOverride: false`). If you don't want this to happen set `disableBackButtonOverride` to `true`. (Android only)
- `hideNavigationBar` - Boolean indicating whether to hide the navigation bar during searching. Defaults to native behavior. (iOS only)
- `hideWhenScrolling` - Boolean indicating whether to hide the search bar when scrolling. Defaults to `true`. (iOS only)
- `inputType` - Specifies type of input and keyboard for search bar. Can be one of `'text'`, `'phone'`, `'number'`, `'email'`. Defaults to `'text'`. (Android only)
- `obscureBackground` - Boolean indicating whether to obscure the underlying content with semi-transparent overlay. Defaults to native behavior. (iOS only)
- `onBlur` - A callback that gets called when search bar has lost focus.
- `onChangeText` - A callback that gets called when the text changes. It receives the current text value of the search bar.
- `onCancelButtonPress` - A callback that gets called when the cancel button is pressed.
- `onClose` - A callback that gets called when search bar is closing. (Android only)
- `onFocus` - A callback that gets called when search bar has received focus.
- `onOpen` - A callback that gets called when search bar is expanding. (Android only)
- `onSearchButtonPress` - A callback that gets called when the search button is pressed. It receives the current text value of the search bar.
- `placeholder` - Text displayed when search field is empty. Defaults to an empty string.
- `placement` - Placement of the search bar in the navigation bar. (iOS only)
- `allowToolbarIntegration` - Indicates whether the system can place the search bar among other toolbar items on iPhone. (iOS only)
- `textColor` - The search field text color.
- `hintTextColor` - The search hint text color. (Android only)
- `headerIconColor` - The search and close icon color shown in the header. (Android only)
- `shouldShowHintSearchIcon` - Show the search hint icon when search bar is focused. (Android only)
- `ref` - A React ref to imperatively modify search bar.

Allowed imperative actions on search bar are:

- `focus` - Function to focus on search bar.
- `blur` - Function to remove focus from search bar.
- `clearText` - Function to clear text in search bar.
- `setText` - Function to set search bar's text to given value.
- `cancelSearch` - Function to cancel search in search bar.
- `toggleCancelButton` - Function toggle cancel button display near search bar. (iOS only)

Below is a list of properties that can be set with `ScreenStackHeaderConfig` component:

### `backButtonInCustomView`

Whether to show the back button with a custom left side of the header.

### `backgroundColor`

Controls the color of the navigation header.

### `backTitle` (iOS only)

Allows for controlling the string to be rendered next to back button. By default iOS uses the title of the previous screen.

### `backTitleFontFamily` (iOS only)

Allows for customizing font family to be used for back button title on iOS.

### `backTitleFontSize` (iOS only)

Allows for customizing font size to be used for back button title on iOS.

### `backTitleLetterSpacing` (iOS only)

Customize letter spacing in points for the back button title. Maps to the attributed-string kern (`NSKernAttributeName`). Negative and fractional values are supported. The value is added to the spacing after each character, on top of the font's own kerning; `0` turns the font's kerning off. When omitted, the default spacing is used.

### `backTitleVisible` (iOS only)

Whether the back button title should be visible. Defaults to `true`.

When set to `false` it works as a "kill switch": it enforces `backButtonDisplayMode=minimal` and ignores `backButtonDisplayMode`, `backTitleFontSize`, `backTitleFontFamily`, `backTitleLetterSpacing`, `disableBackButtonMenu`, and `backTitle` works only for back button menu.

### `blurEffect` (iOS only)

Blur effect to be applied to the header. Works with `backgroundColor`'s alpha < 1.

**Note:** Using both `blurEffect` and `scrollEdgeEffects` (>= iOS 26) simultaneously may cause overlapping effects.

### `children`

Pass `ScreenStackHeaderBackButtonImage`, `ScreenStackHeaderRightView`, `ScreenStackHeaderLeftView`, `ScreenStackHeaderCenterView`, `ScreenStackHeaderSearchBarView`.

### `direction`

Controls whether the stack should be in `rtl` or `ltr` form.

### `disableBackButtonMenu` (iOS only)

Boolean indicating whether to show the menu on longPress of iOS >= 14 back button.

### `backButtonDisplayMode` (iOS only)

Enum value indicating display mode of back button. It is used only when none of: `backTitleFontFamily`, `backTitleFontSize`, `disableBackButtonMenu` and `backTitleVisible=false` is set. The `backTitleVisible` forces `backButtonDisplayMode: minimal` and omits other values. Read more [#2800](https://github.com/software-mansion/react-native-screens/pull/2800). The other props, under the hood, customize `backButtonItem` which overrides `backButtonDisplayMode`. Read more [#2123](https://github.com/software-mansion/react-native-screens/pull/2123).

Possible options:

- `default` – show given back button previous controller title, system generic or just icon based on available space
- `generic` – show given system generic or just icon based on available space
- `minimal` – show just an icon

### `headerLeftBarButtonItems` / `headerRightBarButtonsItems` (iOS only)

An array of objects describing native bar button items to display on the left or right side of the header. Each item can be:

- A button with a title, icon, and action
- A menu with multiple actions
- A spacing item to adjust layout

#### The button and menu items support:

`type: 'button' | 'menu'` — Type of the item.

`title: string` — Title of the button.

`titleStyle?: { fontFamily?: string; fontSize?: number; fontWeight?: string; color?: ColorValue; letterSpacing?: number; }` — Style for the button title. `letterSpacing` is in points and maps to the attributed-string kern; `0` turns the font's kerning off.

`icon?: PlatformIconIOS` — Icon for the item.

`variant?: 'plain' | 'done' | 'prominent'` — The variant of the item. 'Prominent' only available for iOS 26+. Read more: https://developer.apple.com/documentation/uikit/uibarbuttonitem/style-swift.property

`tintColor?: ColorValue` — Tint color for the button. Will pick the tint color of the header if not set. Read more: https://developer.apple.com/documentation/uikit/uibarbuttonitem/tintcolor

`disabled?: boolean` — Whether the item is disabled.

`width?: number` — Width of the item (iOS 18-). Read more: https://developer.apple.com/documentation/uikit/uibarbuttonitem/width

`hidesSharedBackground?: boolean` — Hide shared background (iOS 26+). Read more: https://developer.apple.com/documentation/uikit/uibarbuttonitem/hidessharedbackground

`sharesBackground?: boolean` — Share background with other items (iOS 26+). Read more: https://developer.apple.com/documentation/uikit/uibarbuttonitem/sharesbackground

`identifier?: string` — Identifier for matching items across transitions (iOS 26+). Read more: https://developer.apple.com/documentation/uikit/uibarbuttonitem/identifier

`badge: { value: string; color?: ColorValue; backgroundColor?: ColorValue; style?: { fontFamily?: string; fontSize?: number; fontWeight?: string; }; }` - Badge configuration for the button (iOS 26+). Read more: https://developer.apple.com/documentation/uikit/uibarbuttonitembadge

#### The button with an action also supports:

`selected?: boolean` — Whether the button is selected. Read more: https://developer.apple.com/documentation/uikit/uibarbuttonitem/isselected

#### The button with a menu also support:

```
menu?: {
  type: 'menu';
  label?: string;
  changesSelectionAsPrimaryAction?: boolean // Whether selection changes as a primary action (iOS 15+). Read more: https://developer.apple.com/documentation/uikit/uibarbuttonitem/changesselectionasprimaryaction
  items: Array<
    | {
      label?: string;
      type: 'action';
      icon?: PlatformIconIOSSfSymbol;
      state?: 'on' | 'off' | 'mixed'; // State of the menu item. Read more: https://developer.apple.com/documentation/uikit/uimenuelement/state
      disabled?: boolean; // Attribute indicating disabled style. Read more: https://developer.apple.com/documentation/uikit/uimenuelement/attributes/disabled
      destructive?: boolean; // Attribute indicating destructive style. Read more: https://developer.apple.com/documentation/uikit/uimenuelement/attributes/destructive
      hidden?: boolean; // Attribute indicating hidden style. Read more: https://developer.apple.com/documentation/uikit/uimenuelement/attributes/hidden
      keepsMenuPresented?: boolean; // Attribute indicating that the menu remains presented after firing the element’s action instead of dismissing. Read more: https://developer.apple.com/documentation/uikit/uimenuelement/attributes/keepsmenupresented
      discoverabilityTitle?: string; // Discoverability title of the menu item. Read more: https://developer.apple.com/documentation/uikit/uiaction/discoverabilitytitle
    }
    | {
      label?: string;
      type: 'submenu';
      subtitle?: string; // Subtitle of the submenu, displayed below its label - https://developer.apple.com/documentation/uikit/uimenuelement/subtitle?language=objc
      icon?: PlatformIconIOSSfSymbol;
      displayInline?: boolean; // Whether to display submenu inline - https://developer.apple.com/documentation/uikit/uimenu/options-swift.struct/displayinline
      destructive?: boolean; // Attribute indicating destructive style. Read more: https://developer.apple.com/documentation/uikit/uimenu/options-swift.struct/destructive
      singleSelection?: boolean; // Whether submenu allows single selection - https://developer.apple.com/documentation/uikit/uimenu/options-swift.struct/singleselection
      displayAsPalette?: boolean; // Whether to display submenu as palette - https://developer.apple.com/documentation/uikit/uimenu/options-swift.struct/displayaspalette
      items: menu['items']; // References itself so you can create inifinte deep menus. So either actions or more submenus
    }
  >
}
```


#### The spacing item supports:

`type: 'spacing'` — Type of the item.
`spacing?: number` — Fixed space between items. The numeric value is only supported on iOS 18-

#### Example configuration:

```typescript
  <Stack.Screen
    options={{
      headerRightItems: [
        {
          type: 'button',
          label: 'Text button',
          onPress: () => Alert.alert('Text pressed'),
        },
        {
          type: 'button',
          image: require('../../assets/search_black.png'),
          onPress: () => Alert.alert('Icon pressed'),
        },
        {
          type: 'button',
          sfSymbolName: "square.and.arrow.up",
          onPress: () => Alert.alert('SF symbol pressed'),
        },
        {
          type: 'menu',
          label: 'Menu',
          menu: {
            items: [
              {
                label: 'Option 1',
                type: "action",
                onPress: () => Alert.alert('Option 1 pressed'),
              },
              {
                label: 'Option 2',
                type: "action",
                onPress: () => Alert.alert('Option 2 pressed'),
              },
            ],
          },
        },
        {
          type: 'button',
          label: 'Badge',
          badge: {
            value: '3',
            color: 'white',
            backgroundColor: 'red',
          },
          onPress: () => Alert.alert('Badge pressed'),
        },
        {
          type: 'button',
          label: 'Prominent',
          variant: 'prominent',
          tintColor: 'green',
          onPress: () => Alert.alert('Prominent pressed'),
        },
      ],
    }}
  />
```

### `hidden`

When set to `true` the header will be hidden while the parent `Screen` is on the top of the stack. The default value is `false`.

### `color`

Controls the color of items rendered on the header. This includes back icon, back text (iOS only) and title text. If you want the title to have different color, use `titleColor` property.

### `hideBackButton`

If set to `true` the back button will not be rendered as a part of navigation header.

### `hideShadow`

Boolean that allows for disabling drop shadow under navigation header. The default value is `true`.

### `largeTitle` (iOS only)

When set to `true`, it makes the title display using the large title effect.

### `titleColor`

Controls the color of the navigation header when the edge of any scrollable content reaches the matching edge of the navigation bar.

### `largeTitleColor` (iOS only)

Customize the color to be used for the large title. By default uses the `titleColor` property.

### `largeTitleFontFamily` (iOS only)

Customize font family to be used for the large title.

### `largeTitleFontSize` (iOS only)

Customize the size of the font to be used for the large title.

### `largeTitleFontWeight` (iOS only)

Customize the weight of the font to be used for the large title.

### `largeTitleLetterSpacing` (iOS only)

Customize letter spacing in points for the large title. Maps to the attributed-string kern (`NSKernAttributeName`). Negative and fractional values are supported. The value is added to the spacing after each character, on top of the font's own kerning; `0` turns the font's kerning off. When omitted, the default spacing is used.

### `largeTitleHideShadow` (iOS only)

Boolean that allows for disabling drop shadow under navigation header when the edge of any scrollable content reaches the matching edge of the navigation bar.

### `title`

String representing screen title that will get rendered in the middle section of the header. On iOS the title is centered on the header while on Android it is aligned to the left and placed next to back button (if one is present).

### `titleColor`

Customize text color of the title.

### `titleFontFamily`

Customize font family to be used for the title.

### `titleFontSize`

Customize the size of the font to be used for the title.

### `titleFontWeight`

Customize the weight of the font to be used for the title.

### `titleLetterSpacing`

Customize letter spacing in points for the title. Negative and fractional values are supported. When omitted, the default spacing is used.

- On iOS it maps to the attributed-string kern (`NSKernAttributeName`). The value is added to the spacing after each character, on top of the font's own kerning; `0` turns the font's kerning off.
- On Android it is converted to ems, like `letterSpacing` on `Text`.

### `topInsetEnabled` (Android only)

This prop has been **deprecated** due to [edge-to-edge enforcement starting from Android SDK 35](https://developer.android.com/about/versions/15/behavior-changes-15#ux). Setting it has no effect as native code related to this prop has been removed. Kept only for backward compatibility. Will be removed in next major release.

A flag to that lets you opt out of insetting the header. You may want to set this to `false` if you use an opaque status bar. Defaults to `true`.

### `disableTopInsetApplication` (Android only)

When set to `true` on the outermost stack with a **visible** header, disables top inset handling for that header and the entire subtree.

This prop only takes effect on the outermost visible header in the hierarchy. Setting it on an inner stack has no additional impact because a parent stack has already made the decision (whether inset should be applied or not).

Has no effect when `androidLegacyTopInsetBehavior` feature flag is enabled.

### `translucent`

When set to true, it makes native navigation bar semi transparent. It adds blur effect on iOS. The default value is false.

### `experimental_userInterfaceStyle` (iOS only)

Allows to override system appearance for the navigation bar. Does not support dynamic changes to the prop value for the currently visible screen. The default value is `unspecified`.

Please note that this prop is marked as **experimental** and might be subject to breaking changes or even removal.

The following values are currently supported:

- `unspecified` - an unspecified interface style,
- `light` - the light interface style,
- `dark` - the dark interface style.

The supported values correspond to the official UIKit documentation: https://developer.apple.com/documentation/uikit/uiuserinterfacestyle.

# Guide for native component authors

If you are adding a new native component to be used from the React Native app, you may want it to respond to navigation lifecycle events.

A good example is a map component that shows the current user location. When the component is on the top-most screen, it should register for location updates and display the user's location on the map. But if we navigate away from a screen that has a map, e.g. by pushing a new screen on top of it or if it is in one of the tabs, and the user just switched to the previous app, we may want to stop listening to location updates.

To achieve that, we need to know at the native component level when our native view goes out of sight. With `react-native-screens`, you can do that in the following way:

## Navigation lifecycle on iOS

In order for your native view on iOS to be notified when its parent navigation container goes into background, override `didMoveToWindow` method:

```objective-c
- (void)didMoveToWindow
{
  [super didMoveToWindow];
  BOOL isVisible = self.superview && self.window;
  if (isVisible) {
    // navigation container this view belongs to became visible
  } else {
    // we are in a background
  }
}
```

## Navigation lifecycle on Android

On Android, you can use [LifecycleObserver](https://developer.android.com/reference/android/arch/lifecycle/LifecycleObserver) interface which is a part of Android compat library to make your view handle lifecycle events.

In addition to that, you will need to register for receiving these updates. This can be done using [`LifecycleHelper.register`](https://github.com/software-mansion/react-native-screens/blob/main/android/src/main/java/com/swmansion/rnscreens/LifecycleHelper.java#L50).
Remember to call [`LifecycleHelper.unregister`](https://github.com/software-mansion/react-native-screens/blob/main/android/src/main/java/com/swmansion/rnscreens/LifecycleHelper.java#L59) before the view is dropped.

## Android hardware back button

In order to properly handle the hardware back button on Android, you should implement the navigation logic concerning it. You can see an example of how it is done in `react-navigation` here: <https://github.com/react-navigation/react-navigation/blob/6cba517b74f5fd092db21d5574b558ef2d80897b/packages/native/src/useBackButton.tsx>.
