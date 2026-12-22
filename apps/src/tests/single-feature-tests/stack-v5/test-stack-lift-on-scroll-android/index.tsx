import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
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
  type StackHeaderConfigLayoutModeAndroid,
  ScrollViewMarker,
} from 'react-native-screens';
import LongText from '@apps/shared/LongText';

export type TriState = 'undefined' | 'true' | 'false';

const TRI_STATE_VALUES: TriState[] = ['undefined', 'true', 'false'];

const LAYOUT_MODES: StackHeaderConfigLayoutModeAndroid[] = [
  'inline',
  'overlay',
];

interface Config {
  enabled: boolean;
  liftsOnScroll: TriState;
  layoutMode: StackHeaderConfigLayoutModeAndroid;
  hidden: boolean;
}

const DEFAULT_CONFIG: Config = {
  enabled: true,
  liftsOnScroll: 'undefined', // -> default (true)
  layoutMode: 'inline',
  hidden: false,
};

function resolveTriState(value: TriState): boolean | undefined {
  return value === 'undefined' ? undefined : value === 'true';
}

function buildHeaderConfig(config: Config): StackHeaderConfigProps | undefined {
  if (!config.enabled) {
    return undefined;
  }

  return {
    title: 'Lift on scroll',
    isVisible: !config.hidden,
    android: {
      type: 'small',
      layoutMode: config.layoutMode,
      liftsOnScroll: resolveTriState(config.liftsOnScroll),
    },
  };
}

function TestStackLiftOnScrollAndroid() {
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
        testID="lift-on-scroll-scrollview"
        nestedScrollEnabled
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          // An overlay header covers the content, which would otherwise
          // bury the controls that switch it back.
          config.layoutMode === 'overlay' && styles.contentUnderOverlayHeader,
        ]}>
        <Text style={styles.heading}>Header config</Text>
        <SettingsSwitch
          testID="header-config-enabled-switch"
          label="headerConfig enabled (attach/detach)"
          value={config.enabled}
          onValueChange={v => updateConfig('enabled', v)}
        />
        <SettingsPicker<TriState>
          testID="liftonscroll-picker"
          label="liftsOnScroll"
          value={config.liftsOnScroll}
          onValueChange={v => updateConfig('liftsOnScroll', v)}
          items={TRI_STATE_VALUES}
        />
        <SettingsPicker<StackHeaderConfigLayoutModeAndroid>
          testID="layout-mode-picker"
          label="layoutMode"
          value={config.layoutMode}
          onValueChange={v => updateConfig('layoutMode', v)}
          items={LAYOUT_MODES}
        />
        <SettingsSwitch
          testID="hidden-switch"
          label="hidden"
          value={config.hidden}
          onValueChange={v => updateConfig('hidden', v)}
        />

        <Text style={styles.heading}>Scroll to observe lift</Text>
        <LongText size="xl" />
        {/* Bottom sentinel: lets e2e assert the content actually scrolled
            rather than inferring it from the scroll action not throwing. */}
        <Text testID="lift-on-scroll-bottom-marker">End of content</Text>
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
  // Clears a status bar plus a `small` app bar (56dp).
  contentUnderOverlayHeader: {
    paddingTop: 120,
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 4,
  },
});

export default createScenario(
  TestStackLiftOnScrollAndroid,
  scenarioDescription,
);
