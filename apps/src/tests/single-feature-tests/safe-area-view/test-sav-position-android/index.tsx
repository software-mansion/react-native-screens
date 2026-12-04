import React, { createContext, useContext, useRef, useState } from 'react';
import {
  Animated,
  Button,
  StyleSheet,
  Text,
  View,
  type LayoutRectangle,
} from 'react-native';
import {
  SafeAreaView,
  type SafeAreaViewMode,
} from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  DEFAULT_TAB_ROUTE_OPTIONS,
  TabsContainer,
  type TabRouteConfig,
} from '@apps/shared/containers/tabs';
import { Colors } from '@apps/shared/styling';
import { DummyScreen } from '@apps/tests/shared/DummyScreens';

type Container = 'none' | 'Tabs';

const ContainerContext = createContext<{
  container: Container;
  toggleContainer: () => void;
}>({ container: 'none', toggleContainer: () => {} });

const SPACES = [0, 10, 200];

function nextSpace(space: number) {
  return SPACES[(SPACES.indexOf(space) + 1) % SPACES.length];
}

function PositionScreen() {
  const { container, toggleContainer } = useContext(ContainerContext);
  const [spaceAbove, setSpaceAbove] = useState(0);
  const [spaceBelow, setSpaceBelow] = useState(0);
  const [mode, setMode] = useState<SafeAreaViewMode>('padding');
  const [isShifted, setIsShifted] = useState(false);
  const translateY = useRef(new Animated.Value(0)).current;

  const [slot, setSlot] = useState<LayoutRectangle>();
  const [safeAreaView, setSafeAreaView] = useState<LayoutRectangle>();
  const [content, setContent] = useState<LayoutRectangle>();

  const applied =
    slot && safeAreaView && content
      ? {
          top: Math.round(safeAreaView.y + content.y),
          bottom: Math.round(
            slot.height - safeAreaView.y - content.y - content.height,
          ),
        }
      : undefined;

  const toggleShift = () => {
    Animated.timing(translateY, {
      toValue: isShifted ? 0 : -spaceAbove,
      duration: 500,
      useNativeDriver: true,
    }).start();
    setIsShifted(!isShifted);
  };

  return (
    <View style={styles.container}>
      <View style={{ height: spaceAbove }} />
      <Animated.View
        style={[styles.slot, { transform: [{ translateY }] }]}
        onLayout={e => setSlot(e.nativeEvent.layout)}>
        <SafeAreaView
          edges={{ top: 'additive', bottom: 'additive' }}
          mode={mode}
          style={styles.safeAreaView}
          onLayout={e => setSafeAreaView(e.nativeEvent.layout)}>
          <View
            style={styles.content}
            onLayout={e => setContent(e.nativeEvent.layout)}>
            <View style={styles.group}>
              <Text style={styles.readout} testID="applied">
                {applied
                  ? `applied: top ${applied.top} bottom ${applied.bottom}`
                  : '…'}
              </Text>
              <Button
                title={`Space above: ${spaceAbove}`}
                onPress={() => setSpaceAbove(nextSpace)}
              />
              <Button
                title={`Space below: ${spaceBelow}`}
                onPress={() => setSpaceBelow(nextSpace)}
              />
              <Button
                title={
                  isShifted ? 'Undo the transform' : 'Move up by a transform'
                }
                onPress={toggleShift}
              />
              <Button
                title={`Mode: ${mode}`}
                onPress={() =>
                  setMode(current =>
                    current === 'padding' ? 'margin' : 'padding',
                  )
                }
              />
              <Button
                title={`Container: ${container}`}
                onPress={toggleContainer}
              />
            </View>
            <Text style={styles.readout}>content bottom</Text>
          </View>
        </SafeAreaView>
      </Animated.View>
      <View style={{ height: spaceBelow }} />
    </View>
  );
}

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Position',
    element: <PositionScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Position',
      // The scenario brings its own SafeAreaView.
      safeAreaConfiguration: { edges: { bottom: 'off' } },
      android: {
        ...DEFAULT_TAB_ROUTE_OPTIONS.android,
        standardAppearance: { tabBarBackgroundColor: 'transparent' },
      },
    },
  },
  {
    name: 'Other',
    element: <DummyScreen />,
    options: { ...DEFAULT_TAB_ROUTE_OPTIONS, title: 'Other' },
  },
];

function TestSavPositionAndroid() {
  const [container, setContainer] = useState<Container>('none');
  const toggleContainer = () =>
    setContainer(current => (current === 'none' ? 'Tabs' : 'none'));

  return (
    <ContainerContext.Provider value={{ container, toggleContainer }}>
      {container === 'Tabs' ? (
        <TabsContainer routeConfigs={ROUTE_CONFIGS} />
      ) : (
        <PositionScreen />
      )}
    </ContainerContext.Provider>
  );
}

export default createScenario(TestSavPositionAndroid, scenarioDescription);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.BlueLight40,
  },
  slot: {
    flex: 1,
  },
  safeAreaView: {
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
