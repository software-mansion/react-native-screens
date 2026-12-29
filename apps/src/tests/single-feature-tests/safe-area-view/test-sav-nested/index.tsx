import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  type LayoutRectangle,
} from 'react-native';
import {
  SafeAreaView,
  type SafeAreaViewProps,
} from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  DEFAULT_TAB_ROUTE_OPTIONS,
  TabsContainer,
  type TabRouteConfig,
} from '@apps/shared/containers/tabs';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';
import { DummyScreen } from '@apps/tests/shared/DummyScreens';

type EdgeSet = 'top + bottom' | 'top' | 'bottom' | 'none';

const EDGE_SETS: EdgeSet[] = ['top + bottom', 'top', 'bottom', 'none'];

const EDGES: Record<EdgeSet, NonNullable<SafeAreaViewProps['edges']>> = {
  'top + bottom': { top: 'additive', bottom: 'additive' },
  top: { top: 'additive' },
  bottom: { bottom: 'additive' },
  none: {},
};

function describeDistance(
  outer: LayoutRectangle | undefined,
  inner: LayoutRectangle | undefined,
) {
  if (!outer || !inner) {
    return '…';
  }
  const top = Math.round(inner.y);
  const bottom = Math.round(outer.height - inner.y - inner.height);
  return `top ${top} · bottom ${bottom}`;
}

function NestedScreen() {
  const [outerEdges, setOuterEdges] = useState<EdgeSet>('top + bottom');
  const [innerEdges, setInnerEdges] = useState<EdgeSet>('top + bottom');
  const [outerFrame, setOuterFrame] = useState<LayoutRectangle>();
  const [innerFrame, setInnerFrame] = useState<LayoutRectangle>();
  const [contentFrame, setContentFrame] = useState<LayoutRectangle>();

  return (
    <SafeAreaView
      edges={EDGES[outerEdges]}
      style={styles.outer}
      onLayout={e => setOuterFrame(e.nativeEvent.layout)}>
      <SafeAreaView
        edges={EDGES[innerEdges]}
        style={styles.inner}
        onLayout={e => setInnerFrame(e.nativeEvent.layout)}>
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          onLayout={e => setContentFrame(e.nativeEvent.layout)}>
          <Text style={styles.readout} testID="outer-insets">
            {`outer applied: ${describeDistance(outerFrame, innerFrame)}`}
          </Text>
          <Text style={styles.readout} testID="inner-insets">
            {`inner applied: ${describeDistance(innerFrame, contentFrame)}`}
          </Text>
          <SettingsPicker<EdgeSet>
            label="Outer edges"
            value={outerEdges}
            onValueChange={setOuterEdges}
            items={EDGE_SETS}
          />
          <SettingsPicker<EdgeSet>
            label="Inner edges"
            value={innerEdges}
            onValueChange={setInnerEdges}
            items={EDGE_SETS}
          />
        </ScrollView>
      </SafeAreaView>
    </SafeAreaView>
  );
}

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Nested',
    element: <NestedScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      tabBarItemTitle: 'Nested',
      // The scenario brings its own SafeAreaViews.
      safeAreaConfiguration: { edges: { bottom: 'none' } },
      android: {
        ...DEFAULT_TAB_ROUTE_OPTIONS.android,
        standardAppearance: { tabBarBackgroundColor: 'transparent' },
      },
    },
  },
  {
    name: 'Other',
    element: <DummyScreen />,
    options: { ...DEFAULT_TAB_ROUTE_OPTIONS, tabBarItemTitle: 'Other' },
  },
];

function Scenario() {
  return <TabsContainer routeConfigs={ROUTE_CONFIGS} />;
}

export default createScenario(Scenario, scenarioDescription);

const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: Colors.YellowLight20 },
  inner: { flex: 1, backgroundColor: Colors.BlueLight40 },
  content: { flex: 1, backgroundColor: 'white' },
  contentContainer: { padding: 12, gap: 12 },
  readout: {
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
    padding: 8,
    borderRadius: 8,
  },
});
