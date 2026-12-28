import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { createStackNavigator } from '@react-navigation/stack';
import { createNativeBottomTabNavigator } from '@react-navigation/bottom-tabs/unstable';

// Reproduces https://github.com/software-mansion/react-native-screens/issues/5514
//
// iOS 26.1+ (UITab API). The native tabs live in a JS stack screen (a `ScreenContainer`) and mount while the
// enclosing native-stack push is still running. Expected: the First tab's transparent header sits below the
// status bar. Bug: it sits under the status bar until you switch tabs and back, because the selected tab never
// gets its appearance callbacks and so no safe area. "Run again" replays the sequence.

type RootStackParamList = {
  Gate: undefined;
  Main: undefined;
};

const navigationRef = createNavigationContainerRef<RootStackParamList>();

const RootStack = createNativeStackNavigator<RootStackParamList>();
const JsStack = createStackNavigator();
const Tabs = createNativeBottomTabNavigator();
const FirstTabStack = createNativeStackNavigator();

function Loading() {
  return (
    <View style={styles.screen}>
      <ActivityIndicator />
    </View>
  );
}

// A loading or auth gate that replaces itself with Main.
function Gate({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Gate'>) {
  useEffect(() => {
    const timeout = setTimeout(() => navigation.replace('Main'), 300);
    return () => clearTimeout(timeout);
  }, [navigation]);

  return <Loading />;
}

function Main() {
  return (
    <JsStack.Navigator screenOptions={{ headerShown: false }}>
      <JsStack.Screen name="TabsScreen" component={TabsAfterDelay} />
    </JsStack.Navigator>
  );
}

// The tabs mount a moment after their screen (e.g. once their icons load), while Main's push still runs.
function TabsAfterDelay() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setReady(true), 150);
    return () => clearTimeout(timeout);
  }, []);

  if (!ready) {
    return <Loading />;
  }

  return (
    <Tabs.Navigator>
      <Tabs.Screen
        name="FirstTab"
        component={FirstTab}
        options={{
          title: 'First',
          tabBarIcon: { type: 'sfSymbol', name: 'house' },
        }}
      />
      <Tabs.Screen
        name="SecondTab"
        component={SecondTab}
        options={{
          title: 'Second',
          tabBarIcon: { type: 'sfSymbol', name: 'gear' },
        }}
      />
    </Tabs.Navigator>
  );
}

function FirstTab() {
  return (
    <FirstTabStack.Navigator>
      <FirstTabStack.Screen
        name="First"
        component={FirstScreen}
        options={{ headerShown: true, headerTransparent: true }}
      />
    </FirstTabStack.Navigator>
  );
}

function FirstScreen() {
  return (
    <View style={styles.screen} testID="test5514-first-screen">
      <Text style={styles.text}>
        The "First" header should sit below the status bar.
      </Text>
      <Button
        title="Run again"
        testID="test5514-run-again"
        onPress={() =>
          navigationRef.reset({ index: 0, routes: [{ name: 'Gate' }] })
        }
      />
    </View>
  );
}

function SecondTab() {
  return (
    <View style={styles.screen}>
      <Text style={styles.text}>Second tab</Text>
    </View>
  );
}

export default function Test5514() {
  return (
    <NavigationContainer ref={navigationRef}>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="Gate" component={Gate} />
        <RootStack.Screen name="Main" component={Main} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 24,
  },
  text: {
    fontSize: 17,
    textAlign: 'center',
  },
});
