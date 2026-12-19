import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import { Button, Text, View } from 'react-native';
import { Colors } from '@apps/shared/styling';

// iOS 27.1+, iPhone Duo (bar items in the vertical bar).
//
// Home hides the header, Details shows it. Open Details, then start the swipe back gesture, move it part way and
// either release it to go back or move it back to cancel.
//
// Expected: the back button and the "Details" title stay in the bar while the gesture is in progress, and the route
// name of Home ("HiddenHeaderHome") is never shown in the bar. After a cancelled gesture, the header of Details is
// unchanged; after a completed one, the header is hidden.
// Bug: the back button disappears as soon as the gesture starts, and "HiddenHeaderHome" is shown in the bar.

type StackParamList = {
  HiddenHeaderHome: undefined;
  Details: undefined;
};

const Stack = createNativeStackNavigator<StackParamList>();

function Home({
  navigation,
}: {
  navigation: NativeStackNavigationProp<StackParamList>;
}) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.White,
      }}>
      <Text>Home (headerShown: false)</Text>
      <Button
        title="Open Details"
        onPress={() => navigation.navigate('Details')}
        testID="home-open-details"
      />
    </View>
  );
}

function Details() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.White,
      }}>
      <Text>Swipe back from the leading edge</Text>
    </View>
  );
}

export default function TestVerticalBarInteractivePop() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="HiddenHeaderHome"
          component={Home}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Details"
          component={Details}
          options={{ title: 'Details' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
