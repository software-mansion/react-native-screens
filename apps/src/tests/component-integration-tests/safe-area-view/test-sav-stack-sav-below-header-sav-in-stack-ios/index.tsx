import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  type StackRouteConfig,
} from '@apps/shared/containers/stack';
import { Colors } from '@apps/shared/styling';

const ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'SafeAreaView',
    element: <SafeAreaViewScreen />,
    options: {
      headerConfig: { title: 'Safe Area View' },
    },
  },
];

function SafeAreaViewScreen() {
  return (
    <SafeAreaView
      edges={{
        top: 'additive',
        bottom: 'additive',
        start: 'additive',
        end: 'additive',
      }}>
      <View style={styles.safeArea} />
    </SafeAreaView>
  );
}

function TestSavStackSavBelowHeaderSavInStackIOS() {
  return <StackContainer routeConfigs={ROUTE_CONFIGS} />;
}

export default createScenario(
  TestSavStackSavBelowHeaderSavInStackIOS,
  scenarioDescription,
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    borderWidth: 6,
    borderColor: Colors.RedLight100,
  },
});
