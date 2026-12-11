import React, { createContext, useContext, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  type StackRouteConfig,
} from '@apps/shared/containers/stack';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

type LayoutMode = 'inline' | 'overlay';
type NoOrYes = 'no' | 'yes';

const LAYOUT_MODES: LayoutMode[] = ['inline', 'overlay'];
const NO_OR_YES: NoOrYes[] = ['no', 'yes'];

type Nesting = {
  outerHeader: LayoutMode;
  innerHeader: LayoutMode;
  safeAreaViewBetween: NoOrYes;
};

const NestingContext = createContext<{
  nesting: Nesting;
  setNesting: (nesting: Nesting) => void;
}>({
  nesting: {
    outerHeader: 'inline',
    innerHeader: 'inline',
    safeAreaViewBetween: 'no',
  },
  setNesting: () => {},
});

function routeConfigsWithHeader(
  title: string,
  layoutMode: LayoutMode,
  element: React.ReactElement,
): StackRouteConfig[] {
  return [
    {
      name: title,
      element,
      options: { headerConfig: { title, android: { layoutMode } } },
    },
  ];
}

function OuterScreen() {
  const { nesting } = useContext(NestingContext);
  const routeConfigs = useMemo(
    () =>
      routeConfigsWithHeader(
        'Inner header',
        nesting.innerHeader,
        <InnerScreen />,
      ),
    [nesting.innerHeader],
  );
  const innerStack = <StackContainer routeConfigs={routeConfigs} />;

  return nesting.safeAreaViewBetween === 'yes' ? (
    <SafeAreaView edges={{ top: 'additive' }} style={styles.fill}>
      {innerStack}
    </SafeAreaView>
  ) : (
    innerStack
  );
}

function InnerScreen() {
  const { nesting, setNesting } = useContext(NestingContext);
  const [appliedTop, setAppliedTop] = useState<number>();

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={{ top: 'additive' }}>
        <View
          style={styles.panel}
          onLayout={e => setAppliedTop(e.nativeEvent.layout.y)}>
          <Text style={styles.readout} testID="applied-top">
            {`applied top: ${
              appliedTop === undefined ? '…' : Math.round(appliedTop)
            }`}
          </Text>
          <SettingsPicker<LayoutMode>
            label="outer header"
            value={nesting.outerHeader}
            onValueChange={outerHeader =>
              setNesting({ ...nesting, outerHeader })
            }
            items={LAYOUT_MODES}
          />
          <SettingsPicker<LayoutMode>
            label="inner header"
            value={nesting.innerHeader}
            onValueChange={innerHeader =>
              setNesting({ ...nesting, innerHeader })
            }
            items={LAYOUT_MODES}
          />
          <SettingsPicker<NoOrYes>
            label="SafeAreaView between"
            value={nesting.safeAreaViewBetween}
            onValueChange={safeAreaViewBetween =>
              setNesting({ ...nesting, safeAreaViewBetween })
            }
            items={NO_OR_YES}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

function TestSavStackSavInNestedStackSavInStackAndroid() {
  const [nesting, setNesting] = useState<Nesting>({
    outerHeader: 'inline',
    innerHeader: 'inline',
    safeAreaViewBetween: 'no',
  });
  const routeConfigs = useMemo(
    () =>
      routeConfigsWithHeader(
        'Outer header',
        nesting.outerHeader,
        <OuterScreen />,
      ),
    [nesting.outerHeader],
  );

  return (
    <NestingContext.Provider value={{ nesting, setNesting }}>
      {/* A new key builds both stacks again. */}
      <StackContainer
        key={`${nesting.outerHeader}-${nesting.innerHeader}-${nesting.safeAreaViewBetween}`}
        routeConfigs={routeConfigs}
      />
    </NestingContext.Provider>
  );
}

export default createScenario(
  TestSavStackSavInNestedStackSavInStackAndroid,
  scenarioDescription,
);

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: 'white',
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
});
