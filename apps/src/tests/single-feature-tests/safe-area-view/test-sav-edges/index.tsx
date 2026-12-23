import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutRectangle,
  type ViewStyle,
} from 'react-native';
import {
  SafeAreaView,
  type SafeAreaViewEdgeMode,
} from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  type StackRouteConfig,
} from '@apps/shared/containers/stack';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

type OwnPadding =
  | 'none'
  | 'padding 16'
  | 'paddingStart 40'
  | 'paddingLeft 40'
  | 'paddingInline 40'
  | 'paddingStart 10%';
type Direction = 'ltr' | 'rtl';

const EDGE_MODES: SafeAreaViewEdgeMode[] = ['additive', 'maximum'];
const DIRECTIONS: Direction[] = ['ltr', 'rtl'];
const OWN_PADDINGS: OwnPadding[] = [
  'none',
  'padding 16',
  'paddingStart 40',
  'paddingLeft 40',
  'paddingInline 40',
  'paddingStart 10%',
];

const OWN_PADDING_STYLES: Record<OwnPadding, ViewStyle> = {
  none: {},
  'padding 16': { padding: 16 },
  'paddingStart 40': { paddingStart: 40 },
  'paddingLeft 40': { paddingLeft: 40 },
  'paddingInline 40': { paddingInline: 40 },
  'paddingStart 10%': { paddingStart: '10%' },
};

function EdgesScreen() {
  const [edgeMode, setEdgeMode] = useState<SafeAreaViewEdgeMode>('additive');
  const [ownPadding, setOwnPadding] = useState<OwnPadding>('none');
  const [direction, setDirection] = useState<Direction>('ltr');
  const [safeAreaFrame, setSafeAreaFrame] = useState<LayoutRectangle>();
  const [contentFrame, setContentFrame] = useState<LayoutRectangle>();

  const contentInsets =
    safeAreaFrame && contentFrame
      ? {
          left: Math.round(contentFrame.x),
          top: Math.round(contentFrame.y),
          right: Math.round(
            safeAreaFrame.width - contentFrame.x - contentFrame.width,
          ),
          bottom: Math.round(
            safeAreaFrame.height - contentFrame.y - contentFrame.height,
          ),
        }
      : undefined;

  return (
    <View style={[styles.screen, { direction }]}>
      <SafeAreaView
        edges={{
          top: edgeMode,
          bottom: edgeMode,
          start: edgeMode,
          end: edgeMode,
        }}
        style={[styles.safeArea, OWN_PADDING_STYLES[ownPadding]]}
        onLayout={e => setSafeAreaFrame(e.nativeEvent.layout)}>
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          onLayout={e => setContentFrame(e.nativeEvent.layout)}>
          <Text style={styles.readout} testID="content-insets">
            {contentInsets
              ? `left ${contentInsets.left} · top ${contentInsets.top} · right ${contentInsets.right} · bottom ${contentInsets.bottom}`
              : '…'}
          </Text>
          <SettingsPicker<SafeAreaViewEdgeMode>
            label="Edge mode"
            value={edgeMode}
            onValueChange={setEdgeMode}
            items={EDGE_MODES}
          />
          <SettingsPicker<OwnPadding>
            label="Own padding"
            value={ownPadding}
            onValueChange={setOwnPadding}
            items={OWN_PADDINGS}
          />
          <SettingsPicker<Direction>
            label="Direction"
            value={direction}
            onValueChange={setDirection}
            items={DIRECTIONS}
          />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'Edges',
    element: <EdgesScreen />,
    options: { headerConfig: { isVisible: false } },
  },
];

function Scenario() {
  return <StackContainer routeConfigs={ROUTE_CONFIGS} />;
}

export default createScenario(Scenario, scenarioDescription);

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: Colors.YellowLight20 },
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
