import React from 'react';
import { Button, ScrollView, StyleSheet } from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainerWithDynamicRouteConfigs,
  type StackRouteConfig,
  useStackNavigationContext,
  useStackRouteConfigContext,
} from '@apps/shared/containers/stack';
import { SettingsPicker, SettingsSwitch, ThemedText } from '@apps/shared';
import { Colors } from '@apps/shared/styling';
import type {
  StackHeaderConfigProps,
  StackHeaderLargeTitleDisplayModeIOS,
} from 'react-native-screens';

const DISPLAY_MODES: StackHeaderLargeTitleDisplayModeIOS[] = [
  'always',
  'inline',
];

interface LargeTitleConfig {
  largeTitleEnabled: boolean;
  largeTitleDisplayMode: StackHeaderLargeTitleDisplayModeIOS;
  leadingItem: boolean;
}

const INITIAL_CONFIG: LargeTitleConfig = {
  largeTitleEnabled: true,
  largeTitleDisplayMode: 'always',
  leadingItem: false,
};

function buildHeaderConfig(
  title: string,
  config: LargeTitleConfig,
): StackHeaderConfigProps {
  return {
    title,
    ios: {
      largeTitleEnabled: config.largeTitleEnabled,
      largeTitleDisplayMode: config.largeTitleDisplayMode,
      leadingItems: config.leadingItem
        ? [{ type: 'button', id: 'leading', title: 'Left' }]
        : undefined,
      trailingItems: [{ type: 'button', id: 'trailing', title: 'Edit' }],
    },
  };
}

const ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'Library',
    element: <LibraryScreen />,
    options: {
      headerConfig: buildHeaderConfig('Library', INITIAL_CONFIG),
    },
  },
  {
    name: 'Details',
    element: <DetailsScreen />,
    options: {
      headerConfig: buildHeaderConfig('Details', INITIAL_CONFIG),
    },
  },
];

function TestStackHeaderLargeTitleDisplayModeIOS() {
  return <StackContainerWithDynamicRouteConfigs routeConfigs={ROUTE_CONFIGS} />;
}

function Rows() {
  return Array.from({ length: 40 }, (_, index) => (
    <ThemedText key={index} style={styles.row}>
      Row {index + 1}
    </ThemedText>
  ));
}

function LibraryScreen() {
  const { routeKey, setRouteOptions, push } = useStackNavigationContext();
  const { updateRouteConfigWithOptions } = useStackRouteConfigContext();
  const [config, setConfig] = React.useState(INITIAL_CONFIG);

  React.useLayoutEffect(() => {
    setRouteOptions(routeKey, {
      headerConfig: buildHeaderConfig('Library', config),
    });
  }, [config, setRouteOptions, routeKey]);

  // "Details" is pushed with the same large title props, without the leading item.
  React.useEffect(() => {
    updateRouteConfigWithOptions('Details', {
      headerConfig: buildHeaderConfig('Details', {
        ...config,
        leadingItem: false,
      }),
    });
  }, [config, updateRouteConfigWithOptions]);

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic">
      <SettingsSwitch
        label="largeTitleEnabled"
        value={config.largeTitleEnabled}
        onValueChange={value =>
          setConfig(prev => ({ ...prev, largeTitleEnabled: value }))
        }
      />
      <SettingsPicker<StackHeaderLargeTitleDisplayModeIOS>
        label="largeTitleDisplayMode"
        value={config.largeTitleDisplayMode}
        onValueChange={value =>
          setConfig(prev => ({ ...prev, largeTitleDisplayMode: value }))
        }
        items={DISPLAY_MODES}
      />
      <SettingsSwitch
        label="Leading item"
        value={config.leadingItem}
        onValueChange={value =>
          setConfig(prev => ({ ...prev, leadingItem: value }))
        }
      />
      <Button title="Push details" onPress={() => push('Details')} />
      <Rows />
    </ScrollView>
  );
}

function DetailsScreen() {
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic">
      <Rows />
    </ScrollView>
  );
}

export default createScenario(
  TestStackHeaderLargeTitleDisplayModeIOS,
  scenarioDescription,
);

const styles = StyleSheet.create({
  row: {
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.BlueLight40,
    backgroundColor: Colors.BlueLight100,
  },
});
