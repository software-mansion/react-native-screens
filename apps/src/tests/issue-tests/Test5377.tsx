import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  ScreenStack,
  ScreenStackHeaderLeftView,
  ScreenStackHeaderRightView,
  ScreenStackItem,
} from 'react-native-screens';
import type {
  HeaderBarButtonItemAxisBehavior,
  ScreenStackHeaderConfigProps,
} from 'react-native-screens';
import {
  TabsContainer,
  type TabRouteConfig,
  DEFAULT_TAB_ROUTE_OPTIONS,
} from '@apps/shared/containers/tabs';
import PressableWithFeedback from '@apps/shared/PressableWithFeedback';
import { Button } from '@apps/shared';
import { styles } from '@apps/shared/styles';

// Reproduces https://github.com/software-mansion/react-native-screens/issues/5377
//
// Run on an iPhone Duo (iOS 27.1+) and unfold it, so that the tab bar is shown
// in the vertical bar. With `automatic` and `horizontalOnly` the custom header
// items stay in the horizontal bar at the top. With `verticalPreferred` they
// move into the vertical bar, next to the tab bar. In each case, an item must
// look pressed for as long as the finger stays over it.

const AXIS_BEHAVIORS: HeaderBarButtonItemAxisBehavior[] = [
  'automatic',
  'verticalPreferred',
  'horizontalOnly',
];

function StackInTab() {
  const [axisBehaviorIndex, setAxisBehaviorIndex] = useState(0);
  const axisBehavior = AXIS_BEHAVIORS[axisBehaviorIndex]!;

  const headerConfig = useMemo<ScreenStackHeaderConfigProps>(
    () => ({
      title: 'Axis behavior',
      children: (
        <>
          <ScreenStackHeaderLeftView axisBehavior={axisBehavior}>
            <PressableWithFeedback
              testID="header-left-item"
              style={localStyles.item}
            />
          </ScreenStackHeaderLeftView>
          <ScreenStackHeaderRightView axisBehavior={axisBehavior}>
            <PressableWithFeedback
              testID="header-right-item"
              style={localStyles.item}
            />
          </ScreenStackHeaderRightView>
        </>
      ),
    }),
    [axisBehavior],
  );

  return (
    <ScreenStack style={styles.flexContainer}>
      <ScreenStackItem
        screenId="home"
        style={StyleSheet.absoluteFill}
        headerConfig={headerConfig}>
        <View>
          <Button
            testID="toggle-axis-behavior-button"
            title={`axisBehavior: ${axisBehavior}`}
            onPress={() =>
              setAxisBehaviorIndex(index => (index + 1) % AXIS_BEHAVIORS.length)
            }
          />
        </View>
      </ScreenStackItem>
    </ScreenStack>
  );
}

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'First',
    element: <StackInTab />,
    options: { ...DEFAULT_TAB_ROUTE_OPTIONS, title: 'First' },
  },
  {
    name: 'Second',
    element: <StackInTab />,
    options: { ...DEFAULT_TAB_ROUTE_OPTIONS, title: 'Second' },
  },
];

export default function Test5377() {
  return <TabsContainer routeConfigs={ROUTE_CONFIGS} />;
}

const localStyles = StyleSheet.create({
  item: {
    width: 36,
    height: 36,
  },
});
