import React from 'react';
import { Button, Keyboard, ScrollView, Text, TextInput } from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import {
  createStackNavigator,
  StackScreenProps,
} from '@react-navigation/stack';

// Reproduces https://github.com/software-mansion/react-native-screens/issues/5442
//
// iOS only. The screens are in ScreenContainer (@react-navigation/stack).
//
// 1. Tap "Street", tap "Pick, then focus City", tap "Select".
//    Expected: "City" stays focused.
//    Bug: "Street" takes focus back after the transition.
// 2. Tap "Street", tap "Pick, then hide keyboard", tap "Select".
//    Expected: the keyboard stays hidden, "Focused input: none".
//    Bug: "Street" is focused and the keyboard opens after the transition.

type NextStep = 'city' | 'none';

type StackParamList = {
  Address: { next: NextStep; selectedAt: number } | undefined;
  Picker: { next: NextStep };
};

const Stack = createStackNavigator<StackParamList>();

const inputStyle = {
  height: 44,
  paddingHorizontal: 12,
  borderWidth: 1,
  borderColor: '#999',
};

function AddressScreen({
  navigation,
  route,
}: StackScreenProps<StackParamList, 'Address'>) {
  const cityRef = React.useRef<TextInput>(null);
  const [focusedInput, setFocusedInput] = React.useState('none');

  const { next, selectedAt } = route.params ?? {};

  React.useEffect(() => {
    if (selectedAt == null) {
      return;
    }

    if (next === 'city') {
      cityRef.current?.focus();
    } else {
      Keyboard.dismiss();
    }
  }, [next, selectedAt]);

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: 12, padding: 12 }}>
      <Text testID="focused-input">Focused input: {focusedInput}</Text>
      <TextInput
        testID="street-input"
        style={inputStyle}
        placeholder="Street"
        onFocus={() => setFocusedInput('Street')}
        onBlur={() => setFocusedInput('none')}
      />
      <Button
        testID="pick-then-focus-city"
        title="Pick, then focus City"
        onPress={() => navigation.push('Picker', { next: 'city' })}
      />
      <Button
        testID="pick-then-hide-keyboard"
        title="Pick, then hide keyboard"
        onPress={() => navigation.push('Picker', { next: 'none' })}
      />
      <TextInput
        ref={cityRef}
        testID="city-input"
        style={inputStyle}
        placeholder="City"
        onFocus={() => setFocusedInput('City')}
        onBlur={() => setFocusedInput('none')}
      />
    </ScrollView>
  );
}

function PickerScreen({
  navigation,
  route,
}: StackScreenProps<StackParamList, 'Picker'>) {
  return (
    <ScrollView contentContainerStyle={{ gap: 12, padding: 12 }}>
      <Button
        testID="select"
        title="Select"
        onPress={() =>
          navigation.popTo('Address', {
            next: route.params.next,
            selectedAt: Date.now(),
          })
        }
      />
    </ScrollView>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Address" component={AddressScreen} />
        <Stack.Screen name="Picker" component={PickerScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
