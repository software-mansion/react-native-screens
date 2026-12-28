import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, type LayoutRectangle } from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  useStackNavigationContext,
  type StackRouteConfig,
} from '@apps/shared/containers/stack';
import {
  DEFAULT_TAB_ROUTE_OPTIONS,
  TabsContainerWithHostConfigContext,
  useTabsHostConfig,
  type TabRouteConfig,
} from '@apps/shared/containers/tabs';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

const NEAREST = 'nearest';
const SAFE_AREA_PROVIDER_ID = 'safe-area-provider';
const STACK_SCREEN_ID = 'stack-screen';
const TAB_SCREEN_ID = 'tab-screen';

const PROVIDERS = [
  NEAREST,
  SAFE_AREA_PROVIDER_ID,
  STACK_SCREEN_ID,
  TAB_SCREEN_ID,
];

type ShownOrHidden = 'shown' | 'hidden';

const SHOWN_OR_HIDDEN: ShownOrHidden[] = ['shown', 'hidden'];

function InsetsChangeScreen() {
  const { setRouteOptions, routeKey } = useStackNavigationContext();
  const { hostConfig, updateHostConfig } = useTabsHostConfig();

  const [provider, setProvider] = useState(NEAREST);
  const [header, setHeader] = useState<ShownOrHidden>('shown');
  const tabBar: ShownOrHidden = hostConfig.tabBarHidden ? 'hidden' : 'shown';

  const [safeAreaView, setSafeAreaView] = useState<LayoutRectangle>();
  const [content, setContent] = useState<LayoutRectangle>();

  useEffect(() => {
    setRouteOptions(routeKey, {
      headerConfig: {
        title: 'Stack header',
        hidden: header === 'hidden',
        android: { layoutMode: 'overlay', backgroundColor: 'transparent' },
      },
    });
  }, [header, setRouteOptions, routeKey]);

  const applied =
    safeAreaView && content
      ? {
          top: Math.round(content.y),
          bottom: Math.round(safeAreaView.height - content.y - content.height),
        }
      : undefined;

  return (
    <SafeAreaProvider
      safeAreaProviderId={SAFE_AREA_PROVIDER_ID}
      style={styles.safeAreaProvider}>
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
            <Text style={styles.readout}>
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
            <SettingsPicker<ShownOrHidden>
              label="Header"
              value={header}
              onValueChange={setHeader}
              items={SHOWN_OR_HIDDEN}
              closeOnSelect
            />
            <SettingsPicker<ShownOrHidden>
              label="Tab bar"
              value={tabBar}
              onValueChange={value =>
                updateHostConfig({ tabBarHidden: value === 'hidden' })
              }
              items={SHOWN_OR_HIDDEN}
              closeOnSelect
            />
          </View>
          <Text style={styles.readout}>content bottom</Text>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const STACK_ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'InsetsChange',
    element: <InsetsChangeScreen />,
    options: {
      safeAreaProviderId: STACK_SCREEN_ID,
      headerConfig: {
        title: 'Stack header',
        android: { layoutMode: 'overlay', backgroundColor: 'transparent' },
      },
    },
  },
];

const TAB_ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Tab',
    element: <StackContainer routeConfigs={STACK_ROUTE_CONFIGS} />,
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

function TestSavProviderIdInsetsChange() {
  return (
    <TabsContainerWithHostConfigContext routeConfigs={TAB_ROUTE_CONFIGS} />
  );
}

export default createScenario(
  TestSavProviderIdInsetsChange,
  scenarioDescription,
);

const styles = StyleSheet.create({
  safeAreaProvider: {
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
