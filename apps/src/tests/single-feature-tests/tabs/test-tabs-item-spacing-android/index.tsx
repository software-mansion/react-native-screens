import React from 'react';
import {
  I18nManager,
  type NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import {
  Tabs,
  type TabSelectedEvent,
  type TabsHostNavStateRequest,
  type TabsHostPropsAndroid,
  type TabsHostTabBarItemIconGravityAndroid,
} from 'react-native-screens';
import { SafeAreaView } from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { DEFAULT_TAB_ROUTE_OPTIONS } from '@apps/shared/containers/tabs';
import { SettingsPicker, SettingsSwitch } from '@apps/shared';

type SpacingConfig = {
  paddingTop: 'default' | '0' | '20';
  paddingBottom: 'default' | '0' | '16';
  activeIndicatorLabelPadding: 'default' | '0' | '12';
  iconLabelHorizontalSpacing: 'default' | '0' | '16';
  labelMaxLines: 'default' | '1' | '2';
  iconGravity: TabsHostTabBarItemIconGravityAndroid;
  fifthTab: boolean;
};

const INITIAL_CONFIG: SpacingConfig = {
  paddingTop: 'default',
  paddingBottom: 'default',
  activeIndicatorLabelPadding: 'default',
  iconLabelHorizontalSpacing: 'default',
  labelMaxLines: 'default',
  iconGravity: 'auto',
  fifthTab: false,
};

const LONG_TITLE = 'Notifications and alerts';
const BASE_TABS = ['Config', LONG_TITLE, 'Search', 'Badge'];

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
function ConfigScreen({ note }: { note?: string | undefined }) {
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
        <SettingsSwitch
          label="fifth tab"
          value={config.fifthTab}
          onValueChange={fifthTab => updateConfig({ fifthTab })}
        />
      </ScrollView>
      <ScreenBottom />
    </View>
  );
}

function TestTabsItemSpacing() {
  const [config, setConfig] = React.useState<SpacingConfig>(INITIAL_CONFIG);

  const updateConfig = React.useCallback((update: Partial<SpacingConfig>) => {
    setConfig(prev => ({ ...prev, ...update }));
  }, []);

  const contextValue = React.useMemo(
    () => ({ config, updateConfig }),
    [config, updateConfig],
  );

  const [navStateRequest, setNavStateRequest] =
    React.useState<TabsHostNavStateRequest>({
      selectedScreenKey: 'Config',
      baseProvenance: 0,
    });

  const onTabSelected = React.useCallback(
    ({ nativeEvent }: NativeSyntheticEvent<TabSelectedEvent>) =>
      setNavStateRequest({
        selectedScreenKey: nativeEvent.selectedScreenKey,
        baseProvenance: nativeEvent.provenance,
      }),
    [],
  );

  const tabs = config.fifthTab ? [...BASE_TABS, 'Fifth'] : BASE_TABS;

  return (
    <SpacingConfigContext value={contextValue}>
      <Tabs.Host
        navStateRequest={navStateRequest}
        onTabSelected={onTabSelected}
        direction={I18nManager.isRTL ? 'rtl' : 'ltr'}
        android={hostProps(config)}>
        {tabs.map(title => (
          <Tabs.Screen
            {...DEFAULT_TAB_ROUTE_OPTIONS}
            key={title}
            screenKey={title}
            title={title}
            badgeValue={title === 'Badge' ? '999+' : undefined}>
            <SafeAreaView edges={{ bottom: 'additive' }}>
              <ConfigScreen
                note={
                  title === LONG_TITLE
                    ? 'Without a line limit, the title wraps to 2 lines.'
                    : undefined
                }
              />
            </SafeAreaView>
          </Tabs.Screen>
        ))}
      </Tabs.Host>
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
