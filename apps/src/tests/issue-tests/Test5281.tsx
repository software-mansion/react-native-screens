import React, { useEffect, useState } from 'react';
import { Button, StyleSheet, Switch, Text, View } from 'react-native';
import {
  NavigationContainer,
  NavigatorScreenParams,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

// Repro for https://github.com/software-mansion/react-native-screens/issues/5281
//
// iOS, Stack v4. Open Locked (`gestureEnabled: false`), then Support. Swipe back
// twice in quick succession: the first swipe pops Support, and the second one,
// started right after, must do nothing, because Locked disables the back gesture.
// Without the fix the second swipe can pop Locked too and leave you on Start: the
// stack gated it on its screen list from JS, which still lists Support until JS
// commits its removal.
//
// "Locked with a nested stack" is the same, with Locked hosting a one-screen
// native stack, as in the issue's repro.
//
// "Hold the JS thread after a pop" blocks JS for a while when Support is being
// removed, before the removal is committed, so the second swipe lands in that gap
// every time. Locked shows how many holds have run.
//
// Run it as the app root (import it as `Example` in apps/App.tsx). In the example
// app's test list the test sits inside the example's own native stack, and when
// Locked refuses a back swipe, UIKit hands the swipe to that outer stack, which
// pops the whole test, as nested navigation controllers do. Without the fix the
// double swipe ends on Start either way.

type NestedParams = {
  NestedHome: undefined;
};

type StackParams = {
  Start: undefined;
  Locked: undefined;
  LockedNested: NavigatorScreenParams<NestedParams>;
  Support: undefined;
};

const Stack = createNativeStackNavigator<StackParams>();
const NestedStack = createNativeStackNavigator<NestedParams>();

const HOLD_JS_MS = 2500;
let holdJsAfterPop = false;
let holdCount = 0;
const holdListeners = new Set<(count: number) => void>();

function useHoldCount() {
  const [count, setCount] = useState(holdCount);
  useEffect(() => {
    holdListeners.add(setCount);
    return () => {
      holdListeners.delete(setCount);
    };
  }, []);
  return count;
}

function Start({ navigation }: NativeStackScreenProps<StackParams, 'Start'>) {
  const [holdJs, setHoldJs] = useState(holdJsAfterPop);
  return (
    <View style={styles.container}>
      <Text>
        This is Start. Reaching it from Support with back swipes means the
        gesture popped Locked.
      </Text>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Hold the JS thread after a pop</Text>
        <Switch
          value={holdJs}
          onValueChange={value => {
            holdJsAfterPop = value;
            setHoldJs(value);
          }}
        />
      </View>
      <Button
        title="Open Locked"
        onPress={() => navigation.navigate('Locked')}
      />
      <Button
        title="Open Locked with a nested stack"
        onPress={() =>
          navigation.navigate('LockedNested', { screen: 'NestedHome' })
        }
      />
    </View>
  );
}

// Rendered as Locked, and as the only screen of the stack nested in LockedNested.
function LockedContent({
  navigation,
}: {
  navigation: { navigate: (name: 'Support') => void; goBack: () => void };
}) {
  const holds = useHoldCount();
  return (
    <View style={styles.container}>
      <Text>
        Locked has `gestureEnabled: false`. A back swipe here does nothing.
      </Text>
      <Text>{`JS holds so far: ${holds}`}</Text>
      <Button
        title="Open Support"
        onPress={() => navigation.navigate('Support')}
      />
      <Button title="Go back" onPress={() => navigation.goBack()} />
    </View>
  );
}

function Locked({ navigation }: NativeStackScreenProps<StackParams, 'Locked'>) {
  return <LockedContent navigation={navigation} />;
}

function NestedHome({
  navigation,
}: NativeStackScreenProps<NestedParams, 'NestedHome'>) {
  const parent =
    navigation.getParent<NativeStackScreenProps<StackParams>['navigation']>();
  return (
    <LockedContent
      navigation={{
        navigate: name => parent.navigate(name),
        goBack: () => parent.goBack(),
      }}
    />
  );
}

function LockedNested() {
  return (
    <NestedStack.Navigator>
      <NestedStack.Screen name="NestedHome" component={NestedHome} />
    </NestedStack.Navigator>
  );
}

function Support({
  navigation,
}: NativeStackScreenProps<StackParams, 'Support'>) {
  useEffect(
    () =>
      navigation.addListener('beforeRemove', () => {
        if (!holdJsAfterPop) {
          return;
        }
        console.log(`[Test5281] holding JS for ${HOLD_JS_MS} ms`);
        const end = Date.now() + HOLD_JS_MS;
        while (Date.now() < end) {
          // Keep JS busy, so the stack still lists Support for a while.
        }
        holdCount += 1;
        holdListeners.forEach(listener => listener(holdCount));
      }),
    [navigation],
  );

  return (
    <View style={styles.container}>
      <Text>
        Swipe back twice in quick succession. You should stay on Locked.
      </Text>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Start" component={Start} />
        <Stack.Screen
          name="Locked"
          component={Locked}
          options={{ gestureEnabled: false }}
        />
        <Stack.Screen
          name="LockedNested"
          component={LockedNested}
          options={{ gestureEnabled: false, headerShown: false }}
        />
        <Stack.Screen name="Support" component={Support} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowLabel: {
    flex: 1,
  },
});
