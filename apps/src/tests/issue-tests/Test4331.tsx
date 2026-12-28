import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import {
  NavigationContainer,
  usePreventRemove,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { Button } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

// Reproduces https://github.com/software-mansion/react-native-screens/issues/4331
//
// The sheet prevents its removal with `usePreventRemove`. On Android, swipe
// the sheet down, then tap the dimmed area above it. Each time the sheet
// should stay open, the counter should go up by one and the app should keep
// responding to touches. With the switch off, both gestures should close the
// sheet.

type ParamList = {
  Home: undefined;
  SingleDetentSheet: undefined;
  TwoDetentsSheet: undefined;
};

function HomeScreen({ navigation }: NativeStackScreenProps<ParamList, 'Home'>) {
  return (
    <View style={styles.home}>
      <Text style={styles.text}>
        The sheet prevents its removal with `usePreventRemove`. Swipe the sheet
        down, then tap the dimmed area above it. Each time the sheet should stay
        open and its counter should go up by one.
      </Text>
      <Button
        title="Open sheet (detents: [0.5])"
        onPress={() => navigation.navigate('SingleDetentSheet')}
        testID="home-button-open-single-detent"
      />
      <Button
        title="Open sheet (detents: [0.4, 0.8])"
        onPress={() => navigation.navigate('TwoDetentsSheet')}
        testID="home-button-open-two-detents"
      />
    </View>
  );
}

function SheetScreen() {
  const [preventRemove, setPreventRemove] = React.useState(true);
  const [preventedCount, setPreventedCount] = React.useState(0);

  usePreventRemove(preventRemove, () => {
    setPreventedCount(count => count + 1);
  });

  return (
    <View style={styles.content}>
      <View style={styles.switchRow}>
        <Text style={styles.text}>Prevent removal</Text>
        <Switch
          value={preventRemove}
          onValueChange={setPreventRemove}
          testID="sheet-switch-prevent-remove"
        />
      </View>
      <Text style={styles.text} testID="sheet-text-prevented-count">
        Removals prevented: {preventedCount}
      </Text>
    </View>
  );
}

const Stack = createNativeStackNavigator<ParamList>();

export default function Test4331() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen
          name="SingleDetentSheet"
          component={SheetScreen}
          options={{
            presentation: 'formSheet',
            sheetAllowedDetents: [0.5],
            headerShown: false,
            contentStyle: styles.sheet,
          }}
        />
        <Stack.Screen
          name="TwoDetentsSheet"
          component={SheetScreen}
          options={{
            presentation: 'formSheet',
            sheetAllowedDetents: [0.4, 0.8],
            sheetInitialDetentIndex: 1,
            headerShown: false,
            contentStyle: styles.sheet,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  home: {
    padding: 16,
    gap: 12,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  text: {
    fontSize: 15,
  },
  sheet: {
    backgroundColor: Colors.cardBackground,
  },
  content: {
    padding: 16,
    gap: 12,
  },
});
