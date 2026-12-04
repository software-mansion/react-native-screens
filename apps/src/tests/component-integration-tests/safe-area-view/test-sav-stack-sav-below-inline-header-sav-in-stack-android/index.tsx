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

const SPACE_BELOW_THE_BAR = 40;

const LARGE_HEADER_ROUTE_NAME = 'LargeHeader';

const ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'SmallHeader',
    element: <HeaderScreen pushedRouteName={LARGE_HEADER_ROUTE_NAME} />,
    options: {
      headerConfig: { title: 'Small header' },
    },
  },
  {
    name: LARGE_HEADER_ROUTE_NAME,
    element: <HeaderScreen />,
    options: {
      headerConfig: { title: 'Large header', android: { type: 'large' } },
    },
  },
];

function HeaderScreen({ pushedRouteName }: { pushedRouteName?: string }) {
  const { push } = useStackNavigationContext();
  const [content, setContent] = useState<Content>('static');
  const [spaceBelow, setSpaceBelow] = useState(0);
  const [appliedTop, setAppliedTop] = useState<number>();
  const [bottomSafeAreaHeight, setBottomSafeAreaHeight] = useState<number>();
  const [bottomBarHeight, setBottomBarHeight] = useState<number>();

  const appliedBottom =
    bottomSafeAreaHeight === undefined || bottomBarHeight === undefined
      ? undefined
      : bottomSafeAreaHeight - bottomBarHeight;

  return (
    <View style={styles.screen}>
      {content === 'list' && (
        <ScrollViewMarker style={styles.list}>
          <ScrollView nestedScrollEnabled>
            {Array.from({ length: 100 }, (_, index) => (
              <ThemedText key={index} style={styles.row}>
                Row {index}
              </ThemedText>
            ))}
          </ScrollView>
        </ScrollViewMarker>
      )}
      <SafeAreaView edges={{ top: 'additive' }} style={styles.topSafeArea}>
        <View
          style={styles.panel}
          onLayout={e => setAppliedTop(e.nativeEvent.layout.y)}>
          <Text style={styles.readout} testID="applied-top">
            {`applied top: ${formatInset(appliedTop)}`}
          </Text>
          <Text style={styles.readout} testID="applied-bottom">
            {`applied bottom: ${formatInset(appliedBottom)}`}
          </Text>
          <SettingsPicker<Content>
            label="content"
            value={content}
            onValueChange={setContent}
            items={CONTENTS}
          />
          <Button
            title={`Space below the bar: ${spaceBelow}`}
            onPress={() =>
              setSpaceBelow(current =>
                current === 0 ? SPACE_BELOW_THE_BAR : 0,
              )
            }
          />
          {pushedRouteName !== undefined && (
            <Button
              title="Push the large header screen"
              onPress={() => push(pushedRouteName)}
            />
          )}
        </View>
      </SafeAreaView>
      <SafeAreaView
        edges={{ bottom: 'additive' }}
        style={[styles.bottomSafeArea, { bottom: spaceBelow }]}
        onLayout={e => setBottomSafeAreaHeight(e.nativeEvent.layout.height)}>
        <Text
          style={styles.bottomBar}
          testID="bottom-bar"
          onLayout={e => setBottomBarHeight(e.nativeEvent.layout.height)}>
          bottom bar
        </Text>
      </SafeAreaView>
    </View>
  );
}

function formatInset(inset: number | undefined) {
  return inset === undefined ? '…' : Math.round(inset);
}

function TestSavStackSavBelowInlineHeaderSavInStackAndroid() {
  return <StackContainer routeConfigs={ROUTE_CONFIGS} />;
}

export default createScenario(
  TestSavStackSavBelowInlineHeaderSavInStackAndroid,
  scenarioDescription,
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'white',
  },
  list: {
    flex: 1,
  },
  // Both float over the list, so the list stays the first child of the screen.
  topSafeArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  bottomSafeArea: {
    position: 'absolute',
    bottom: 0,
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
  bottomBar: {
    padding: 12,
    textAlign: 'center',
    fontWeight: '600',
    backgroundColor: Colors.BlueLight40,
  },
  row: {
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.BlueLight40,
    backgroundColor: Colors.BlueLight100,
  },
});
