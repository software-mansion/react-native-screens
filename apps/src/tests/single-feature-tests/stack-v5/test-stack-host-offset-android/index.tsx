import React, { createContext, useContext, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  type StackRouteConfig,
} from '@apps/shared/containers/stack';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

type Offset = 'none' | 'top' | 'start';

const OFFSETS: Offset[] = ['none', 'top', 'start'];

const OffsetContext = createContext<{
  offset: Offset;
  setOffset: (offset: Offset) => void;
}>({ offset: 'none', setOffset: () => {} });

const ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'Home',
    element: <HomeScreen />,
    options: { headerConfig: { title: 'Home' } },
  },
];

function HomeScreen() {
  const { offset, setOffset } = useContext(OffsetContext);

  return (
    <View style={styles.screen}>
      <SettingsPicker<Offset>
        label="offset"
        value={offset}
        onValueChange={setOffset}
        items={OFFSETS}
      />
      <Text style={styles.anchor} testID="bottom-end-anchor">
        bottom end anchor
      </Text>
    </View>
  );
}

function TestStackHostOffsetAndroid() {
  const [offset, setOffset] = useState<Offset>('none');

  return (
    <OffsetContext.Provider value={{ offset, setOffset }}>
      <View style={[styles.container, offset === 'start' && styles.row]}>
        {offset === 'top' && (
          <View style={styles.banner}>
            <Text style={styles.label}>banner</Text>
          </View>
        )}
        {offset === 'start' && <View style={styles.column} />}
        <View style={styles.stack}>
          <StackContainer routeConfigs={ROUTE_CONFIGS} />
        </View>
      </View>
    </OffsetContext.Provider>
  );
}

export default createScenario(TestStackHostOffsetAndroid, scenarioDescription);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.RedLight100,
  },
  row: {
    flexDirection: 'row',
  },
  banner: {
    height: 120,
    justifyContent: 'flex-end',
    backgroundColor: Colors.BlueLight40,
  },
  column: {
    width: 60,
    backgroundColor: Colors.BlueLight40,
  },
  label: {
    padding: 8,
    fontSize: 14,
    fontWeight: '600',
  },
  stack: {
    flex: 1,
  },
  screen: {
    flex: 1,
    paddingVertical: 8,
    justifyContent: 'space-between',
    backgroundColor: 'white',
  },
  anchor: {
    marginBottom: 64,
    padding: 8,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
    backgroundColor: Colors.GreenLight40,
  },
});
