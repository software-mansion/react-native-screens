# Floating tab bars after ancestor movement

Reproduction: https://github.com/itsalysialynn/native-tabs-drawer-repro

This standalone app uses Expo Router native tabs and native stacks inside an
unmodified react-native-drawer-layout back drawer. It has no backend, account,
private data, or dependency patches. The tab bar remains visible by default.

Run the reproduction in a signed Release simulator build on an iPhone Duo,
iOS 27.2. Open the native Menu button and select `two` while the drawer closes.
On Screens 4.30.1, the floating tab rail can retain a horizontal position from
partway through the animation after the page has returned to its resting frame.
Repeat selecting the current destination and closing without navigation.

Expected: the page retains its width, navigation starts immediately, and the
native bars stay aligned without a hide/show cycle. Fold/unfold and repeat.
A front drawer provides a stationary-ancestor control.

The fix compares the tabs host's frame in its window after a Fabric mounting
transaction. If that geometry changes on iOS 26+, it invalidates UIKit layout
inside the tabs controller and lays it out. Unchanged geometry skips the work.
It does not alter navigation state, bar visibility, or page dimensions.

A refresh on only the controller root or only UITabBar did not correct the
reproduced stale floating geometry; descendant layout invalidation was necessary.
This is why the invalidation covers the controller subtree. Performance for
unusually large native subtrees should be considered during review.

The before/after images show only synthetic content from the reproduction,
cropped to the tab rail region after the drawer has closed.
