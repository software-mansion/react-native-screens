import React, { useSyncExternalStore } from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';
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
} from '@react-navigation/native-stack';

// Review harness for https://github.com/software-mansion/react-native-screens/pull/5493
// (Android, Stack v4). Not meant to be merged.
//
// It extends TestLabs2177 with:
// - an on-screen log of `transitionStart` / `transitionEnd` per route, which
//   native-stack emits from the screen's willAppear / appear / willDisappear /
//   disappear events,
// - form sheet variants,
// - a "Close all" button that pops every modal and sheet in one update.

type StackParamList = {
  Home: undefined;
  Details: undefined;
  ModalA: undefined;
  ModalB: undefined;
  SheetA: undefined;
  SheetB: undefined;
  SheetFull: undefined;
};

type RouteName = keyof StackParamList;

// region Event log

let events: string[] = [];
const listeners = new Set<() => void>();

function logEvent(entry: string) {
  events = [...events, entry];
  listeners.forEach(listener => listener());
}

function clearEvents() {
  events = [];
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function useEvents() {
  return useSyncExternalStore(subscribe, () => events);
}

function EventsFor({ name }: { name: RouteName }) {
  const all = useEvents();
  const own = all
    .filter(entry => entry.startsWith(`${name} `))
    .map(entry => entry.slice(name.length + 1));
  return (
    <Text testID={`events-${name}`} style={styles.events}>
      {name} events: {own.length > 0 ? own.join(', ') : 'none'}
    </Text>
  );
}

// endregion

const Stack = createNativeStackNavigator<StackParamList>();

function useStackNavigation() {
  return useNavigation<NativeStackNavigationProp<ParamListBase>>();
}

function useInsertBelowTop() {
  const navigation = useStackNavigation();
  return (name: RouteName) => {
    const state = navigation.getState();
    const routes = [
      ...state.routes.slice(0, -1),
      { name, key: `${name}-${Date.now()}` },
      state.routes[state.routes.length - 1],
    ];
    navigation.dispatch(
      CommonActions.reset({ ...state, routes, index: routes.length - 1 }),
    );
  };
}

function useAppendRoutes() {
  const navigation = useStackNavigation();
  return (names: RouteName[]) => {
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

function CommonButtons({ name }: { name: RouteName }) {
  const navigation = useStackNavigation();
  return (
    <>
      <Button
        testID={`close-${name}`}
        title={`Close ${name}`}
        onPress={() => navigation.goBack()}
      />
      <Button
        testID={`close-all-${name}`}
        title="Close all"
        onPress={() => navigation.popTo('Details')}
      />
    </>
  );
}

function Home() {
  const navigation = useStackNavigation();
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Home</Text>
      <Button
        testID="push-details"
        title="1. Push Details"
        onPress={() => navigation.navigate('Details')}
      />
    </View>
  );
}

function Details() {
  const navigation = useStackNavigation();
  const appendRoutes = useAppendRoutes();
  const all = useEvents();

  return (
    <ScrollView contentContainerStyle={styles.details}>
      <Text style={styles.title}>Details</Text>
      <Button
        testID="case-a"
        title="2a. Modal A + Modal B (two navigate calls)"
        onPress={() => {
          navigation.navigate('ModalA');
          navigation.navigate('ModalB');
        }}
      />
      <Button
        testID="case-b"
        title="2b. Modal A + Modal B (one reset)"
        onPress={() => appendRoutes(['ModalA', 'ModalB'])}
      />
      <Button
        testID="case-c"
        title="2c. Modal B only (then insert below)"
        onPress={() => navigation.navigate('ModalB')}
      />
      <Button
        testID="case-d"
        title="2d. Sheet B only (then insert below)"
        onPress={() => navigation.navigate('SheetB')}
      />
      <Button
        testID="case-e"
        title="2e. Sheet A + Sheet B (two navigate calls)"
        onPress={() => {
          navigation.navigate('SheetA');
          navigation.navigate('SheetB');
        }}
      />
      <Button
        testID="case-f"
        title="2f. Sheet A + Modal B (two navigate calls)"
        onPress={() => {
          navigation.navigate('SheetA');
          navigation.navigate('ModalB');
        }}
      />
      <Button
        testID="case-g"
        title="2g. Modal A only (single modal regression check)"
        onPress={() => navigation.navigate('ModalA')}
      />
      <Button
        testID="case-h"
        title="2h. Sheet Full + Sheet B (two navigate calls)"
        onPress={() => {
          navigation.navigate('SheetFull');
          navigation.navigate('SheetB');
        }}
      />
      <Button
        testID="case-h-ref"
        title="2h-ref. Sheet Full only (reference)"
        onPress={() => navigation.navigate('SheetFull')}
      />
      <Button
        testID="case-i"
        title="2i. Sheet A only (control)"
        onPress={() => navigation.navigate('SheetA')}
      />
      <Button
        testID="clear-events"
        title="Clear event log"
        onPress={clearEvents}
      />
      <Text testID="events-all" style={styles.events}>
        All events: {all.length > 0 ? all.join(', ') : 'none'}
      </Text>
    </ScrollView>
  );
}

function InsertBelowButtons() {
  const insertBelowTop = useInsertBelowTop();
  // Hide the buttons once something is inserted, as in TestLabs2177.
  const hasInserted = useNavigationState(state =>
    state.routes.some(
      route => route.name === 'ModalA' || route.name === 'SheetA',
    ),
  );
  if (hasInserted) {
    return null;
  }
  return (
    <>
      <Button
        testID="insert-modal-a"
        title="3. Insert Modal A below"
        onPress={() => insertBelowTop('ModalA')}
      />
      <Button
        testID="insert-sheet-a"
        title="3. Insert Sheet A below"
        onPress={() => insertBelowTop('SheetA')}
      />
    </>
  );
}

function ModalA() {
  const navigation = useStackNavigation();
  return (
    <View style={[styles.backdrop, styles.top]}>
      <View style={[styles.card, styles.cardA]}>
        <Text style={styles.title}>Modal A</Text>
        <EventsFor name="ModalA" />
        <Button
          testID="open-modal-b"
          title="Open Modal B"
          onPress={() => navigation.navigate('ModalB')}
        />
        <CommonButtons name="ModalA" />
      </View>
    </View>
  );
}

function ModalB() {
  return (
    <View style={[styles.backdrop, styles.bottom]}>
      <View style={[styles.card, styles.cardB]}>
        <Text style={styles.title}>Modal B</Text>
        <EventsFor name="ModalB" />
        <InsertBelowButtons />
        <CommonButtons name="ModalB" />
      </View>
    </View>
  );
}

function SheetA() {
  const navigation = useStackNavigation();
  return (
    <View style={[styles.sheet, styles.cardA]}>
      <Text style={styles.title}>Sheet A</Text>
      <EventsFor name="SheetA" />
      <Button
        testID="open-sheet-b"
        title="Open Sheet B"
        onPress={() => navigation.navigate('SheetB')}
      />
      <CommonButtons name="SheetA" />
    </View>
  );
}

function SheetFull() {
  return (
    <View style={[styles.sheet, styles.cardFull]}>
      <Text style={styles.title}>Sheet Full</Text>
      <EventsFor name="SheetFull" />
      <CommonButtons name="SheetFull" />
    </View>
  );
}

function SheetB() {
  return (
    <View style={[styles.sheet, styles.cardB]}>
      <Text style={styles.title}>Sheet B</Text>
      <EventsFor name="SheetB" />
      <InsertBelowButtons />
      <CommonButtons name="SheetB" />
    </View>
  );
}

export default function TestLabs2177Review() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenListeners={({ route }) => ({
          transitionStart: e => {
            logEvent(
              `${route.name} start(${e.data.closing ? 'close' : 'open'})`,
            );
          },
          transitionEnd: e => {
            logEvent(`${route.name} end(${e.data.closing ? 'close' : 'open'})`);
          },
        })}>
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
        <Stack.Screen
          name="SheetA"
          component={SheetA}
          options={{
            presentation: 'formSheet',
            headerShown: false,
            sheetAllowedDetents: [0.8],
          }}
        />
        <Stack.Screen
          name="SheetB"
          component={SheetB}
          options={{
            presentation: 'formSheet',
            headerShown: false,
            sheetAllowedDetents: [0.45],
          }}
        />
        <Stack.Screen
          name="SheetFull"
          component={SheetFull}
          options={{
            presentation: 'formSheet',
            headerShown: false,
            sheetAllowedDetents: [1.0],
          }}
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
  details: {
    gap: 8,
    padding: 16,
    alignItems: 'center',
    backgroundColor: 'white',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  events: {
    fontSize: 13,
    fontFamily: 'monospace',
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
  sheet: {
    flex: 1,
    gap: 8,
    padding: 16,
  },
  cardA: {
    backgroundColor: 'orange',
  },
  cardB: {
    backgroundColor: 'lightskyblue',
  },
  cardFull: {
    backgroundColor: 'palegreen',
  },
});
