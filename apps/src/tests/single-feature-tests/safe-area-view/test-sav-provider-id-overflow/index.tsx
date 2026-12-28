import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  useStackNavigationContext,
  type StackRouteConfig,
} from '@apps/shared/containers/stack';
import {
  DEFAULT_TAB_ROUTE_OPTIONS,
  TabsContainer,
  type TabRouteConfig,
} from '@apps/shared/containers/tabs';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

const SAFE_AREA_PROVIDER_ID = 'safe-area-provider';

// The distance from the top of the screen to the provider.
const SPACE_ABOVE_PROVIDER = 10;

// The top margin of a tested view in the provider. Below 0 the view sticks
// out above the provider.
const SHIFTS = [0, 10, -10];

type ShownOrHidden = 'shown' | 'hidden';

const SHOWN_OR_HIDDEN: ShownOrHidden[] = ['shown', 'hidden'];

function TestedView({
  shift,
  onTop,
}: {
  shift: number;
  onTop: (shift: number, top: number) => void;
}) {
  return (
    <SafeAreaView
      providerId={SAFE_AREA_PROVIDER_ID}
      edges={{ top: 'additive' }}
      style={[styles.safeAreaView, { marginTop: shift }]}>
      <View
        style={styles.content}
        onLayout={e => onTop(shift, Math.round(e.nativeEvent.layout.y))}>
        <Text style={styles.label}>{`shift ${shift}`}</Text>
      </View>
    </SafeAreaView>
  );
}

function OverflowScreen() {
  const { setRouteOptions, routeKey } = useStackNavigationContext();

  const [header, setHeader] = useState<ShownOrHidden>('shown');
  const [tops, setTops] = useState<Record<number, number>>({});

  useEffect(() => {
    setRouteOptions(routeKey, {
      headerConfig: {
        title: 'Stack header',
        hidden: header === 'hidden',
        android: { layoutMode: 'overlay', backgroundColor: 'transparent' },
      },
    });
  }, [header, setRouteOptions, routeKey]);

  const onTop = useCallback((shift: number, top: number) => {
    setTops(previous =>
      previous[shift] === top ? previous : { ...previous, [shift]: top },
    );
  }, []);

  return (
    // Not collapsable: the tested views are then drawn above the provider too.
    <View style={styles.screen} collapsable={false}>
      <View style={styles.spaceAboveProvider} />
      <SafeAreaProvider
        safeAreaProviderId={SAFE_AREA_PROVIDER_ID}
        style={styles.safeAreaProvider}>
        {SHIFTS.map(shift => (
          <TestedView key={shift} shift={shift} onTop={onTop} />
        ))}
      </SafeAreaProvider>
      <SafeAreaView edges={{ bottom: 'additive' }} style={styles.controls}>
        {SHIFTS.map(shift => (
          <Text key={shift} style={styles.readout}>
            {`shift ${shift}: top ${tops[shift] ?? '…'}`}
          </Text>
        ))}
        <SettingsPicker<ShownOrHidden>
          label="Header"
          value={header}
          onValueChange={setHeader}
          items={SHOWN_OR_HIDDEN}
          closeOnSelect
        />
      </SafeAreaView>
    </View>
  );
}

const STACK_ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'Overflow',
    element: <OverflowScreen />,
    options: {
      headerConfig: {
        title: 'Stack header',
        android: { layoutMode: 'overlay', backgroundColor: 'transparent' },
      },
    },
  },
];

const TAB_ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Tab',
    element: <StackContainer routeConfigs={STACK_ROUTE_CONFIGS} />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Tab',
    },
  },
];

function TestSavProviderIdOverflow() {
  return <TabsContainer routeConfigs={TAB_ROUTE_CONFIGS} />;
}

export default createScenario(TestSavProviderIdOverflow, scenarioDescription);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'white',
  },
  spaceAboveProvider: {
    height: SPACE_ABOVE_PROVIDER,
  },
  safeAreaProvider: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: Colors.BlueLight40,
  },
  safeAreaView: {
    flex: 1,
    height: 240,
    backgroundColor: Colors.YellowLight40,
  },
  content: {
    flex: 1,
    backgroundColor: 'white',
  },
  label: {
    padding: 4,
    fontSize: 12,
  },
  controls: {
    flex: 0,
    padding: 8,
    gap: 8,
  },
  readout: {
    padding: 8,
    borderRadius: 8,
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
  },
});
