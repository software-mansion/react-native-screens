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

type WidthOption = 'default' | 'wrapContent' | 'matchParent' | '48' | '140';
type HeightOption = 'default' | '32' | '56';
type MarginOption = 'default' | '0' | '24';

type IndicatorConfig = {
  iconGravity: TabsHostTabBarItemIconGravityAndroid;
  itemGravity: TabsHostTabBarItemGravityAndroid;
  width: WidthOption;
  height: HeightOption;
  margin: MarginOption;
  allTabs: boolean;
};

const INITIAL_CONFIG: IndicatorConfig = {
  iconGravity: 'auto',
  itemGravity: 'auto',
  width: 'default',
  height: 'default',
  margin: 'default',
  allTabs: false,
};

type IndicatorConfigContextPayload = {
  config: IndicatorConfig;
  updateConfig: (config: Partial<IndicatorConfig>) => void;
};

const IndicatorConfigContext =
  React.createContext<IndicatorConfigContextPayload>({
    config: INITIAL_CONFIG,
    updateConfig: () => {},
  });

type RouteName = 'Config' | 'LongTitle' | 'SmallIcon' | 'FixedPill';

const ROUTES: RouteName[] = ['Config', 'LongTitle', 'SmallIcon', 'FixedPill'];

const ROUTE_APPEARANCES: Record<RouteName, TabsScreenAppearanceAndroid> = {
  Config: {},
  LongTitle: {},
  SmallIcon: { tabBarItemIconSize: 16 },
  FixedPill: {
    tabBarItemActiveIndicatorExpandedWidth: 140,
    tabBarItemActiveIndicatorExpandedHeight: 56,
  },
};

function expandedAppearance(
  config: IndicatorConfig,
): TabsScreenAppearanceAndroid {
  const { width, height, margin } = config;
  return {
    tabBarItemActiveIndicatorExpandedWidth:
      width === 'default'
        ? undefined
        : width === 'wrapContent' || width === 'matchParent'
        ? width
        : Number(width),
    tabBarItemActiveIndicatorExpandedHeight:
      height === 'default' ? undefined : Number(height),
    tabBarItemActiveIndicatorExpandedMarginHorizontal:
      margin === 'default' ? undefined : Number(margin),
  };
}

function routeAppearance(
  name: RouteName,
  config: IndicatorConfig,
): TabsScreenAppearanceAndroid {
  if (name === 'Config' || config.allTabs) {
    return { ...ROUTE_APPEARANCES[name], ...expandedAppearance(config) };
  }
  return ROUTE_APPEARANCES[name];
}

function androidRouteOptions(name: RouteName, config: IndicatorConfig) {
  return {
    ...DEFAULT_TAB_ROUTE_OPTIONS.android,
    standardAppearance: routeAppearance(name, config),
  };
}

function formatValue(value: number | string | undefined) {
  return value === undefined ? 'default' : String(value);
}

function IndicatorInfo({
  name,
  expectation,
}: {
  name: RouteName;
  expectation: string;
}) {
  const { config } = React.useContext(IndicatorConfigContext);
  const { width } = useWindowDimensions();
  const appearance = routeAppearance(name, config);

  return (
    <>
      <Text style={styles.label}>Window width: {Math.round(width)}dp</Text>
      <Text style={styles.text}>
        tabBarItemIconGravity: {config.iconGravity}
        {'\n'}
        tabBarItemGravity: {config.itemGravity}
        {'\n'}
        This tab's expanded width:{' '}
        {formatValue(appearance.tabBarItemActiveIndicatorExpandedWidth)}
        {'\n'}
        This tab's expanded height:{' '}
        {formatValue(appearance.tabBarItemActiveIndicatorExpandedHeight)}
        {'\n'}
        This tab's expanded margin:{' '}
        {formatValue(
          appearance.tabBarItemActiveIndicatorExpandedMarginHorizontal,
        )}
      </Text>
      <Text style={styles.text}>{expectation}</Text>
    </>
  );
}

function ConfigScreen() {
  const { config, updateConfig } = React.useContext(IndicatorConfigContext);
  const { setRouteOptions } = useTabsNavigationContext();

  const update = (change: Partial<IndicatorConfig>) => {
    const next = { ...config, ...change };
    updateConfig(change);
    for (const name of ROUTES) {
      setRouteOptions(name, { android: androidRouteOptions(name, next) });
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <IndicatorInfo
        name="Config"
        expectation="The controls below size the pill of this tab, or of every tab when 'apply to all tabs' is on. They take effect while the icon is next to the label."
      />
      <SettingsPicker<TabsHostTabBarItemIconGravityAndroid>
        label="tabBarItemIconGravity"
        value={config.iconGravity}
        onValueChange={iconGravity => updateConfig({ iconGravity })}
        items={['auto', 'start']}
      />
      <SettingsPicker<TabsHostTabBarItemGravityAndroid>
        label="tabBarItemGravity"
        value={config.itemGravity}
        onValueChange={itemGravity => updateConfig({ itemGravity })}
        items={['auto', 'center']}
      />
      <SettingsPicker<WidthOption>
        label="tabBarItemActiveIndicatorExpandedWidth"
        value={config.width}
        onValueChange={width => update({ width })}
        items={['default', 'wrapContent', 'matchParent', '48', '140']}
      />
      <SettingsPicker<HeightOption>
        label="tabBarItemActiveIndicatorExpandedHeight"
        value={config.height}
        onValueChange={height => update({ height })}
        items={['default', '32', '56']}
      />
      <SettingsPicker<MarginOption>
        label="tabBarItemActiveIndicatorExpandedMarginHorizontal"
        value={config.margin}
        onValueChange={margin => update({ margin })}
        items={['default', '0', '24']}
      />
      <SettingsSwitch
        label="apply to all tabs"
        value={config.allTabs}
        onValueChange={allTabs => update({ allTabs })}
      />
    </ScrollView>
  );
}

function InfoScreen({
  name,
  expectation,
}: {
  name: RouteName;
  expectation: string;
}) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <IndicatorInfo name={name} expectation={expectation} />
    </ScrollView>
  );
}

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Config',
    element: <ConfigScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Config',
      safeAreaConfiguration: { edges: { bottom: 'additive' } },
      android: androidRouteOptions('Config', INITIAL_CONFIG),
    },
  },
  {
    name: 'LongTitle',
    element: (
      <InfoScreen
        name="LongTitle"
        expectation="With the icon next to the label in a narrow window, the title wraps onto several lines and the pill grows taller than the expanded height."
      />
    ),
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Notifications and alerts',
      android: androidRouteOptions('LongTitle', INITIAL_CONFIG),
    },
  },
  {
    name: 'SmallIcon',
    element: (
      <InfoScreen
        name="SmallIcon"
        expectation="16dp icon. With the icon next to the label, the default pill hugs the icon and the label."
      />
    ),
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Small icon',
      android: androidRouteOptions('SmallIcon', INITIAL_CONFIG),
    },
  },
  {
    name: 'FixedPill',
    element: (
      <InfoScreen
        name="FixedPill"
        expectation="With the icon next to the label, the pill is 140dp wide and 56dp tall unless 'apply to all tabs' is on. With the icon above the label, it is the default pill."
      />
    ),
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Fixed pill',
      android: androidRouteOptions('FixedPill', INITIAL_CONFIG),
    },
  },
];

function TestTabsItemExpandedActiveIndicator() {
  const [config, setConfig] = React.useState<IndicatorConfig>(INITIAL_CONFIG);

  const updateConfig = React.useCallback((update: Partial<IndicatorConfig>) => {
    setConfig(prev => ({ ...prev, ...update }));
  }, []);

  const contextValue = React.useMemo(
    () => ({ config, updateConfig }),
    [config, updateConfig],
  );

  return (
    <IndicatorConfigContext value={contextValue}>
      <TabsContainer
        routeConfigs={ROUTE_CONFIGS}
        android={{
          tabBarItemIconGravity: config.iconGravity,
          tabBarItemGravity: config.itemGravity,
        }}
      />
    </IndicatorConfigContext>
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

export default createScenario(
  TestTabsItemExpandedActiveIndicator,
  scenarioDescription,
);
