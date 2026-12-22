import React, { useMemo, useState } from 'react';
import { Button, StyleSheet, Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';
import { Split } from 'react-native-screens';
import type { SplitHostPrimaryColumnBackgroundStyleIOS } from 'react-native-screens';
import type { SplitBaseConfig } from './helpers/types';
import { Colors } from '@apps/shared/styling';

const ConfigPanel = ({
  setPrimaryBgStyle,
}: {
  setPrimaryBgStyle: (
    primaryBgStyle: SplitHostPrimaryColumnBackgroundStyleIOS,
  ) => void;
}) => (
  <View style={styles.configPanel}>
    <Button title="automatic" onPress={() => setPrimaryBgStyle('automatic')} />
    <Button title="none" onPress={() => setPrimaryBgStyle('none')} />
    <Button title="sidebar" onPress={() => setPrimaryBgStyle('sidebar')} />
  </View>
);

const ItemsPanel = () => {
  const data = useMemo(
    () => Array.from({ length: 10 }, (_, i) => `Item ${i + 1}`),
    [],
  );

  return (
    <>
      {data.map((item, idx) => (
        <View key={idx} style={styles.item}>
          <Text style={styles.itemText}>{item}</Text>
        </View>
      ))}
    </>
  );
};

const SplitPrimaryBackgroundStyleApp = ({
  splitBaseConfig,
}: {
  splitBaseConfig: SplitBaseConfig;
}) => {
  const [primaryBgStyle, setPrimaryBgStyle] =
    useState<SplitHostPrimaryColumnBackgroundStyleIOS>('automatic');

  return (
    <Split.Host
      {...splitBaseConfig}
      ios={{
        ...splitBaseConfig.ios,
        primaryColumnBackgroundStyle: primaryBgStyle,
      }}>
      <Split.Column>
        <View style={styles.leftColumn} />
      </Split.Column>
      <Split.Column>
        <SafeAreaView edges={{ top: 'additive' }}>
          <ScrollView contentContainerStyle={styles.rightColumn}>
            <ConfigPanel setPrimaryBgStyle={setPrimaryBgStyle} />
            <ItemsPanel />
          </ScrollView>
        </SafeAreaView>
      </Split.Column>
    </Split.Host>
  );
};

const styles = StyleSheet.create({
  leftColumn: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  rightColumn: {
    padding: 16,
    alignItems: 'center',
  },
  configPanel: {
    marginBottom: 16,
    width: '100%',
    gap: 8,
  },
  item: {
    height: 60,
    width: '100%',
    backgroundColor: Colors.GreenLight100,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    marginBottom: 12,
  },
  itemText: {
    fontSize: 18,
  },
});

export default SplitPrimaryBackgroundStyleApp;
