import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Split } from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { StackContainer } from '@apps/shared/containers/stack';
import PressableWithFeedback from '@apps/shared/PressableWithFeedback';
import { Colors } from '@apps/shared/styling';

// The header item is hit also to the left of it and below it. Below it the
// hit slop reaches out of the navigation bar.
const HIT_SLOP = { left: 80, bottom: 60 };

function TestSplitStackHeaderItemHitSlop() {
  return (
    <Split.Host ios={{ preferredDisplayMode: 'oneBesideSecondary' }}>
      <Split.Column ios={{ disablesStackIntegration: true }}>
        <ColumnStack name="Nested" color={Colors.RedLight40} />
      </Split.Column>
      <Split.Column>
        <ColumnStack name="Integrated" color={Colors.GreenLight100} />
      </Split.Column>
    </Split.Host>
  );
}

function ColumnStack({ name, color }: { name: string; color: string }) {
  return (
    <StackContainer
      routeConfigs={[
        {
          name,
          element: <View style={[styles.screen, { backgroundColor: color }]} />,
          options: {
            headerConfig: {
              title: name,
              ios: {
                trailingItems: [
                  {
                    type: 'custom',
                    id: 'item',
                    render: () => <HeaderItem />,
                  },
                ],
              },
            },
          },
        },
      ]}
    />
  );
}

function HeaderItem() {
  const [presses, setPresses] = React.useState(0);

  return (
    <PressableWithFeedback
      hitSlop={HIT_SLOP}
      style={styles.item}
      onPress={() => setPresses(value => value + 1)}>
      <Text style={styles.presses}>{presses}</Text>
    </PressableWithFeedback>
  );
}

const styles = StyleSheet.create({
  item: {
    width: 44,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presses: {
    fontSize: 16,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  screen: {
    flex: 1,
  },
});

export default createScenario(
  TestSplitStackHeaderItemHitSlop,
  scenarioDescription,
);
