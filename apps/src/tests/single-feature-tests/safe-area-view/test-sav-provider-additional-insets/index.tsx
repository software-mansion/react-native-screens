import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  type SafeAreaAdditionalInsetMode,
  type SafeAreaViewInsets,
} from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

const SAFE_AREA_PROVIDER_ID = 'safe-area-provider';

type Inset = '0' | '20' | '100';
type Direction = 'ltr' | 'rtl';

const INSETS: Inset[] = ['0', '20', '100'];

const MODES: SafeAreaAdditionalInsetMode[] = ['additive', 'maximum'];

const DIRECTIONS: Direction[] = ['ltr', 'rtl'];

const ALL_EDGES = {
  top: 'additive',
  bottom: 'additive',
  start: 'additive',
  end: 'additive',
} as const;

function TestSavProviderAdditionalInsets() {
  const [top, setTop] = useState<Inset>('0');
  const [topMode, setTopMode] =
    useState<SafeAreaAdditionalInsetMode>('additive');
  const [bottom, setBottom] = useState<Inset>('0');
  const [bottomMode, setBottomMode] =
    useState<SafeAreaAdditionalInsetMode>('additive');
  const [start, setStart] = useState<Inset>('0');
  const [startMode, setStartMode] =
    useState<SafeAreaAdditionalInsetMode>('additive');
  const [end, setEnd] = useState<Inset>('0');
  const [endMode, setEndMode] =
    useState<SafeAreaAdditionalInsetMode>('additive');
  const [direction, setDirection] = useState<Direction>('ltr');

  const [total, setTotal] = useState<SafeAreaViewInsets>();

  return (
    <SafeAreaProvider
      safeAreaProviderId={SAFE_AREA_PROVIDER_ID}
      additionalSafeAreaInsets={{
        top: Number(top),
        bottom: Number(bottom),
        start: Number(start),
        end: Number(end),
      }}
      additionalSafeAreaInsetsMode={{
        top: topMode,
        bottom: bottomMode,
        start: startMode,
        end: endMode,
      }}
      style={[styles.safeAreaProvider, { direction }]}>
      <SafeAreaView
        edges={ALL_EDGES}
        style={styles.safeAreaView}
        onInsetsChange={event => setTotal(event.nativeEvent.total)}>
        <View style={styles.content}>
          <Text style={styles.readout}>content top</Text>
          <Text style={styles.readout}>
            {total
              ? `total: top ${Math.round(total.top)} ` +
                `bottom ${Math.round(total.bottom)} ` +
                `start ${Math.round(total.start)} ` +
                `end ${Math.round(total.end)}`
              : 'total: …'}
          </Text>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.pickers}>
            <SettingsPicker<Inset>
              label="Top"
              value={top}
              onValueChange={setTop}
              items={INSETS}
              closeOnSelect
            />
            <SettingsPicker<SafeAreaAdditionalInsetMode>
              label="Top mode"
              value={topMode}
              onValueChange={setTopMode}
              items={MODES}
              closeOnSelect
            />
            <SettingsPicker<Inset>
              label="Bottom"
              value={bottom}
              onValueChange={setBottom}
              items={INSETS}
              closeOnSelect
            />
            <SettingsPicker<SafeAreaAdditionalInsetMode>
              label="Bottom mode"
              value={bottomMode}
              onValueChange={setBottomMode}
              items={MODES}
              closeOnSelect
            />
            <SettingsPicker<Inset>
              label="Start"
              value={start}
              onValueChange={setStart}
              items={INSETS}
              closeOnSelect
            />
            <SettingsPicker<SafeAreaAdditionalInsetMode>
              label="Start mode"
              value={startMode}
              onValueChange={setStartMode}
              items={MODES}
              closeOnSelect
            />
            <SettingsPicker<Inset>
              label="End"
              value={end}
              onValueChange={setEnd}
              items={INSETS}
              closeOnSelect
            />
            <SettingsPicker<SafeAreaAdditionalInsetMode>
              label="End mode"
              value={endMode}
              onValueChange={setEndMode}
              items={MODES}
              closeOnSelect
            />
            <SettingsPicker<Direction>
              label="Direction"
              value={direction}
              onValueChange={setDirection}
              items={DIRECTIONS}
              closeOnSelect
            />
          </ScrollView>
          <Text style={styles.readout}>content bottom</Text>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default createScenario(
  TestSavProviderAdditionalInsets,
  scenarioDescription,
);

const styles = StyleSheet.create({
  safeAreaProvider: {
    flex: 1,
    backgroundColor: 'white',
  },
  safeAreaView: {
    flex: 1,
    backgroundColor: Colors.YellowLight40,
  },
  content: {
    flex: 1,
    padding: 8,
    gap: 8,
    backgroundColor: 'white',
  },
  scrollView: {
    flex: 1,
  },
  pickers: {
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
