import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import {
  NavigationContainer,
  StackActions,
  useNavigation,
  type ParamListBase,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';

// Reproduces https://github.com/software-mansion/react-native-screens/issues/4156
// (Android, Stack v4).
//
// Push Details, open the transparent modal or the form sheet, then pop
// Details from under it. Home becomes the visible bottom screen and is not
// attached, while the modal (or the sheet) above it still is.
// Expected: the modal (or the sheet) stays on top, over Home.
// Bug: the app crashes with "IllegalStateException: Fragment already added".

type StackParamList = {
  Home: undefined;
  Details: undefined;
  TransparentModal: undefined;
  FormSheet: undefined;
};

const Stack = createNativeStackNavigator<StackParamList>();

function Home({ navigation }: NativeStackScreenProps<StackParamList, 'Home'>) {
  return (
    <View style={styles.screen}>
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
    <View style={styles.screen}>
      <Text style={styles.title}>Details</Text>
      <Button
        title="2a. Open transparent modal"
        onPress={() => navigation.navigate('TransparentModal')}
      />
      <Button
        title="2b. Open form sheet"
        onPress={() => navigation.navigate('FormSheet')}
      />
    </View>
  );
}

// Pops the screen right under the current one (Details); the current screen
// stays on top.
function PopScreenBelowButton() {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();

  const popScreenBelow = () => {
    const state = navigation.getState();
    const below = state.routes[state.index - 1];
    navigation.dispatch({
      ...StackActions.pop(),
      source: below.key,
      target: state.key,
    });
  };

  return <Button title="3. Pop the screen below" onPress={popScreenBelow} />;
}

function TransparentModal({
  navigation,
}: NativeStackScreenProps<StackParamList, 'TransparentModal'>) {
  return (
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <Text style={styles.title}>Transparent modal</Text>
        <PopScreenBelowButton />
        <Button title="Close" onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}

function FormSheet({
  navigation,
}: NativeStackScreenProps<StackParamList, 'FormSheet'>) {
  return (
    <View style={styles.sheet}>
      <Text style={styles.title}>Form sheet</Text>
      <PopScreenBelowButton />
      <Button title="Close" onPress={() => navigation.goBack()} />
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Details" component={Details} />
        <Stack.Screen
          name="TransparentModal"
          component={TransparentModal}
          options={{ presentation: 'transparentModal', headerShown: false }}
        />
        <Stack.Screen
          name="FormSheet"
          component={FormSheet}
          options={{
            presentation: 'formSheet',
            headerShown: false,
            sheetAllowedDetents: [0.5],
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  card: {
    gap: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'white',
  },
  sheet: {
    gap: 8,
    padding: 16,
  },
});
