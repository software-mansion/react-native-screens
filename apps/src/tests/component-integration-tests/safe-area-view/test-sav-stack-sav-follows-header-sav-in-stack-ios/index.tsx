import React, { useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScrollViewMarker } from 'react-native-screens';
import { SafeAreaView } from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  type StackRouteConfig,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import { SettingsPicker, ThemedText } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

type Content = 'static' | 'list';

const CONTENTS: Content[] = ['static', 'list'];

const LARGE_TITLE_ROUTE_NAME = 'LargeTitle';

const ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'SmallHeader',
    element: <HeaderScreen pushedRouteName={LARGE_TITLE_ROUTE_NAME} />,
    options: {
      headerConfig: { title: 'Small header' },
    },
  },
  {
    name: LARGE_TITLE_ROUTE_NAME,
    element: <HeaderScreen />,
    options: {
      headerConfig: { title: 'Large title', ios: { largeTitleEnabled: true } },
    },
  },
];

function HeaderScreen({ pushedRouteName }: { pushedRouteName?: string }) {
  const { push } = useStackNavigationContext();
  const [content, setContent] = useState<Content>('static');
  const [appliedTop, setAppliedTop] = useState<number>();

  return (
    <View style={styles.screen}>
      {content === 'list' && (
        <ScrollViewMarker style={styles.list}>
          <ScrollView contentInsetAdjustmentBehavior="automatic">
            {Array.from({ length: 100 }, (_, index) => (
              <ThemedText key={index} style={styles.row}>
                Row {index}
              </ThemedText>
            ))}
          </ScrollView>
        </ScrollViewMarker>
      )}
      <SafeAreaView edges={{ top: 'additive' }} style={styles.safeArea}>
        <View
          style={styles.panel}
          onLayout={e => setAppliedTop(e.nativeEvent.layout.y)}>
          <Text style={styles.readout} testID="applied-top">
            {`applied top: ${
              appliedTop === undefined ? '…' : Math.round(appliedTop)
            }`}
          </Text>
          <SettingsPicker<Content>
            label="content"
            value={content}
            onValueChange={setContent}
            items={CONTENTS}
          />
          {pushedRouteName !== undefined && (
            <Button
              title="Push the large title screen"
              onPress={() => push(pushedRouteName)}
            />
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

function TestSavStackSavFollowsHeaderSavInStackIOS() {
  return <StackContainer routeConfigs={ROUTE_CONFIGS} />;
}

export default createScenario(
  TestSavStackSavFollowsHeaderSavInStackIOS,
  scenarioDescription,
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  // Floats over the list, so the list stays the first child of the screen.
  safeArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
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
  row: {
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.BlueLight40,
    backgroundColor: Colors.BlueLight100,
  },
});
