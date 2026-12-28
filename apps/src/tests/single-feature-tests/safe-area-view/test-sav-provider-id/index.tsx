import React, { useState } from 'react';
import { StyleSheet, Text, View, type LayoutRectangle } from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  type StackRouteConfig,
} from '@apps/shared/containers/stack';
import {
  DEFAULT_TAB_ROUTE_OPTIONS,
  TabsContainer,
  type TabRouteConfig,
} from '@apps/shared/containers/tabs';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

const NEAREST = 'nearest';
const STACK_SCREEN_ID = 'stack-screen';
const SAFE_AREA_PROVIDER_ID = 'safe-area-provider';
const TAB_SCREEN_ID = 'tab-screen';
// No ancestor has this id.
const MISSING_ID = 'missing';

const PROVIDERS = [
  NEAREST,
  STACK_SCREEN_ID,
  SAFE_AREA_PROVIDER_ID,
  TAB_SCREEN_ID,
  MISSING_ID,
];

const SPACES = ['0', '40', '100'];

function ProviderIdScreen() {
  const [provider, setProvider] = useState(NEAREST);
  const [spaceAbove, setSpaceAbove] = useState(SPACES[0]);

  const [safeAreaView, setSafeAreaView] = useState<LayoutRectangle>();
  const [content, setContent] = useState<LayoutRectangle>();

  const applied =
    safeAreaView && content
      ? {
          top: Math.round(content.y),
          bottom: Math.round(safeAreaView.height - content.y - content.height),
        }
      : undefined;

  return (
    <View style={styles.screen}>
      <View style={{ height: Number(spaceAbove) }} />
      <SafeAreaView
        providerId={provider === NEAREST ? undefined : provider}
        edges={{ top: 'additive', bottom: 'additive' }}
        style={styles.safeAreaView}
        onLayout={e => setSafeAreaView(e.nativeEvent.layout)}>
        <View
          style={styles.content}
          onLayout={e => setContent(e.nativeEvent.layout)}>
          <Text style={styles.readout}>content top</Text>
          <View style={styles.group}>
            <Text style={styles.readout} testID="applied">
              {applied
                ? `applied: top ${applied.top} bottom ${applied.bottom}`
                : '…'}
            </Text>
            <SettingsPicker
              label="Provider"
              value={provider}
              onValueChange={setProvider}
              items={PROVIDERS}
              closeOnSelect
            />
            <SettingsPicker
              label="Space above"
              value={spaceAbove}
              onValueChange={setSpaceAbove}
              items={SPACES}
              closeOnSelect
            />
          </View>
          <Text style={styles.readout}>content bottom</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const STACK_ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'ProviderId',
    element: <ProviderIdScreen />,
    options: {
      safeAreaProviderId: STACK_SCREEN_ID,
      headerConfig: {
        title: 'Stack header',
        android: { layoutMode: 'overlay', backgroundColor: 'transparent' },
      },
    },
  },
];

function StackInTab() {
  return (
    <SafeAreaProvider
      safeAreaProviderId={SAFE_AREA_PROVIDER_ID}
      style={styles.safeAreaProvider}>
      <StackContainer routeConfigs={STACK_ROUTE_CONFIGS} />
    </SafeAreaProvider>
  );
}

const TAB_ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Tab',
    element: <StackInTab />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Tab',
      safeAreaProviderId: TAB_SCREEN_ID,
      // The scenario brings its own SafeAreaView.
      safeAreaConfiguration: { edges: { bottom: 'off' } },
      android: {
        ...DEFAULT_TAB_ROUTE_OPTIONS.android,
        standardAppearance: { tabBarBackgroundColor: 'transparent' },
      },
    },
  },
];

function TestSavProviderId() {
  return <TabsContainer routeConfigs={TAB_ROUTE_CONFIGS} />;
}

export default createScenario(TestSavProviderId, scenarioDescription);

const styles = StyleSheet.create({
  safeAreaProvider: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: 'white',
  },
  safeAreaView: {
    flex: 1,
    backgroundColor: Colors.YellowLight40,
  },
  content: {
    flex: 1,
    padding: 8,
    justifyContent: 'space-between',
    backgroundColor: 'white',
  },
  group: {
    gap: 8,
  },
  readout: {
    padding: 8,
    borderRadius: 8,
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
  },
});
