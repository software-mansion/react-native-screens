import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import {
  CommonActions,
  NavigationContainer,
  useNavigation,
  useNavigationState,
  type ParamListBase,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';

// Reproduces https://github.com/software-mansion/react-native-screens-labs/issues/2177
// (Android, Stack v4).
//
// ScreenStack.onUpdate attached only `newTop` when the visible bottom screen
// was already attached. A translucent screen that appears below `newTop` in
// the same update was never attached.
//
// 1. "Push Details".
// 2. Open "Modal A" and "Modal B" (both transparent modals) in one update:
//    a. "Open A and B (two navigate calls)": two `navigate` calls in one
//       event handler.
//    b. "Open A and B (one reset)": one `reset` that adds both routes and
//       keeps the keys of the current routes.
//    c. "Open B only", then "Insert Modal A below B": one `reset` that
//       inserts A below B.
//
// Expected: both cards are visible, "Modal A" at the top and "Modal B" at the
// bottom.
// Bug: only the "Modal B" card is visible. "Modal A" shows up only after
// Modal B closes.

type StackParamList = {
  Home: undefined;
  Details: undefined;
  ModalA: undefined;
  ModalB: undefined;
};

const Stack = createNativeStackNavigator<StackParamList>();

function useAppendRoutes() {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();

  // Keeps the keys of the current routes and adds new ones in one update.
  return (names: Array<keyof StackParamList>) => {
    const state = navigation.getState();
    const routes = [
      ...state.routes,
      ...names.map(name => ({ name, key: `${name}-${Date.now()}` })),
    ];
    navigation.dispatch(
      CommonActions.reset({ ...state, routes, index: routes.length - 1 }),
    );
  };
}

function Home({ navigation }: NativeStackScreenProps<StackParamList, 'Home'>) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Home</Text>
      <Button
        title="1. Push Details"
        onPress={() => navigation.navigate('Details')}
      />
    </View>
  );
}

function Details({
  navigation,
}: NativeStackScreenProps<StackParamList, 'Details'>) {
  const appendRoutes = useAppendRoutes();

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Details</Text>
      <Button
        title="2a. Open A and B (two navigate calls)"
        onPress={() => {
          navigation.navigate('ModalA');
          navigation.navigate('ModalB');
        }}
      />
      <Button
        title="2b. Open A and B (one reset)"
        onPress={() => appendRoutes(['ModalA', 'ModalB'])}
      />
      <Button
        title="2c. Open B only"
        onPress={() => navigation.navigate('ModalB')}
      />
    </View>
  );
}

function ModalA({
  navigation,
}: NativeStackScreenProps<StackParamList, 'ModalA'>) {
  return (
    <View style={[styles.backdrop, styles.top]}>
      <View style={[styles.card, styles.cardA]}>
        <Text style={styles.title}>Modal A</Text>
        <Button title="Close A" onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}

function ModalB({
  navigation,
}: NativeStackScreenProps<StackParamList, 'ModalB'>) {
  // Subscribes to the stack state, so that the button hides when A is
  // inserted.
  const hasModalA = useNavigationState(state =>
    state.routes.some(route => route.name === 'ModalA'),
  );

  const insertModalABelow = () => {
    const state = navigation.getState();
    const routes = [
      ...state.routes.slice(0, -1),
      { name: 'ModalA', key: `ModalA-${Date.now()}` },
      state.routes[state.routes.length - 1],
    ];
    navigation.dispatch(
      CommonActions.reset({ ...state, routes, index: routes.length - 1 }),
    );
  };

  return (
    <View style={[styles.backdrop, styles.bottom]}>
      <View style={[styles.card, styles.cardB]}>
        <Text style={styles.title}>Modal B</Text>
        {!hasModalA && (
          <Button
            title="3. Insert Modal A below B"
            onPress={insertModalABelow}
          />
        )}
        <Button title="Close B" onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}

export default function TestLabs2177() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Details" component={Details} />
        <Stack.Screen
          name="ModalA"
          component={ModalA}
          options={{ presentation: 'transparentModal', headerShown: false }}
        />
        <Stack.Screen
          name="ModalB"
          component={ModalB}
          options={{ presentation: 'transparentModal', headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  backdrop: {
    flex: 1,
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  top: {
    justifyContent: 'flex-start',
    paddingTop: 96,
  },
  bottom: {
    justifyContent: 'flex-end',
    paddingBottom: 64,
  },
  card: {
    gap: 8,
    padding: 16,
    borderRadius: 16,
  },
  cardA: {
    backgroundColor: 'orange',
  },
  cardB: {
    backgroundColor: 'lightskyblue',
  },
});
