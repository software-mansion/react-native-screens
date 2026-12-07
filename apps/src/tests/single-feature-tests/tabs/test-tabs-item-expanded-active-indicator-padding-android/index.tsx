import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
} from 'react-native';
import { Tabs, type TabsScreenAppearanceAndroid } from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { SettingsPicker, SettingsSwitch } from '@apps/shared';

type StartEndOption = 'default' | '0' | '4' | '32';
type TopBottomOption = 'default' | '16';

type PaddingConfig = {
  start: StartEndOption;
  end: StartEndOption;
  top: TopBottomOption;
  bottom: TopBottomOption;
  allTabs: boolean;
  smallIcons: boolean;
  labelsHidden: boolean;
  fifthTab: boolean;
};

const INITIAL_CONFIG: PaddingConfig = {
  start: 'default',
  end: 'default',
  top: 'default',
  bottom: 'default',
  allTabs: false,
  smallIcons: false,
  labelsHidden: false,
  fifthTab: false,
};

const BASE_TABS = ['Config', 'Second', 'Badge', 'Fourth'];

// A filled icon shows where the icon ends, so the space between it and the pill
// edge can be compared with the space after the label.
const FILLED_ICON = {
  type: 'imageSource',
  imageSource: require('@assets/variableIcons/icon_fill.png'),
} as const;

// The native side owns the selection after the first render.
const NAV_STATE_REQUEST = { selectedScreenKey: 'Config', baseProvenance: 0 };

function toDp<T extends string>(option: T): number | undefined {
  return option === 'default' ? undefined : Number(option);
}

function tabAppearance(
  screenKey: string,
  config: PaddingConfig,
): TabsScreenAppearanceAndroid {
  const appearance: TabsScreenAppearanceAndroid = {
    tabBarItemIconSize: config.smallIcons ? 16 : undefined,
    tabBarItemLabelVisibilityMode: config.labelsHidden
      ? 'unlabeled'
      : undefined,
  };
  if (screenKey !== 'Config' && !config.allTabs) {
    return appearance;
  }
  return {
    ...appearance,
    tabBarItemActiveIndicatorExpandedPaddingStart: toDp(config.start),
    tabBarItemActiveIndicatorExpandedPaddingEnd: toDp(config.end),
    tabBarItemActiveIndicatorExpandedPaddingTop: toDp(config.top),
    tabBarItemActiveIndicatorExpandedPaddingBottom: toDp(config.bottom),
  };
}

function PaddingInfo({
  screenKey,
  config,
}: {
  screenKey: string;
  config: PaddingConfig;
}) {
  const { width } = useWindowDimensions();
  const appearance = tabAppearance(screenKey, config);
  const format = (value: number | undefined) =>
    value === undefined ? 'default' : String(value);

  return (
    <>
      <Text style={styles.label}>Window width: {Math.round(width)}dp</Text>
      <Text style={styles.text}>
        This tab's padding (start, end, top, bottom):{' '}
        {[
          appearance.tabBarItemActiveIndicatorExpandedPaddingStart,
          appearance.tabBarItemActiveIndicatorExpandedPaddingEnd,
          appearance.tabBarItemActiveIndicatorExpandedPaddingTop,
          appearance.tabBarItemActiveIndicatorExpandedPaddingBottom,
        ]
          .map(format)
          .join(', ')}
      </Text>
    </>
  );
}

function TestTabsItemExpandedActiveIndicatorPadding() {
  const [config, setConfig] = React.useState<PaddingConfig>(INITIAL_CONFIG);
  const update = (change: Partial<PaddingConfig>) =>
    setConfig(prev => ({ ...prev, ...change }));

  const tabs = config.fifthTab ? [...BASE_TABS, 'Fifth'] : BASE_TABS;

  return (
    <Tabs.Host navStateRequest={NAV_STATE_REQUEST}>
      {tabs.map(screenKey => (
        <Tabs.Screen
          key={screenKey}
          screenKey={screenKey}
          title={screenKey}
          badgeValue={screenKey === 'Badge' ? '3' : undefined}
          android={{
            icon: FILLED_ICON,
            standardAppearance: tabAppearance(screenKey, config),
          }}>
          <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.content}>
            <PaddingInfo screenKey={screenKey} config={config} />
            {screenKey === 'Config' && (
              <>
                <SettingsPicker<StartEndOption>
                  label="tabBarItemActiveIndicatorExpandedPaddingStart"
                  value={config.start}
                  onValueChange={start => update({ start })}
                  items={['default', '0', '4', '32']}
                />
                <SettingsPicker<StartEndOption>
                  label="tabBarItemActiveIndicatorExpandedPaddingEnd"
                  value={config.end}
                  onValueChange={end => update({ end })}
                  items={['default', '0', '4', '32']}
                />
                <SettingsPicker<TopBottomOption>
                  label="tabBarItemActiveIndicatorExpandedPaddingTop"
                  value={config.top}
                  onValueChange={top => update({ top })}
                  items={['default', '16']}
                />
                <SettingsPicker<TopBottomOption>
                  label="tabBarItemActiveIndicatorExpandedPaddingBottom"
                  value={config.bottom}
                  onValueChange={bottom => update({ bottom })}
                  items={['default', '16']}
                />
                <SettingsSwitch
                  label="apply to all tabs"
                  value={config.allTabs}
                  onValueChange={allTabs => update({ allTabs })}
                />
                <SettingsSwitch
                  label="16dp icons on all tabs"
                  value={config.smallIcons}
                  onValueChange={smallIcons => update({ smallIcons })}
                />
                <SettingsSwitch
                  label="hide labels"
                  value={config.labelsHidden}
                  onValueChange={labelsHidden => update({ labelsHidden })}
                />
                <SettingsSwitch
                  label="fifth tab"
                  value={config.fifthTab}
                  onValueChange={fifthTab => update({ fifthTab })}
                />
              </>
            )}
          </ScrollView>
        </Tabs.Screen>
      ))}
    </Tabs.Host>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 240,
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
  TestTabsItemExpandedActiveIndicatorPadding,
  scenarioDescription,
);
