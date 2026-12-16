import React, { useState } from 'react';
import {
  Button,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  Screen,
  ScreenStack,
  ScreenStackHeaderConfig,
  Tabs,
  type TabsHostNavStateRequest,
} from 'react-native-screens';

function MovingTabs() {
  const { width } = useWindowDimensions();
  const offset = useSharedValue(0);
  const [pageWidth, setPageWidth] = useState(0);
  const [nav, setNav] = useState<TabsHostNavStateRequest>({
    selectedScreenKey: 'first',
    baseProvenance: 0,
  });
  const pageStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
    zIndex: offset.value === 0 ? 0 : 2,
  }));
  const selectAndReturn = (screenKey: string) => {
    setNav(current => ({ ...current, selectedScreenKey: screenKey }));
    offset.value = withTiming(0);
  };

  return (
    <View style={styles.root}>
      <View style={styles.controls}>
        <Text>
          Page width: {pageWidth}; requested tab: {nav.selectedScreenKey}
        </Text>
        <Text>
          Translate, then select a tab and return. The rail must finish aligned
          without hiding it or changing page width.
        </Text>
        <Button
          title="Translate right"
          onPress={() => {
            offset.value = withTiming(width * 0.79);
          }}
        />
        <Button
          title="First and return"
          onPress={() => selectAndReturn('first')}
        />
        <Button
          title="Second and return"
          onPress={() => selectAndReturn('second')}
        />
        <Button
          title="Return without selecting"
          onPress={() => {
            offset.value = withTiming(0);
          }}
        />
      </View>
      <View style={styles.viewport}>
        <Animated.View
          style={[styles.page, pageStyle]}
          onLayout={event =>
            setPageWidth(Math.round(event.nativeEvent.layout.width))
          }>
          <Tabs.Host
            tabBarHidden={false}
            navStateRequest={nav}
            onTabSelected={event =>
              setNav({
                selectedScreenKey: event.nativeEvent.selectedScreenKey,
                baseProvenance: event.nativeEvent.provenance,
              })
            }>
            <Tabs.Screen
              screenKey="first"
              title="First"
              ios={{ icon: { type: 'sfSymbol', name: 'house' } }}>
              <View style={styles.content}>
                <Text>First tab</Text>
              </View>
            </Tabs.Screen>
            <Tabs.Screen
              screenKey="second"
              title="Second"
              ios={{ icon: { type: 'sfSymbol', name: 'book' } }}>
              <View style={styles.content}>
                <Text>Second tab</Text>
              </View>
            </Tabs.Screen>
          </Tabs.Host>
        </Animated.View>
      </View>
    </View>
  );
}

export default function TestTabsAncestorMovement() {
  return (
    <ScreenStack style={styles.root}>
      <Screen activityState={2} isNativeStack style={styles.root}>
        <ScreenStackHeaderConfig hidden />
        <MovingTabs />
      </Screen>
    </ScreenStack>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  controls: { paddingTop: 64, paddingHorizontal: 16, gap: 8 },
  viewport: { flex: 1, overflow: 'hidden', backgroundColor: '#eeece9' },
  page: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, padding: 24, backgroundColor: '#fff' },
});
