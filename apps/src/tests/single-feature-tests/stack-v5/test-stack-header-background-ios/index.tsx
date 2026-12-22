import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  PlatformColor,
  ScrollView,
  StyleSheet,
  Text,
  type ColorValue,
} from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';
import LongText from '@apps/shared/LongText';
import {
  type StackHeaderConfigAppearanceIOS,
  type StackHeaderConfigProps,
  ScrollViewMarker,
} from 'react-native-screens';

const PLATFORM_COLOR = PlatformColor('systemGreenColor');

const options = <const T extends string>(...values: T[]): T[] => values;

const COLOR_OPTIONS = options(
  'default',
  'red',
  'blue',
  'translucent',
  'transparent',
  'platform',
);

type ColorOption = (typeof COLOR_OPTIONS)[number];

interface Config {
  standardBackgroundColor: ColorOption;
  scrollEdgeBackgroundColor: ColorOption;
}

const DEFAULT_CONFIG: Config = {
  standardBackgroundColor: 'default',
  scrollEdgeBackgroundColor: 'default',
};

function resolveBackgroundColor(value: ColorOption): ColorValue | undefined {
  switch (value) {
    case 'red':
      return Colors.RedLight60;
    case 'blue':
      return Colors.BlueLight60;
    case 'translucent':
      return Colors.NavyLightTransparent;
    case 'transparent':
      return 'transparent';
    case 'platform':
      return PLATFORM_COLOR;
    default:
      return undefined;
  }
}

// With `default` the appearance prop is not passed at all.
function buildAppearance(
  value: ColorOption,
): StackHeaderConfigAppearanceIOS | undefined {
  return value === 'default'
    ? undefined
    : { backgroundColor: resolveBackgroundColor(value) };
}

function buildHeaderConfig(config: Config): StackHeaderConfigProps {
  return {
    title: 'Header background',
    ios: {
      standardAppearance: buildAppearance(config.standardBackgroundColor),
      scrollEdgeAppearance: buildAppearance(config.scrollEdgeBackgroundColor),
    },
  };
}

function TestStackHeaderBackgroundIOS() {
  return (
    <StackContainer
      routeConfigs={[{ name: 'Home', element: <ConfigScreen /> }]}
    />
  );
}

function ConfigScreen() {
  const { setRouteOptions, routeKey } = useStackNavigationContext();
  const [config, setConfig] = useState<Config>(DEFAULT_CONFIG);

  const updateConfig = useCallback(
    <K extends keyof Config>(key: K, value: Config[K]) => {
      setConfig(prev => ({ ...prev, [key]: value }));
    },
    [],
  );

  const headerConfig = useMemo(() => buildHeaderConfig(config), [config]);

  useEffect(() => {
    setRouteOptions(routeKey, { headerConfig });
  }, [headerConfig, setRouteOptions, routeKey]);

  return (
    <ScrollViewMarker style={styles.scrollViewMarker}>
      <ScrollView
        testID="header-background-scrollview"
        contentInsetAdjustmentBehavior="automatic"
        style={styles.scroll}
        contentContainerStyle={styles.content}>
        <Text style={styles.heading}>backgroundColor</Text>
        <SettingsPicker<ColorOption>
          testID="standard-background-color-picker"
          label="standardAppearance"
          value={config.standardBackgroundColor}
          onValueChange={v => updateConfig('standardBackgroundColor', v)}
          items={COLOR_OPTIONS}
        />
        <SettingsPicker<ColorOption>
          testID="scroll-edge-background-color-picker"
          label="scrollEdgeAppearance"
          value={config.scrollEdgeBackgroundColor}
          onValueChange={v => updateConfig('scrollEdgeBackgroundColor', v)}
          items={COLOR_OPTIONS}
        />

        <Text style={styles.heading}>Scroll to observe color changes</Text>
        <LongText size="xl" />
        <Text testID="header-background-bottom-marker">End of content</Text>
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

export default createScenario(
  TestStackHeaderBackgroundIOS,
  scenarioDescription,
);
