import {
  I18nManager,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import React, { useEffect, useState } from 'react';
import { SettingsPicker, SettingsSwitch } from '@apps/shared';
import type { TabsHostProps } from 'react-native-screens';
import {
  TabsContainerWithHostConfigContext,
  type TabRouteConfig,
  useTabsHostConfig,
  DEFAULT_TAB_ROUTE_OPTIONS,
} from '@apps/shared/containers/tabs';
import { DummyScreen } from '@apps/tests/shared/DummyScreens';

function ConfigScreen() {
  const { hostConfig, updateHostConfig } = useTabsHostConfig();
  const [reactForceRtl, setReactForceRtl] = useState(false);
  const [reactAllowRtl, setReactAllowRtl] = useState(true);

  useEffect(() => {
    I18nManager.forceRTL(reactForceRtl);
  }, [reactForceRtl]);

  useEffect(() => {
    I18nManager.allowRTL(reactAllowRtl);
  }, [reactAllowRtl]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      testID="tab-bar-layout-direction-scrollview">
      <View style={styles.section}>
        <Text>
          There are 3 sources of layout direction: system, React Native and our
          property on TabsHost.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.heading}>System layout direction</Text>
        <Text>
          System layout direction depends on the language of the device
          (Android/iOS) and supportsRtl in app manifest (Android) or available
          localizations in Xcode (iOS). In Xcode remember that you must select
          the language as default or provide at least 1 localization file (e.g.
          empty ar.lproj/InfoPlist.strings).
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.heading}>React Native's isRTL</Text>
        <Text style={styles.rtlInfo} testID="is-rtl-information">
          {'I18nManager.isRTL == ' + (I18nManager.isRTL ? 'true' : 'false')}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.heading}>React Native's forceRTL</Text>
        <Text style={styles.description}>
          Initial value might be incorrect. Remember to restart the app after
          the change!
        </Text>
        <SettingsSwitch
          label={'forceRTL'}
          value={reactForceRtl}
          onValueChange={function (value: boolean): void {
            setReactForceRtl(value);
          }}
          testID="react-force-rtl-picker"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.heading}>React Native's allowRTL</Text>
        <Text style={styles.description}>
          Initial value might be incorrect. Remember to restart the app after
          the change!
        </Text>
        <SettingsSwitch
          label={'allowRTL'}
          value={reactAllowRtl}
          onValueChange={function (value: boolean): void {
            setReactAllowRtl(value);
          }}
          testID="react-allow-rtl-picker"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.heading}>TabsHost layout direction</Text>
        <Text style={styles.description}>
          TabsContainer by default reads I18nManager.isRTL and applies direction
          prop based on that value. You can override this by manually choosing
          different direction below or using "inherit" which will fallback to
          default behavior which is platform-dependent. On Android, layout
          direction depends on view hierarchy propagation which in most cases
          will result in using react-native's preference. On iOS, layout
          direction depends on trait system which is not affected by
          react-native and the effective layout direction of the tab bar will
          depend on app/device language.
        </Text>
        <SettingsPicker<NonNullable<TabsHostProps['direction']>>
          label={'direction'}
          value={hostConfig.direction ?? (I18nManager.isRTL ? 'rtl' : 'ltr')}
          onValueChange={value => updateHostConfig({ direction: value })}
          items={['inherit', 'ltr', 'rtl']}
          testID="tab-bar-layout-direction-picker"
        />
      </View>
    </ScrollView>
  );
}

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Tab1',
    element: <ConfigScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      tabBarItemTitle: 'Tab1',
      tabBarItemAccessibilityLabel: 'tab-bar-item-1-label',
      safeAreaConfiguration: {
        edges: {
          bottom: 'additive',
        },
      },
    },
  },
  {
    name: 'Tab2',
    element: <DummyScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      tabBarItemTitle: 'Tab2',
      tabBarItemAccessibilityLabel: 'tab-bar-item-2-label',
    },
  },
];

function TestTabsTabBarLayoutDirection() {
  return <TabsContainerWithHostConfigContext routeConfigs={ROUTE_CONFIGS} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  containerCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
    paddingTop: Platform.OS === 'android' ? 60 : undefined,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  description: {
    marginBottom: 5,
  },
  rtlInfo: {
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 5,
  },
  section: {
    marginBottom: 10,
  },
});

export default createScenario(
  TestTabsTabBarLayoutDirection,
  scenarioDescription,
);
