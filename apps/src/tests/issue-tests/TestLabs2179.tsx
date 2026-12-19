import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';

// Reproduces https://github.com/software-mansion/react-native-screens-labs/issues/2179
// (Android, Stack v4).
//
// One update removes the opaque Details screen and opens a transparent modal
// above Home. The update uses the open animation. ViewGroup draws the removed
// screen above all other screens until its exit animation ends (450 ms on
// API 33 and above).
//
// 1. "Push Details".
// 2. Remove Details and open the modal in one update:
//    a. "Replace with transparent modal": `replace`.
//    b. "Reset to [Home, Modal]": one `reset` from [Home, Details] to
//       [Home, Modal].
//
// Expected: Home (green) and the modal animate in over Details (dark blue),
// as in a push. Details does not cover them.
// Bug: Details stays on top for about 450 ms and covers Home and the modal.
// Then the final state appears at once.

type StackParamList = {
  Home: undefined;
  Details: undefined;
  Modal: undefined;
};

const Stack = createNativeStackNavigator<StackParamList>();

function Home({ navigation }: NativeStackScreenProps<StackParamList, 'Home'>) {
  return (
    <View style={[styles.screen, styles.home]}>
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
  return (
    <View style={[styles.screen, styles.details]}>
      <Text style={[styles.title, styles.light]}>Details</Text>
      <Button
        title="2a. Replace with transparent modal"
        onPress={() => navigation.replace('Modal')}
      />
      <Button
        title="2b. Reset to [Home, Modal]"
        onPress={() => {
          const state = navigation.getState();
          const routes = [
            ...state.routes.filter(route => route.name !== 'Details'),
            { name: 'Modal' as const, key: `Modal-${Date.now()}` },
          ];
          navigation.reset({ ...state, routes, index: routes.length - 1 });
        }}
      />
    </View>
  );
}

function Modal({
  navigation,
}: NativeStackScreenProps<StackParamList, 'Modal'>) {
  return (
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <Text style={styles.title}>Transparent modal</Text>
        <Button title="Close modal" onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}

export default function TestLabs2179() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Details" component={Details} />
        <Stack.Screen
          name="Modal"
          component={Modal}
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
  },
  home: {
    backgroundColor: 'palegreen',
  },
  details: {
    backgroundColor: 'midnightblue',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  light: {
    color: 'white',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  card: {
    gap: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'orange',
  },
});
