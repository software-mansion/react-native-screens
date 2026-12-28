import * as React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

// https://github.com/software-mansion/react-native-screens/issues/5571
// iOS 18+: a push made while the previous screen is still popping should start
// at once (UIKit interrupts the pop) instead of waiting for the pop's completion.
//
// 1. Tap "Open Details".
// 2. In Details, go back (header back button or "Go back"), and tap
//    "Open Details" again right away, while Details is still sliding out.
// 3. Read "Last push delay": the time between the tap and the start of the push.
//    Expected: about the same as for the first push (tens of ms).
//    Before the fix: the push waits until the pop has completed (hundreds of ms).

type StackParamList = {
  Home: undefined;
  Details: { pressedAt: number };
};

const delays: { last: number | null } = { last: null };

function Home({ navigation }: NativeStackScreenProps<StackParamList, 'Home'>) {
  const [lastDelay, setLastDelay] = React.useState<number | null>(null);

  React.useEffect(
    () => navigation.addListener('focus', () => setLastDelay(delays.last)),
    [navigation],
  );

  return (
    <View style={styles.container}>
      <Button
        testID="home-open-details"
        title="Open Details"
        onPress={() => navigation.push('Details', { pressedAt: Date.now() })}
      />
      <Text testID="home-last-delay" style={styles.text}>
        Last push delay: {lastDelay == null ? '-' : `${lastDelay} ms`}
      </Text>
    </View>
  );
}

function Details({
  navigation,
  route,
}: NativeStackScreenProps<StackParamList, 'Details'>) {
  React.useEffect(
    () =>
      navigation.addListener('transitionStart', e => {
        if (!e.data.closing) {
          delays.last = Date.now() - route.params.pressedAt;
        }
      }),
    [navigation, route.params.pressedAt],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Details</Text>
      <Button
        testID="details-go-back"
        title="Go back"
        onPress={() => navigation.goBack()}
      />
    </View>
  );
}

const Stack = createNativeStackNavigator<StackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Details" component={Details} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  text: {
    fontSize: 16,
  },
});
