import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
} from 'react-native';
import type {
  TabsHostTabBarItemGravityAndroid,
  TabsHostTabBarItemIconGravityAndroid,
  TabsColorScheme,
  TabsScreenAppearanceAndroid,
} from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  TabsContainer,
  type TabRouteConfig,
  DEFAULT_TAB_ROUTE_OPTIONS,
  useTabsNavigationContext,
} from '@apps/shared/containers/tabs';
import { SettingsPicker, SettingsSwitch } from '@apps/shared';

type LayoutConfig = {
  iconGravity: TabsHostTabBarItemIconGravityAndroid;
  itemGravity: TabsHostTabBarItemGravityAndroid;
  customFont: boolean;
  threeTabs: boolean;
  colorScheme: NonNullable<TabsColorScheme>;
};

const INITIAL_CONFIG: LayoutConfig = {
  iconGravity: 'auto',
  itemGravity: 'auto',
  customFont: false,
  threeTabs: false,
  colorScheme: 'inherit',
};

type LayoutConfigContextPayload = {
  config: LayoutConfig;
  updateConfig: (config: Partial<LayoutConfig>) => void;
};

const LayoutConfigContext = React.createContext<LayoutConfigContextPayload>({
  config: INITIAL_CONFIG,
  updateConfig: () => {},
});

const CUSTOM_FONT: TabsScreenAppearanceAndroid = {
  tabBarItemTitleFontFamily: 'monospace',
  tabBarItemTitleFontWeight: '700',
};

function LayoutInfo({ expectation }: { expectation: string }) {
  const { config } = React.useContext(LayoutConfigContext);
  const { width } = useWindowDimensions();

  return (
    <>
      <Text style={styles.label}>Window width: {Math.round(width)}dp</Text>
      <Text style={styles.text}>
        tabBarItemIconGravity: {config.iconGravity}
        {'\n'}
        tabBarItemGravity: {config.itemGravity}
      </Text>
      <Text style={styles.text}>{expectation}</Text>
    </>
  );
}

function ConfigScreen() {
  const { config, updateConfig } = React.useContext(LayoutConfigContext);
  const { setRouteOptions } = useTabsNavigationContext();

  const onCustomFontChange = (customFont: boolean) => {
    updateConfig({ customFont });
    for (const name of config.threeTabs ? THREE_TAB_ROUTES : ALL_ROUTES) {
      setRouteOptions(name, {
        android: androidRouteOptions(name, customFont),
      });
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <LayoutInfo expectation="With auto, the icons are above the labels below 600dp and next to them from 600dp." />
      <SettingsPicker<TabsHostTabBarItemIconGravityAndroid>
        label="tabBarItemIconGravity"
        value={config.iconGravity}
        onValueChange={iconGravity => updateConfig({ iconGravity })}
        items={['auto', 'top', 'start']}
      />
      <SettingsPicker<TabsHostTabBarItemGravityAndroid>
        label="tabBarItemGravity"
        value={config.itemGravity}
        onValueChange={itemGravity => updateConfig({ itemGravity })}
        items={['auto', 'topCenter', 'center', 'startCenter']}
      />
      <SettingsSwitch
        label="custom title font"
        value={config.customFont}
        onValueChange={onCustomFontChange}
      />
      <SettingsSwitch
        label="3 tabs"
        value={config.threeTabs}
        onValueChange={threeTabs =>
          updateConfig({ threeTabs, customFont: false })
        }
      />
      <SettingsPicker<NonNullable<TabsColorScheme>>
        label="colorScheme"
        value={config.colorScheme}
        onValueChange={colorScheme => updateConfig({ colorScheme })}
        items={['inherit', 'light', 'dark']}
      />
    </ScrollView>
  );
}

function InfoScreen({ expectation }: { expectation: string }) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <LayoutInfo expectation={expectation} />
    </ScrollView>
  );
}

type RouteName = 'Config' | 'LongTitle' | 'SmallIcon' | 'BigPill' | 'Badge';

const THREE_TAB_ROUTES: RouteName[] = ['Config', 'LongTitle', 'SmallIcon'];
const ALL_ROUTES: RouteName[] = [...THREE_TAB_ROUTES, 'BigPill', 'Badge'];

const ROUTE_APPEARANCES: Record<RouteName, TabsScreenAppearanceAndroid> = {
  Config: {},
  LongTitle: {},
  SmallIcon: { tabBarItemIconSize: 16 },
  BigPill: {
    tabBarItemActiveIndicatorWidth: 96,
    tabBarItemActiveIndicatorHeight: 36,
  },
  Badge: {},
};

function androidRouteOptions(name: RouteName, customFont: boolean) {
  return {
    ...DEFAULT_TAB_ROUTE_OPTIONS.android,
    standardAppearance: {
      ...ROUTE_APPEARANCES[name],
      ...(customFont ? CUSTOM_FONT : {}),
    },
  };
}

function makeRouteConfigs(threeTabs: boolean): TabRouteConfig[] {
  const routes: TabRouteConfig[] = [
    {
      name: 'Config',
      element: <ConfigScreen />,
      options: {
        ...DEFAULT_TAB_ROUTE_OPTIONS,
        title: 'Config',
        safeAreaConfiguration: { edges: { bottom: 'additive' } },
        android: androidRouteOptions('Config', false),
      },
    },
    {
      name: 'LongTitle',
      element: (
        <InfoScreen expectation="The title wraps to 2 lines. With the icon above it, the tab bar grows taller." />
      ),
      options: {
        ...DEFAULT_TAB_ROUTE_OPTIONS,
        title: 'Notifications and alerts',
        android: androidRouteOptions('LongTitle', false),
      },
    },
    {
      name: 'SmallIcon',
      element: (
        <InfoScreen expectation="16dp icon. With the icon above the label, its pill is narrower than the others. With the icon next to the label, the pill hugs both." />
      ),
      options: {
        ...DEFAULT_TAB_ROUTE_OPTIONS,
        title: 'Small icon',
        android: androidRouteOptions('SmallIcon', false),
      },
    },
  ];
  if (threeTabs) {
    return routes;
  }
  return [
    ...routes,
    {
      name: 'BigPill',
      element: (
        <InfoScreen expectation="With the icon above the label, the pill is 36dp tall and as wide as the item allows (96dp requested). With the icon next to the label, the pill hugs both." />
      ),
      options: {
        ...DEFAULT_TAB_ROUTE_OPTIONS,
        title: 'Big pill',
        android: androidRouteOptions('BigPill', false),
      },
    },
    {
      name: 'Badge',
      element: (
        <InfoScreen expectation="With the icon above the label, the badge starts at the top right of the icon. With the icon next to the label, it covers the top of the icon and stays clear of the label." />
      ),
      options: {
        ...DEFAULT_TAB_ROUTE_OPTIONS,
        title: 'Badge',
        android: androidRouteOptions('Badge', false),
        badgeValue: '999+',
      },
    },
  ];
}

function TestTabsItemLayout() {
  const [config, setConfig] = React.useState<LayoutConfig>(INITIAL_CONFIG);

  const updateConfig = React.useCallback((update: Partial<LayoutConfig>) => {
    setConfig(prev => ({ ...prev, ...update }));
  }, []);

  const contextValue = React.useMemo(
    () => ({ config, updateConfig }),
    [config, updateConfig],
  );

  // The route list is read once on mount, so a change of the tab count
  // mounts a new container (back on "Config", without the custom font).
  const routeConfigs = React.useMemo(
    () => makeRouteConfigs(config.threeTabs),
    [config.threeTabs],
  );

  return (
    <LayoutConfigContext value={contextValue}>
      <TabsContainer
        key={String(config.threeTabs)}
        routeConfigs={routeConfigs}
        colorScheme={config.colorScheme}
        android={{
          tabBarItemIconGravity: config.iconGravity,
          tabBarItemGravity: config.itemGravity,
        }}
      />
    </LayoutConfigContext>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 60,
    gap: 8,
  },
  label: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  text: {
    color: 'gray',
  },
});

export default createScenario(TestTabsItemLayout, scenarioDescription);
