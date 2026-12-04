import React, { useEffect, useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScrollViewMarker } from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  type StackRouteConfig,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

type List = 'first child' | 'marked' | 'late';
type Placement = 'inline' | 'overlay';
type Header = 'small' | 'large' | 'hidden';
type TrueOrFalse = 'true' | 'false';

const PLACEMENTS: Placement[] = ['inline', 'overlay'];
const HEADERS: Header[] = ['small', 'large', 'hidden'];
const TRUE_OR_FALSE: TrueOrFalse[] = ['true', 'false'];

const MARKED_LIST_ROUTE_NAME = 'MarkedList';
const LATE_LIST_ROUTE_NAME = 'LateList';
const LATE_LIST_DELAY_MS = 2000;
const MIDDLE_ROW_COUNT = 24;

function routeConfig(name: string, list: List): StackRouteConfig {
  return {
    name,
    element: <ListScreen list={list} />,
    options: {
      headerConfig: {
        title: `List: ${list}`,
        android: { placement: 'overlay' },
      },
    },
  };
}

const ROUTE_CONFIGS: StackRouteConfig[] = [
  routeConfig('FirstChildList', 'first child'),
  routeConfig(MARKED_LIST_ROUTE_NAME, 'marked'),
  routeConfig(LATE_LIST_ROUTE_NAME, 'late'),
];

function ListScreen({ list }: { list: List }) {
  const { push, setRouteOptions, routeKey } = useStackNavigationContext();
  const [placement, setPlacement] = useState<Placement>('overlay');
  const [header, setHeader] = useState<Header>('small');
  const [adjustsInsets, setAdjustsInsets] = useState<TrueOrFalse>('true');
  const [isListMounted, setIsListMounted] = useState(list !== 'late');

  useEffect(() => {
    setRouteOptions(routeKey, {
      automaticallyAdjustsContentScrollViewInsets: adjustsInsets === 'true',
      headerConfig: {
        title: `List: ${list}`,
        hidden: header === 'hidden',
        android: {
          placement,
          type: header === 'large' ? 'large' : 'small',
        },
      },
    });
  }, [adjustsInsets, placement, header, list, setRouteOptions, routeKey]);

  useEffect(() => {
    if (isListMounted) {
      return;
    }
    const timeout = setTimeout(
      () => setIsListMounted(true),
      LATE_LIST_DELAY_MS,
    );
    return () => clearTimeout(timeout);
  }, [isListMounted]);

  const scrollView = isListMounted ? (
    <ScrollView style={styles.scrollView} nestedScrollEnabled>
      <Text style={[styles.row, styles.edgeRow]}>first row</Text>
      <View style={styles.panel}>
        <SettingsPicker<Placement>
          label="placement"
          value={placement}
          onValueChange={setPlacement}
          items={PLACEMENTS}
          closeOnSelect
        />
        <SettingsPicker<Header>
          label="header"
          value={header}
          onValueChange={setHeader}
          items={HEADERS}
          closeOnSelect
        />
        <SettingsPicker<TrueOrFalse>
          label="adjusts insets"
          value={adjustsInsets}
          onValueChange={setAdjustsInsets}
          items={TRUE_OR_FALSE}
          closeOnSelect
        />
        {list === 'first child' ? (
          <>
            <Button
              title="Push the marked list"
              onPress={() => push(MARKED_LIST_ROUTE_NAME)}
            />
            <Button
              title="Push the late list"
              onPress={() => push(LATE_LIST_ROUTE_NAME)}
            />
          </>
        ) : null}
      </View>
      {Array.from({ length: MIDDLE_ROW_COUNT }).map((_, index) => (
        <Text key={index} style={styles.row}>{`row ${index + 2}`}</Text>
      ))}
      <Text style={[styles.row, styles.edgeRow]}>last row</Text>
    </ScrollView>
  ) : null;

  // React Native mounts the children of a view with only a background next to
  // that view, so the screen has `collapsable={false}` to hold the scroll view.
  return (
    <View style={styles.screen} collapsable={false}>
      {list === 'marked' ? (
        <>
          {/* The scroll view is not on the path of first descendants. */}
          <View collapsable={false} />
          <ScrollViewMarker style={styles.fill}>{scrollView}</ScrollViewMarker>
        </>
      ) : (
        scrollView
      )}
    </View>
  );
}

function TestStackContentScrollViewInsetsAndroid() {
  return <StackContainer routeConfigs={ROUTE_CONFIGS} />;
}

export default createScenario(
  TestStackContentScrollViewInsetsAndroid,
  scenarioDescription,
);

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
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
    textAlignVertical: 'center',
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
