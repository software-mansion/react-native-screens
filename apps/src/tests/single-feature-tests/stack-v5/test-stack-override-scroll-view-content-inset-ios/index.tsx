import React, { useEffect, useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

type OverrideValue = 'default' | 'true' | 'false';
type TrueOrFalse = 'true' | 'false';

const TRUE_OR_FALSE: TrueOrFalse[] = ['true', 'false'];

const TRUE_ROUTE_NAME = 'OverrideTrue';
const FALSE_ROUTE_NAME = 'OverrideFalse';
const ROW_COUNT = 24;

function ListScreen({ override }: { override: OverrideValue }) {
  const { push, setRouteOptions, routeKey } = useStackNavigationContext();
  const [largeTitle, setLargeTitle] = useState<TrueOrFalse>('false');

  useEffect(() => {
    setRouteOptions(routeKey, {
      headerConfig: {
        title: `Override: ${override}`,
        ios: { largeTitleEnabled: largeTitle === 'true' },
      },
    });
  }, [largeTitle, override, setRouteOptions, routeKey]);

  // React Native mounts the children of a view with only a background next to
  // that view, so the screen has `collapsable={false}` to hold the scroll view.
  return (
    <View style={styles.screen} collapsable={false}>
      <ScrollView style={styles.scrollView}>
        <Text style={[styles.row, styles.edgeRow]}>first row</Text>
        <Row number={2} />
        <Row number={3} />
        <Row number={4} />
        <View style={styles.panel}>
          <SettingsPicker<TrueOrFalse>
            label="large title"
            value={largeTitle}
            onValueChange={setLargeTitle}
            items={TRUE_OR_FALSE}
            closeOnSelect
          />
          {override === 'default' ? (
            <>
              <Button
                title="Push override: true"
                onPress={() => push(TRUE_ROUTE_NAME)}
              />
              <Button
                title="Push override: false"
                onPress={() => push(FALSE_ROUTE_NAME)}
              />
            </>
          ) : null}
        </View>
        {Array.from({ length: ROW_COUNT - 5 }).map((_, index) => (
          <Row key={index} number={index + 5} />
        ))}
        <Text style={[styles.row, styles.edgeRow]}>last row</Text>
      </ScrollView>
    </View>
  );
}

function Row({ number }: { number: number }) {
  return <Text style={styles.row}>{`row ${number}`}</Text>;
}

function TestStackOverrideScrollViewContentInsetIOS() {
  return (
    <StackContainer
      routeConfigs={[
        {
          name: 'OverrideDefault',
          element: <ListScreen override="default" />,
          options: { headerConfig: { title: 'Override: default' } },
        },
        {
          name: TRUE_ROUTE_NAME,
          element: <ListScreen override="true" />,
          options: {
            headerConfig: { title: 'Override: true' },
            ios: { overrideScrollViewContentInsetAdjustmentBehavior: true },
          },
        },
        {
          name: FALSE_ROUTE_NAME,
          element: <ListScreen override="false" />,
          options: {
            headerConfig: { title: 'Override: false' },
            ios: { overrideScrollViewContentInsetAdjustmentBehavior: false },
          },
        },
      ]}
    />
  );
}

export default createScenario(
  TestStackOverrideScrollViewContentInsetIOS,
  scenarioDescription,
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.White,
  },
  scrollView: {
    flex: 1,
    backgroundColor: Colors.PurpleLight40,
  },
  panel: {
    paddingVertical: 8,
    gap: 8,
    backgroundColor: Colors.YellowLight40,
  },
  row: {
    height: 56,
    paddingHorizontal: 16,
    lineHeight: 56,
    fontSize: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.GreenLight100,
    backgroundColor: Colors.White,
  },
  edgeRow: {
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
  },
});
