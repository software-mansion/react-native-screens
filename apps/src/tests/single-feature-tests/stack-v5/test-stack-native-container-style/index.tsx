import React, { createContext, useContext, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { SettingsPicker } from '@apps/shared';
import { CenteredLayoutView } from '@apps/shared/CenteredLayoutView';
import { StackContainer } from '@apps/shared/containers/stack';
import { Colors } from '@apps/shared/styling';
import { StackNavigationButtons } from '@apps/tests/shared/components/stack-v5/StackNavigationButtons';
import { StackRouteInformation } from '@apps/tests/shared/components/stack-v5/StackRouteInformation';

type BackgroundOption = 'unset' | 'blue' | 'yellow';

const BACKGROUND_COLORS = {
  unset: undefined,
  blue: Colors.BlueLight100,
  yellow: Colors.YellowLight100,
} as const satisfies Record<BackgroundOption, string | undefined>;

const BackgroundContext = createContext<{
  background: BackgroundOption;
  setBackground: (background: BackgroundOption) => void;
}>({
  background: 'unset',
  setBackground: () => {},
});

function BackgroundPicker() {
  const { background, setBackground } = useContext(BackgroundContext);

  return (
    <SettingsPicker<BackgroundOption>
      label="backgroundColor"
      value={background}
      onValueChange={setBackground}
      items={['unset', 'blue', 'yellow']}
    />
  );
}

function HomeScreen() {
  return (
    <CenteredLayoutView>
      <StackRouteInformation routeName="Home" />
      <BackgroundPicker />
      <StackNavigationButtons
        isPopEnabled={false}
        routeNames={['Transparent', 'Opaque']}
      />
    </CenteredLayoutView>
  );
}

function TransparentScreen() {
  return (
    <CenteredLayoutView>
      <StackRouteInformation routeName="Transparent" />
      <BackgroundPicker />
      <StackNavigationButtons isPopEnabled={true} routeNames={[]} />
    </CenteredLayoutView>
  );
}

function OpaqueScreen() {
  return (
    <CenteredLayoutView style={styles.opaque}>
      <StackRouteInformation routeName="Opaque" />
      <StackNavigationButtons isPopEnabled={true} routeNames={[]} />
    </CenteredLayoutView>
  );
}

function TestStackNativeContainerStyle() {
  const [background, setBackground] = useState<BackgroundOption>('unset');

  return (
    <BackgroundContext value={{ background, setBackground }}>
      <View style={styles.behindStack}>
        <StackContainer
          nativeContainerStyle={{
            backgroundColor: BACKGROUND_COLORS[background],
          }}
          routeConfigs={[
            {
              name: 'Home',
              element: <HomeScreen />,
              options: { headerConfig: { title: 'Home' } },
            },
            {
              name: 'Transparent',
              element: <TransparentScreen />,
              options: { headerConfig: { title: 'Transparent' } },
            },
            {
              name: 'Opaque',
              element: <OpaqueScreen />,
              options: { headerConfig: { title: 'Opaque' } },
            },
          ]}
        />
      </View>
    </BackgroundContext>
  );
}

const styles = StyleSheet.create({
  behindStack: {
    flex: 1,
    backgroundColor: Colors.GreenLight100,
  },
  opaque: {
    backgroundColor: Colors.White,
  },
});

export default createScenario(
  TestStackNativeContainerStyle,
  scenarioDescription,
);
