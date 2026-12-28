import React, { type ReactElement, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  SafeAreaView,
  type SafeAreaViewProps,
} from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  type StackRouteConfig,
} from '@apps/shared/containers/stack';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

type SelectedEdges = 'none' | 'top' | 'top and bottom';

const SELECTED_EDGES: SelectedEdges[] = ['none', 'top', 'top and bottom'];

const EDGES: Record<SelectedEdges, SafeAreaViewProps['edges']> = {
  none: undefined,
  top: { top: 'additive' },
  'top and bottom': { top: 'additive', bottom: 'additive' },
};

const MIDDLE_ROW_COUNT = 24;

const ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'List',
    element: <ListScreen />,
    options: {
      headerConfig: {
        title: 'List',
        android: { layoutMode: 'overlay' },
      },
    },
  },
];

function ListScreen() {
  const [edgesAbove, setEdgesAbove] = useState<SelectedEdges>('none');
  const [edgesInside, setEdgesInside] = useState<SelectedEdges>('none');

  return (
    <View style={styles.screen} collapsable={false}>
      {wrapInSafeAreaView(
        edgesAbove,
        <ScrollView
          style={styles.scrollView}
          contentInsetAdjustmentBehavior="automatic">
          {wrapInSafeAreaView(
            edgesInside,
            <>
              <Text style={[styles.row, styles.edgeRow]}>first row</Text>
              <View style={styles.panel}>
                <SettingsPicker<SelectedEdges>
                  label="above the list"
                  value={edgesAbove}
                  onValueChange={setEdgesAbove}
                  items={SELECTED_EDGES}
                  closeOnSelect
                />
                <SettingsPicker<SelectedEdges>
                  label="inside the list"
                  value={edgesInside}
                  onValueChange={setEdgesInside}
                  items={SELECTED_EDGES}
                  closeOnSelect
                />
              </View>
              {Array.from({ length: MIDDLE_ROW_COUNT }).map((_, index) => (
                <Text key={index} style={styles.row}>{`row ${index + 2}`}</Text>
              ))}
              <Text style={[styles.row, styles.edgeRow]}>last row</Text>
            </>,
          )}
        </ScrollView>,
      )}
    </View>
  );
}

function wrapInSafeAreaView(edges: SelectedEdges, element: ReactElement) {
  if (edges === 'none') {
    return element;
  }
  return (
    <SafeAreaView edges={EDGES[edges]} style={styles.safeAreaView}>
      {element}
    </SafeAreaView>
  );
}

function TestSavStackSavWithScrollViewSavInStack() {
  return <StackContainer routeConfigs={ROUTE_CONFIGS} />;
}

export default createScenario(
  TestSavStackSavWithScrollViewSavInStack,
  scenarioDescription,
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.White,
  },
  safeAreaView: {
    backgroundColor: Colors.RedLight40,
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
