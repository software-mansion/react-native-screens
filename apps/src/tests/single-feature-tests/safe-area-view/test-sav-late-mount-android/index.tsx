import React, { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { Colors } from '@apps/shared/styling';

function Column({
  name,
  children,
}: {
  name: string;
  children?: React.ReactNode;
}) {
  const [height, setHeight] = useState<number>();
  const [content, setContent] = useState<{ y: number; height: number }>();

  const applied =
    height !== undefined && content !== undefined
      ? {
          top: Math.round(content.y),
          bottom: Math.round(height - content.y - content.height),
        }
      : undefined;

  return (
    <SafeAreaView
      edges={{ top: 'additive', bottom: 'additive' }}
      style={styles.column}
      onLayout={e => setHeight(e.nativeEvent.layout.height)}>
      <View
        style={styles.content}
        onLayout={e => setContent(e.nativeEvent.layout)}>
        <View style={styles.group}>
          <Text style={styles.readout} testID={`${name}-applied`}>
            {applied
              ? `${name}: top ${applied.top} bottom ${applied.bottom}`
              : '…'}
          </Text>
          {children}
        </View>
        <Text style={styles.readout}>{`${name} bottom`}</Text>
      </View>
    </SafeAreaView>
  );
}

function TestSavLateMountAndroid() {
  const [isSecondMounted, setIsSecondMounted] = useState(false);

  return (
    <View style={styles.container}>
      <Column name="first">
        <Button
          title={isSecondMounted ? 'Unmount the second' : 'Mount the second'}
          onPress={() => setIsSecondMounted(isMounted => !isMounted)}
        />
      </Column>
      {isSecondMounted && <Column name="second" />}
    </View>
  );
}

export default createScenario(TestSavLateMountAndroid, scenarioDescription);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  column: {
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
