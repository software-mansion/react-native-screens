import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, ScrollView, StyleSheet, Text } from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import { SettingsPicker, SettingsSwitch } from '@apps/shared';
import { Colors } from '@apps/shared/styling';
import {
  type StackHeaderConfigProps,
  type StackHeaderConfigPropsAndroid,
  ScrollViewMarker,
} from 'react-native-screens';

type TintColorOption = 'default' | 'purple' | 'red' | 'green';
type IconOption = 'default' | 'imageSource' | 'drawableResource';

const TINT_COLOR_OPTIONS: TintColorOption[] = [
  'default',
  'purple',
  'red',
  'green',
];

const ICON_OPTIONS: IconOption[] = [
  'default',
  'imageSource',
  'drawableResource',
];

interface Config {
  backButtonVisible: boolean;
  tintColorNormal: TintColorOption;
  tintColorPressed: TintColorOption;
  tintColorFocused: TintColorOption;
  icon: IconOption;
}

const DEFAULT_CONFIG: Config = {
  backButtonVisible: true,
  tintColorNormal: 'default',
  tintColorPressed: 'default',
  tintColorFocused: 'default',
  icon: 'default',
};

const ConfigContext = React.createContext<{
  config: Config;
  updateConfig: <K extends keyof Config>(key: K, value: Config[K]) => void;
}>({
  config: DEFAULT_CONFIG,
  updateConfig: () => {},
});

function resolveTintColor(
  option: TintColorOption,
): StackHeaderConfigPropsAndroid['backButtonIconTintColorNormal'] {
  switch (option) {
    case 'purple':
      return Colors.PurpleLight100;
    case 'red':
      return Colors.RedLight100;
    case 'green':
      return Colors.GreenLight100;
    default:
      return undefined;
  }
}

function resolveIcon(
  option: IconOption,
): StackHeaderConfigPropsAndroid['backButtonIcon'] {
  switch (option) {
    case 'imageSource':
      return {
        type: 'imageSource',
        imageSource: require('@assets/backButton.png'),
      };
    case 'drawableResource':
      return {
        type: 'drawableResource',
        name: 'sym_call_missed',
      };
    default:
      return undefined;
  }
}

function buildHeaderConfig(config: Config): StackHeaderConfigProps {
  return {
    title: 'Back Button Test',
    backButtonVisible: config.backButtonVisible,
    android: {
      backButtonIconTintColorNormal: resolveTintColor(config.tintColorNormal),
      backButtonIconTintColorPressed: resolveTintColor(config.tintColorPressed),
      backButtonIconTintColorFocused: resolveTintColor(config.tintColorFocused),
      backButtonIcon: resolveIcon(config.icon),
    },
  };
}

function TestStackBackButtonAndroid() {
  const [config, setConfig] = useState<Config>(DEFAULT_CONFIG);

  const updateConfig = useCallback(
    <K extends keyof Config>(key: K, value: Config[K]) => {
      setConfig(prev => ({ ...prev, [key]: value }));
    },
    [],
  );

  return (
    <ConfigContext.Provider value={{ config, updateConfig }}>
      <StackContainer
        routeConfigs={[
          {
            name: 'Root',
            element: <RootScreen />,
          },
          {
            name: 'Pushed',
            element: <PushedScreen />,
          },
        ]}
      />
    </ConfigContext.Provider>
  );
}

function ConfigControls() {
  const { config, updateConfig } = React.useContext(ConfigContext);

  return (
    <>
      <Text style={styles.heading}>Back Button</Text>
      <SettingsSwitch
        testID="back-button-hidden-switch"
        label="backButtonVisible"
        value={config.backButtonVisible}
        onValueChange={v => updateConfig('backButtonVisible', v)}
      />
      <SettingsPicker<TintColorOption>
        testID="tint-color-normal-picker"
        label="tintColorNormal"
        value={config.tintColorNormal}
        onValueChange={v => updateConfig('tintColorNormal', v)}
        items={TINT_COLOR_OPTIONS}
      />
      <SettingsPicker<TintColorOption>
        testID="tint-color-pressed-picker"
        label="tintColorPressed"
        value={config.tintColorPressed}
        onValueChange={v => updateConfig('tintColorPressed', v)}
        items={TINT_COLOR_OPTIONS}
      />
      <SettingsPicker<TintColorOption>
        testID="tint-color-focused-picker"
        label="tintColorFocused"
        value={config.tintColorFocused}
        onValueChange={v => updateConfig('tintColorFocused', v)}
        items={TINT_COLOR_OPTIONS}
      />
      <SettingsPicker<IconOption>
        testID="icon-picker"
        label="icon"
        value={config.icon}
        onValueChange={v => updateConfig('icon', v)}
        items={ICON_OPTIONS}
      />
    </>
  );
}

function useApplyHeaderConfig() {
  const { config } = React.useContext(ConfigContext);
  const { setRouteOptions, routeKey } = useStackNavigationContext();
  const headerConfig = useMemo(() => buildHeaderConfig(config), [config]);

  useEffect(() => {
    setRouteOptions(routeKey, { headerConfig });
  }, [headerConfig, setRouteOptions, routeKey]);
}

function RootScreen() {
  const { push } = useStackNavigationContext();
  useApplyHeaderConfig();

  return (
    <ScrollViewMarker style={styles.scrollViewMarker}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <ConfigControls />
        <Text style={styles.heading}>Navigation</Text>
        <Button title="Push screen" onPress={() => push('Pushed')} />
      </ScrollView>
    </ScrollViewMarker>
  );
}

function PushedScreen() {
  const { push } = useStackNavigationContext();
  useApplyHeaderConfig();

  return (
    <ScrollViewMarker style={styles.scrollViewMarker}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <ConfigControls />
        <Text style={styles.heading}>Navigation</Text>
        <Button title="Push another" onPress={() => push('Pushed')} />
      </ScrollView>
    </ScrollViewMarker>
  );
}

const styles = StyleSheet.create({
  scrollViewMarker: {
    flex: 1,
  },
  scroll: {
    backgroundColor: Colors.cardBackground,
  },
  content: {
    padding: 16,
    gap: 6,
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 4,
  },
});

export default createScenario(TestStackBackButtonAndroid, scenarioDescription);
