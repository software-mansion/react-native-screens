import { createScenario } from '@apps/tests/shared/helpers';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { scenarioDescription } from './scenario-description';
import {
  DEFAULT_TAB_ROUTE_OPTIONS,
  type TabRouteConfig,
  TabsContainer,
  useTabsNavigationContext,
} from '@apps/shared/containers/tabs';
import { Colors } from '@apps/shared/styling';
import { Rectangle } from '@apps/shared/Rectangle';
import { ScrollViewMarker } from 'react-native-screens';
import { type ScrollEdgeEffectIOS } from 'react-native-screens';

export function TestSvmTabsScrollEdgeEffects() {
  return <TabsNavigation />;
}

const TABS_ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Home',
    element: <TabContents />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      tabBarItemTitle: 'Home',
    },
  },
  {
    name: 'Second',
    element: <TabContents />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      tabBarItemTitle: 'Second',
    },
  },
];

function TabContents() {
  const edgeEffectStyle: ScrollEdgeEffectIOS =
    useTabsNavigationContext().routeKey === 'Home' ? 'hard' : 'soft';

  return (
    <View style={[{ backgroundColor: Colors.BlueLight20 }, styles.fillParent]}>
      <HeuristicBreakingView />
      <ScrollViewMarker
        style={styles.fillParent}
        ios={{ scrollEdgeEffects: { top: 'none', bottom: edgeEffectStyle } }}>
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          style={styles.fillParent}>
          <ScrollViewContents />
        </ScrollView>
      </ScrollViewMarker>
    </View>
  );
}

function TabsNavigation() {
  return <TabsContainer routeConfigs={TABS_ROUTE_CONFIGS} />;
}

function ScrollViewContents(props: { elementCount?: number }) {
  const elementCount = props.elementCount ?? 48;
  return (
    <>
      {Array.from({ length: elementCount }).map((_, index) => {
        return (
          <View key={index.toString()} style={[{ width: '100%' }]}>
            <Rectangle
              key={index.toString()}
              color={Colors.RedDark100}
              width={'100%'}
              height={128}
            />
            <View style={[{ width: '100%', height: 12 }]} />
          </View>
        );
      })}
    </>
  );
}

function HeuristicBreakingView() {
  return <View collapsable={false} style={{ width: '100%', height: 0 }}></View>;
}

export default createScenario(
  TestSvmTabsScrollEdgeEffects,
  scenarioDescription,
);

const styles = StyleSheet.create({
  fillParent: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});
