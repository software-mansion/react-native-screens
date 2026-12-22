import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';
import type {
  StackHeaderConfigProps,
  StackHeaderConfigTypeAndroid,
} from 'react-native-screens';

type TriState = 'undefined' | 'true' | 'false';

const TRI_STATE_VALUES: TriState[] = ['undefined', 'true', 'false'];

const HEADER_TYPES: StackHeaderConfigTypeAndroid[] = [
  'small',
  'medium',
  'large',
];

interface Config {
  toolbarClipsSubviews: TriState;
  type: StackHeaderConfigTypeAndroid;
}

const DEFAULT_CONFIG: Config = {
  toolbarClipsSubviews: 'undefined',
  type: 'small',
};

function resolveTriState(value: TriState): boolean | undefined {
  return value === 'undefined' ? undefined : value === 'true';
}

function BadgedItem({ badgeSide }: { badgeSide: 'start' | 'end' }) {
  return (
    <View style={styles.item}>
      <View
        style={[
          styles.badge,
          badgeSide === 'start' ? styles.badgeStart : styles.badgeEnd,
        ]}
      />
    </View>
  );
}

function buildHeaderConfig(config: Config): StackHeaderConfigProps {
  return {
    title: 'Clipping',
    android: {
      type: config.type,
      toolbarClipsSubviews: resolveTriState(config.toolbarClipsSubviews),
      leadingSubview: { render: () => <BadgedItem badgeSide="end" /> },
      // Only the small header supports a center subview.
      centerSubview:
        config.type === 'small'
          ? { render: () => <BadgedItem badgeSide="end" /> }
          : undefined,
      // The trailing subview sits at the screen edge, so its badge goes on the
      // start side to stay on screen.
      trailingSubview: { render: () => <BadgedItem badgeSide="start" /> },
    },
  };
}

function TestStackHeaderToolbarClipsSubviewsAndroid() {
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
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <SettingsPicker<TriState>
        testID="toolbar-clips-subviews-picker"
        label="toolbarClipsSubviews"
        value={config.toolbarClipsSubviews}
        onValueChange={v => updateConfig('toolbarClipsSubviews', v)}
        items={TRI_STATE_VALUES}
      />
      <SettingsPicker<StackHeaderConfigTypeAndroid>
        testID="header-type-picker"
        label="type"
        value={config.type}
        onValueChange={v => updateConfig('type', v)}
        items={HEADER_TYPES}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    backgroundColor: Colors.cardBackground,
  },
  content: {
    padding: 16,
    gap: 6,
  },
  item: {
    width: 24,
    height: 24,
    backgroundColor: Colors.BlueLight100,
  },
  badge: {
    position: 'absolute',
    top: -6,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.RedLight100,
  },
  badgeStart: {
    start: -6,
  },
  badgeEnd: {
    end: -6,
  },
});

export default createScenario(
  TestStackHeaderToolbarClipsSubviewsAndroid,
  scenarioDescription,
);
