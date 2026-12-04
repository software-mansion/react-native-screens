import React from 'react';
import { Dimensions, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Android only: Argent tests (FabricExample/.argent/e2e/) crop their tab bar
// snapshots on this invisible band. It covers the bottom third of the screen,
// which holds the tab bar but not the tab content text, and ends above the
// system navigation bar, so emulator system UI changes (navigation mode,
// rounded display corners) stay out of the crop. Android has no selectable tab
// bar container to crop on; on iOS the tests crop on the native UITabBar and
// this renders nothing.
//
// The navigation bar height is the screen's live bottom inset. A value read
// once at app start (initialWindowMetrics) can be 0 on a freshly booted
// emulator, which stretched the band over the navigation bar and failed the
// snapshots on their size. Render the screen under a SafeAreaProvider so the
// inset follows what the system reports.
export function TabBarBand({ testID }: { testID: string }) {
  const { bottom: systemNavigationBarHeight } = useSafeAreaInsets();
  if (Platform.OS !== 'android') {
    return null;
  }
  return (
    <View
      testID={testID}
      pointerEvents="none"
      collapsable={false}
      style={[
        styles.tabBarBand,
        {
          bottom: systemNavigationBarHeight,
          height:
            Dimensions.get('screen').height / 3 - systemNavigationBarHeight,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  tabBarBand: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
});
