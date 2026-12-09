import React from 'react';
import { ScrollView } from 'react-native';
import {
  NavigationContainer,
  NavigationIndependentTree,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import TabsScenarioGroup from './tabs';
import SplitScenarioGroup from './split';
import StackV5ScenarioGroup from './stack-v5';
import StackV4ScenarioGroup from './stack-v4';
import ScrollViewMarkerScenarioGroup from './scroll-view-marker';
import FormSheetScenarioGroup from './form-sheet';
import PageSheetScenarioGroup from './page-sheet';
import ModalScenarioGroup from './modal';
import ContainedModalScenarioGroup from './contained-modal';
import FullScreenModalScenarioGroup from './full-screen-modal';
import ScrollToTopGuardScenarioGroup from './scroll-to-top-guard';
import SafeAreaViewScenarioGroup from './safe-area-view';
import { ScenarioButton } from '@apps/tests/shared/ScenarioButton';
import ScenarioSelectionScreen from '@apps/tests/shared/ScenarioScreen';

export * from './tabs';
export * from './split';
export * from './stack-v5';
export * from './stack-v4';
export * from './scroll-view-marker';
export * from './form-sheet';
export * from './page-sheet';
export * from './modal';
export * from './contained-modal';
export * from './full-screen-modal';
export * from './scroll-to-top-guard';
export * from './safe-area-view';

export const COMPONENT_SCENARIOS = {
  Tabs: TabsScenarioGroup,
  Split: SplitScenarioGroup,
  StackV5: StackV5ScenarioGroup,
  StackV4: StackV4ScenarioGroup,
  ScrollViewMarker: ScrollViewMarkerScenarioGroup,
  FormSheet: FormSheetScenarioGroup,
  PageSheet: PageSheetScenarioGroup,
  Modal: ModalScenarioGroup,
  ContainedModal: ContainedModalScenarioGroup,
  FullScreenModal: FullScreenModalScenarioGroup,
  ScrollToTopGuard: ScrollToTopGuardScenarioGroup,
  SafeAreaView: SafeAreaViewScenarioGroup,
} as const;

type ParamsList = { [k: keyof typeof COMPONENT_SCENARIOS]: undefined } & {
  Home: undefined;
};

export function HomeScreen() {
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      testID="single-feature-tests-scrollview">
      {Object.entries(COMPONENT_SCENARIOS).map(([key, scenarioGroup]) => (
        <ScenarioButton
          key={key}
          title={scenarioGroup.name}
          route={key}
          details={scenarioGroup.details}
          testID={`single-feature-tests-${scenarioGroup.name.replace(
            /\s/g,
            '',
          )}`}
        />
      ))}
    </ScrollView>
  );
}

const Stack = createNativeStackNavigator<ParamsList>();

export default function App() {
  return (
    <NavigationIndependentTree>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{
              headerShown: true,
              headerLargeTitleEnabled: true,
              headerTitle: 'Scenarios',
            }}
          />
          {Object.entries(COMPONENT_SCENARIOS).map(([key, scenarioGroup]) => (
            <Stack.Screen name={key}>
              {() => (
                <ScenarioSelectionScreen
                  key={key}
                  scenarioGroup={scenarioGroup}
                />
              )}
            </Stack.Screen>
          ))}
        </Stack.Navigator>
      </NavigationContainer>
    </NavigationIndependentTree>
  );
}
