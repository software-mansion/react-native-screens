import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  type StackRouteConfig,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

type Header = 'small' | 'large' | 'hidden';

const HEADERS: Header[] = ['small', 'large', 'hidden'];

const ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'OverlayHeader',
    element: <OverlayHeaderScreen />,
    options: {
      headerConfig: {
        title: 'Overlay header',
        android: { layoutMode: 'overlay' },
      },
    },
  },
];

function OverlayHeaderScreen() {
  const { setRouteOptions, routeKey } = useStackNavigationContext();
  const [header, setHeader] = useState<Header>('small');
  const [appliedTop, setAppliedTop] = useState<number>();

  useEffect(() => {
    setRouteOptions(routeKey, {
      headerConfig: {
        title: 'Overlay header',
        isVisible: header !== 'hidden',
        android: {
          layoutMode: 'overlay',
          type: header === 'large' ? 'large' : 'small',
        },
      },
    });
  }, [header, setRouteOptions, routeKey]);

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={{ top: 'additive' }}>
        <View
          style={styles.panel}
          onLayout={e => setAppliedTop(e.nativeEvent.layout.y)}>
          <Text style={styles.readout} testID="applied-top">
            {`applied top: ${
              appliedTop === undefined ? '…' : Math.round(appliedTop)
            }`}
          </Text>
          <SettingsPicker<Header>
            label="header"
            value={header}
            onValueChange={setHeader}
            items={HEADERS}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

function TestSavStackSavBelowOverlayHeaderSavInStackAndroid() {
  return <StackContainer routeConfigs={ROUTE_CONFIGS} />;
}

export default createScenario(
  TestSavStackSavBelowOverlayHeaderSavInStackAndroid,
  scenarioDescription,
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  panel: {
    paddingVertical: 8,
    gap: 8,
    backgroundColor: Colors.YellowLight40,
  },
  readout: {
    marginHorizontal: 10,
    padding: 8,
    borderRadius: 8,
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
  },
});
