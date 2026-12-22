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
      // Mixed with the custom items, as react-navigation's `unstable_header*Items` do.
      headerLeftBarButtonItems: [
        {
          type: 'button',
          index: 1,
          title: 'Left',
          icon: { type: 'sfSymbol', name: 'star' },
          axisBehavior,
          onPress: () => {},
        },
      ],
      headerRightBarButtonItems: [
        {
          type: 'button',
          index: 1,
          title: 'Right',
          icon: { type: 'sfSymbol', name: 'heart' },
          axisBehavior,
          onPress: () => {},
        },
      ],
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
    options: { ...DEFAULT_TAB_ROUTE_OPTIONS, tabBarItemTitle: 'First' },
  },
  {
    name: 'Second',
    element: <StackInTab />,
    options: { ...DEFAULT_TAB_ROUTE_OPTIONS, tabBarItemTitle: 'Second' },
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
