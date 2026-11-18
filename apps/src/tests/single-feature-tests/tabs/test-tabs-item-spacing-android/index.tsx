import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import type {
  TabsHostTabBarItemIconGravityAndroid,
  TabsHostPropsAndroid,
} from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  TabsContainer,
  type TabRouteConfig,
  type TabRouteOptions,
  DEFAULT_TAB_ROUTE_OPTIONS,
} from '@apps/shared/containers/tabs';
import { SettingsPicker } from '@apps/shared';

type SpacingConfig = {
  paddingTop: 'default' | '0' | '20';
  paddingBottom: 'default' | '0' | '16';
  activeIndicatorLabelPadding: 'default' | '0' | '12';
  iconLabelHorizontalSpacing: 'default' | '0' | '16';
  labelMaxLines: 'default' | '1' | '2';
  iconGravity: TabsHostTabBarItemIconGravityAndroid;
};

const INITIAL_CONFIG: SpacingConfig = {
  paddingTop: 'default',
  paddingBottom: 'default',
  activeIndicatorLabelPadding: 'default',
  iconLabelHorizontalSpacing: 'default',
  labelMaxLines: 'default',
  iconGravity: 'auto',
};

type SpacingConfigContextPayload = {
  config: SpacingConfig;
  updateConfig: (config: Partial<SpacingConfig>) => void;
};

const SpacingConfigContext = React.createContext<SpacingConfigContextPayload>({
  config: INITIAL_CONFIG,
  updateConfig: () => {},
});

function toNumber(value: string): number | undefined {
  return value === 'default' ? undefined : Number(value);
}

function hostProps(config: SpacingConfig): TabsHostPropsAndroid {
  return {
    tabBarItemPaddingTop: toNumber(config.paddingTop),
    tabBarItemPaddingBottom: toNumber(config.paddingBottom),
    tabBarItemActiveIndicatorLabelPadding: toNumber(
      config.activeIndicatorLabelPadding,
    ),
    tabBarItemIconLabelHorizontalSpacing: toNumber(
      config.iconLabelHorizontalSpacing,
    ),
    tabBarItemLabelMaxLines: toNumber(config.labelMaxLines),
    tabBarItemIconGravity: config.iconGravity,
  };
}

function ScreenBottom() {
  return (
    <View style={styles.bottom}>
      <Text>TabsScreen bottom</Text>
    </View>
  );
}

// Every tab shows the controls, so that each prop can be changed while any tab
// is selected.
function ConfigScreen({ note }: { note?: string }) {
  const { config, updateConfig } = React.useContext(SpacingConfigContext);
  const { width } = useWindowDimensions();

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Text style={styles.label}>Window width: {Math.round(width)}dp</Text>
        {note && <Text style={styles.text}>{note}</Text>}
        <SettingsPicker<SpacingConfig['paddingTop']>
          label="tabBarItemPaddingTop"
          value={config.paddingTop}
          onValueChange={paddingTop => updateConfig({ paddingTop })}
          items={['default', '0', '20']}
        />
        <SettingsPicker<SpacingConfig['paddingBottom']>
          label="tabBarItemPaddingBottom"
          value={config.paddingBottom}
          onValueChange={paddingBottom => updateConfig({ paddingBottom })}
          items={['default', '0', '16']}
        />
        <SettingsPicker<SpacingConfig['activeIndicatorLabelPadding']>
          label="tabBarItemActiveIndicatorLabelPadding"
          value={config.activeIndicatorLabelPadding}
          onValueChange={activeIndicatorLabelPadding =>
            updateConfig({ activeIndicatorLabelPadding })
          }
          items={['default', '0', '12']}
        />
        <SettingsPicker<SpacingConfig['iconLabelHorizontalSpacing']>
          label="tabBarItemIconLabelHorizontalSpacing"
          value={config.iconLabelHorizontalSpacing}
          onValueChange={iconLabelHorizontalSpacing =>
            updateConfig({ iconLabelHorizontalSpacing })
          }
          items={['default', '0', '16']}
        />
        <SettingsPicker<SpacingConfig['labelMaxLines']>
          label="tabBarItemLabelMaxLines"
          value={config.labelMaxLines}
          onValueChange={labelMaxLines => updateConfig({ labelMaxLines })}
          items={['default', '1', '2']}
        />
        <SettingsPicker<TabsHostTabBarItemIconGravityAndroid>
          label="tabBarItemIconGravity"
          value={config.iconGravity}
          onValueChange={iconGravity => updateConfig({ iconGravity })}
          items={['auto', 'top', 'start']}
        />
      </ScrollView>
      <ScreenBottom />
    </View>
  );
}

function routeOptions(title: string): TabRouteOptions {
  return {
    ...DEFAULT_TAB_ROUTE_OPTIONS,
    title,
    safeAreaConfiguration: { edges: { bottom: 'additive' } },
  };
}

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Config',
    element: <ConfigScreen />,
    options: routeOptions('Config'),
  },
  {
    name: 'LongTitle',
    element: (
      <ConfigScreen note="Without a line limit, the title wraps to 2 lines." />
    ),
    options: routeOptions('Notifications and alerts'),
  },
  {
    name: 'Search',
    element: <ConfigScreen />,
    options: routeOptions('Search'),
  },
  {
    name: 'Badge',
    element: <ConfigScreen />,
    options: { ...routeOptions('Badge'), badgeValue: '999+' },
  },
];

function TestTabsItemSpacing() {
  const [config, setConfig] = React.useState<SpacingConfig>(INITIAL_CONFIG);

  const updateConfig = React.useCallback((update: Partial<SpacingConfig>) => {
    setConfig(prev => ({ ...prev, ...update }));
  }, []);

  const contextValue = React.useMemo(
    () => ({ config, updateConfig }),
    [config, updateConfig],
  );

  return (
    <SpacingConfigContext value={contextValue}>
      <TabsContainer routeConfigs={ROUTE_CONFIGS} android={hostProps(config)} />
    </SpacingConfigContext>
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
  bottom: {
    alignItems: 'center',
    paddingVertical: 4,
    backgroundColor: 'lightgray',
  },
});

export default createScenario(TestTabsItemSpacing, scenarioDescription);
