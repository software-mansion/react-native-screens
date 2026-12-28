import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
} from '@react-navigation/native-stack';

// iOS only, needs VoiceOver.
//
// UIKit always counts a full-screen presentation as modal for VoiceOver, but a
// sheet only while it covers more than about 85% of the window's height (iOS
// 18.5). So VoiceOver never read a lower sheet over a full-screen presentation.
//
// 1. Open one of the modals, then "Open sheet", and swipe right to the end.
//    Expected: only the sheet is read. Bug: only the modal beneath it is read.
// 2. Close the sheet, then the modal. Expected: the modal is read again, then
//    Home. "Close everything" removes both at once, Home is read again.
// 3. "Open undimmed sheet" leaves the modal beneath it usable.
//    Expected: both the sheet and the modal are read, Home is not.

type StackParamList = {
  Home: undefined;
  FullScreenModal: undefined;
  TransparentModal: undefined;
  Sheet: undefined;
  UndimmedSheet: undefined;
};

type ScreenProps = {
  navigation: NativeStackNavigationProp<StackParamList>;
};

const Stack = createNativeStackNavigator<StackParamList>();

function Home({ navigation }: ScreenProps) {
  return (
    <View style={[styles.screen, styles.home]}>
      <Text>Home</Text>
      <Button
        title="Open full-screen modal"
        onPress={() => navigation.navigate('FullScreenModal')}
      />
      <Button
        title="Open transparent modal"
        onPress={() => navigation.navigate('TransparentModal')}
      />
    </View>
  );
}

function Modal({ navigation }: ScreenProps) {
  return (
    <View style={[styles.screen, styles.modal]}>
      <Text>Modal</Text>
      <Button title="Open sheet" onPress={() => navigation.navigate('Sheet')} />
      <Button
        title="Open undimmed sheet"
        onPress={() => navigation.navigate('UndimmedSheet')}
      />
      <Button title="Close modal" onPress={() => navigation.goBack()} />
    </View>
  );
}

function Sheet({ navigation }: ScreenProps) {
  return (
    <View style={styles.sheet}>
      <Text>Sheet</Text>
      <Button title="Close sheet" onPress={() => navigation.goBack()} />
      <Button title="Close everything" onPress={() => navigation.popToTop()} />
    </View>
  );
}

export default function TestFormSheetVoiceOver() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen
          name="FullScreenModal"
          component={Modal}
          options={{ presentation: 'fullScreenModal' }}
        />
        <Stack.Screen
          name="TransparentModal"
          component={Modal}
          options={{ presentation: 'transparentModal' }}
        />
        <Stack.Screen
          name="Sheet"
          component={Sheet}
          options={{ presentation: 'formSheet', sheetAllowedDetents: [0.5] }}
        />
        <Stack.Screen
          name="UndimmedSheet"
          component={Sheet}
          options={{
            presentation: 'formSheet',
            sheetAllowedDetents: [0.5],
            sheetLargestUndimmedDetentIndex: 'last',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
  },
  home: {
    paddingTop: 80,
    backgroundColor: 'lightsalmon',
  },
  modal: {
    paddingTop: 200,
    backgroundColor: 'rgba(173, 216, 230, 0.8)',
  },
  sheet: {
    alignItems: 'center',
    paddingTop: 40,
  },
});
