import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  SafeAreaView,
  type SafeAreaViewInsets,
} from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

type OffOrOn = 'off' | 'on';

const OFF_OR_ON: OffOrOn[] = ['off', 'on'];

type Edges = 'all' | 'off';

const EDGES: Edges[] = ['all', 'off'];

type SpaceAbove = '0' | '200';

const SPACES_ABOVE: SpaceAbove[] = ['0', '200'];

const ALL_EDGES = {
  top: 'additive',
  bottom: 'additive',
  start: 'additive',
  end: 'additive',
} as const;

function TestSavOnInsetsChange() {
  const [handler, setHandler] = useState<OffOrOn>('on');
  const [edges, setEdges] = useState<Edges>('all');
  const [spaceAbove, setSpaceAbove] = useState<SpaceAbove>('0');

  const [eventCount, setEventCount] = useState(0);
  const [total, setTotal] = useState<SafeAreaViewInsets>();

  return (
    <View style={styles.container}>
      <View style={{ height: Number(spaceAbove) }} />
      <SafeAreaView
        edges={edges === 'all' ? ALL_EDGES : undefined}
        style={styles.safeAreaView}
        onInsetsChange={
          handler === 'on'
            ? event => {
                setTotal(event.nativeEvent.total);
                setEventCount(count => count + 1);
              }
            : undefined
        }>
        <View style={styles.content}>
          <Text style={styles.readout}>content top</Text>
          <View style={styles.group}>
            <Text style={styles.readout}>{`events: ${eventCount}`}</Text>
            <Text style={styles.readout}>
              {total
                ? `total: top ${Math.round(total.top)} ` +
                  `bottom ${Math.round(total.bottom)} ` +
                  `start ${Math.round(total.start)} ` +
                  `end ${Math.round(total.end)}`
                : 'total: …'}
            </Text>
            <SettingsPicker<OffOrOn>
              label="Handler"
              value={handler}
              onValueChange={setHandler}
              items={OFF_OR_ON}
              closeOnSelect
            />
            <SettingsPicker<Edges>
              label="Edges"
              value={edges}
              onValueChange={setEdges}
              items={EDGES}
              closeOnSelect
            />
            <SettingsPicker<SpaceAbove>
              label="Space above"
              value={spaceAbove}
              onValueChange={setSpaceAbove}
              items={SPACES_ABOVE}
              closeOnSelect
            />
          </View>
          <Text style={styles.readout}>content bottom</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

export default createScenario(TestSavOnInsetsChange, scenarioDescription);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.BlueLight40,
  },
  safeAreaView: {
    flex: 1,
    backgroundColor: Colors.YellowLight40,
  },
  content: {
    flex: 1,
    padding: 8,
    justifyContent: 'space-between',
    backgroundColor: 'white',
  },
  group: {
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
