import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { Colors } from '@apps/shared/styling';

// iOS: unmounting a stack that presents two or more modals leaves the first
// modal on screen, empty and unresponsive.
//
// The outer stack follows React Navigation's auth flow pattern: signing out
// replaces the `App` screen, so the inner stack (and every modal it presents)
// unmounts at once.
//
// 1. Tap "Open first modal", then "Open second modal", then "Sign out".
//    Expected: the "Signed out" screen. Bug: the first modal stays on screen
//    without its content, and nothing responds to touches until the app is
//    relaunched.
// 2. With one modal ("Open first modal", then "Sign out") it already works.

type RootStackParamList = {
  App: undefined;
  SignedOut: undefined;
};

type AppStackParamList = {
  Home: undefined;
  FirstModal: undefined;
  SecondModal: undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();

const SignOutContext = React.createContext<() => void>(() => {});

function SignOutButton() {
  const signOut = React.useContext(SignOutContext);
  return <Button title="Sign out" onPress={signOut} testID="sign-out" />;
}

function Home({ navigation }: NativeStackScreenProps<AppStackParamList>) {
  return (
    <View style={styles.container}>
      <Text>Home</Text>
      <Button
        title="Open first modal"
        onPress={() => navigation.navigate('FirstModal')}
        testID="open-first-modal"
      />
      <SignOutButton />
    </View>
  );
}

function FirstModal({ navigation }: NativeStackScreenProps<AppStackParamList>) {
  return (
    <View style={[styles.container, styles.firstModal]}>
      <Text>First modal</Text>
      <Button
        title="Open second modal"
        onPress={() => navigation.navigate('SecondModal')}
        testID="open-second-modal"
      />
      <SignOutButton />
    </View>
  );
}

function SecondModal() {
  return (
    <View style={[styles.container, styles.secondModal]}>
      <Text>Second modal</Text>
      <SignOutButton />
    </View>
  );
}

function AppNavigator() {
  return (
    <AppStack.Navigator>
      <AppStack.Screen name="Home" component={Home} />
      <AppStack.Screen
        name="FirstModal"
        component={FirstModal}
        options={{ presentation: 'fullScreenModal', title: 'First modal' }}
      />
      <AppStack.Screen
        name="SecondModal"
        component={SecondModal}
        options={{ presentation: 'modal', title: 'Second modal' }}
      />
    </AppStack.Navigator>
  );
}

function SignedOut({ onSignIn }: { onSignIn: () => void }) {
  return (
    <View style={styles.container}>
      <Text testID="signed-out">Signed out</Text>
      <Button title="Sign in" onPress={onSignIn} testID="sign-in" />
    </View>
  );
}

export default function TestMultiModalUnmount() {
  const [signedIn, setSignedIn] = React.useState(true);
  const signOut = React.useCallback(() => setSignedIn(false), []);

  return (
    <SignOutContext.Provider value={signOut}>
      <NavigationContainer>
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
          {signedIn ? (
            <RootStack.Screen name="App" component={AppNavigator} />
          ) : (
            <RootStack.Screen name="SignedOut">
              {() => <SignedOut onSignIn={() => setSignedIn(true)} />}
            </RootStack.Screen>
          )}
        </RootStack.Navigator>
      </NavigationContainer>
    </SignOutContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    backgroundColor: Colors.White,
  },
  firstModal: {
    backgroundColor: Colors.YellowLight40,
  },
  secondModal: {
    backgroundColor: Colors.BlueLight40,
  },
});
