import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import {
  NavigationContainer,
  createNavigationContainerRef,
  type NavigationState,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';

// Reproduces https://github.com/software-mansion/react-native-screens/issues/4446
//
// Open the nested sheet and tap "Close, then open root sheet": it pops the
// nested stack's formSheet and, one frame later, pushes a formSheet on the
// root stack. Expected: the root sheet appears. Close it, then "Open root
// modal" opens a modal.
// Bug: the root sheet never appears, although "Root stack" lists it. After
// that, "Open root modal" does nothing either: the root stack stays locked.

type RootParamList = {
  NestedStack: undefined;
  RootSheet: undefined;
  RootModal: undefined;
};

type NestedParamList = {
  Home: undefined;
  NestedSheet: undefined;
};

const navigationRef = createNavigationContainerRef<RootParamList>();

const RootStack = createNativeStackNavigator<RootParamList>();
const NestedStack = createNativeStackNavigator<NestedParamList>();

const RootRoutesContext = React.createContext<string[]>([]);

function Home({ navigation }: NativeStackScreenProps<NestedParamList, 'Home'>) {
  const rootRoutes = React.useContext(RootRoutesContext);

  return (
    <View style={styles.container}>
      <Text testID="home-root-routes">Root stack: {rootRoutes.join(', ')}</Text>
      <Button
        title="Open nested sheet"
        testID="home-open-nested-sheet"
        onPress={() => navigation.navigate('NestedSheet')}
      />
      <Button
        title="Open root modal"
        testID="home-open-root-modal"
        onPress={() => navigationRef.navigate('RootModal')}
      />
    </View>
  );
}

function NestedSheet({
  navigation,
}: NativeStackScreenProps<NestedParamList, 'NestedSheet'>) {
  return (
    <View style={styles.sheet}>
      <Text>Nested stack's sheet</Text>
      <Button
        title="Close, then open root sheet"
        testID="nested-sheet-close-then-open-root-sheet"
        onPress={() => {
          navigation.goBack();
          requestAnimationFrame(() => navigationRef.navigate('RootSheet'));
        }}
      />
    </View>
  );
}

function RootSheet({
  navigation,
}: NativeStackScreenProps<RootParamList, 'RootSheet'>) {
  return (
    <View style={styles.sheet}>
      <Text testID="root-sheet-text">Root stack's sheet</Text>
      <Button
        title="Close"
        testID="root-sheet-close"
        onPress={() => navigation.goBack()}
      />
    </View>
  );
}

function RootModal({
  navigation,
}: NativeStackScreenProps<RootParamList, 'RootModal'>) {
  return (
    <View style={styles.container}>
      <Text testID="root-modal-text">Root stack's modal</Text>
      <Button
        title="Close"
        testID="root-modal-close"
        onPress={() => navigation.goBack()}
      />
    </View>
  );
}

function NestedStackNavigator() {
  return (
    <NestedStack.Navigator>
      <NestedStack.Screen name="Home" component={Home} />
      <NestedStack.Screen
        name="NestedSheet"
        component={NestedSheet}
        options={{
          headerShown: false,
          presentation: 'formSheet',
          sheetAllowedDetents: [0.5],
        }}
      />
    </NestedStack.Navigator>
  );
}

export default function App() {
  const [rootRoutes, setRootRoutes] = React.useState<string[]>([]);

  const onStateChange = (state: NavigationState | undefined) => {
    setRootRoutes(state?.routes.map(route => route.name) ?? []);
  };

  return (
    <RootRoutesContext.Provider value={rootRoutes}>
      <NavigationContainer
        ref={navigationRef}
        onReady={() => onStateChange(navigationRef.getRootState())}
        onStateChange={onStateChange}>
        <RootStack.Navigator>
          <RootStack.Screen
            name="NestedStack"
            component={NestedStackNavigator}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="RootSheet"
            component={RootSheet}
            options={{
              headerShown: false,
              presentation: 'formSheet',
              sheetAllowedDetents: [0.5],
            }}
          />
          <RootStack.Screen
            name="RootModal"
            component={RootModal}
            options={{ presentation: 'modal' }}
          />
        </RootStack.Navigator>
      </NavigationContainer>
    </RootRoutesContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  sheet: {
    alignItems: 'center',
    gap: 12,
    padding: 24,
  },
});
