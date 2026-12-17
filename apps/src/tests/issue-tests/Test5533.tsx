import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-screens/experimental';
import { Button } from '@apps/shared';

// Android 10 (API 29) or older. Each pushed header should sit below the
// status bar, like Home's: on first entry, after "Push with View, then go
// back", and on a second push from Home.
//
// Before API 30 a parent passes each child the insets returned by its
// previous sibling. The pushed screen comes before its header, and a
// `SafeAreaView` with the top edge returns the insets without that top, so
// the header gets a top inset of 0:
// - "Push, SafeAreaView mounted later": the header first gets the full insets,
//   then 0 once the SafeAreaView mounts, and drops under the status bar.
// - "Push, SafeAreaView at once": the header gets 0 in every pass. It keeps
//   the padding it applied on attach only because that padding is not
//   recorded as its last insets.
// - "Push with View" is the control: plain content returns the insets as
//   they are.
//
// API 30 and newer: every push looks the same as before the fix.

type ParamList = {
  Home: undefined;
  SafeAreaViewLater: undefined;
  SafeAreaViewAtOnce: undefined;
  PlainView: undefined;
};

const Stack = createNativeStackNavigator<ParamList>();

function HomeScreen({ navigation }: NativeStackScreenProps<ParamList, 'Home'>) {
  return (
    <View style={styles.container}>
      <Button
        title="Push, SafeAreaView mounted later"
        onPress={() => navigation.navigate('SafeAreaViewLater')}
      />
      <Button
        title="Push, SafeAreaView at once"
        onPress={() => navigation.navigate('SafeAreaViewAtOnce')}
      />
      <Button
        title="Push with View"
        onPress={() => navigation.navigate('PlainView')}
      />
    </View>
  );
}

function SafeAreaContent() {
  const navigation =
    useNavigation<NativeStackNavigationProp<ParamList, 'Home'>>();

  return (
    <SafeAreaView
      style={styles.container}
      edges={{ top: 'maximum', bottom: 'maximum' }}>
      <Text>The content is in a SafeAreaView with the top edge.</Text>
      <Button
        title="Push with View, then go back"
        onPress={() => navigation.navigate('PlainView')}
      />
    </SafeAreaView>
  );
}

function SafeAreaViewLaterScreen() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setIsMounted(true), 500);
    return () => clearTimeout(timeout);
  }, []);

  if (!isMounted) {
    return (
      <View style={styles.container}>
        <Text>The SafeAreaView mounts in 500 ms.</Text>
      </View>
    );
  }
  return <SafeAreaContent />;
}

function PlainViewScreen() {
  return (
    <View style={styles.container}>
      <Text>The content is in a plain View.</Text>
    </View>
  );
}

function HeaderRight() {
  return <Text style={styles.headerRight}>Right</Text>;
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerRight: HeaderRight }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen
          name="SafeAreaViewLater"
          component={SafeAreaViewLaterScreen}
          options={{ title: 'SafeAreaView later' }}
        />
        <Stack.Screen
          name="SafeAreaViewAtOnce"
          component={SafeAreaContent}
          options={{ title: 'SafeAreaView at once' }}
        />
        <Stack.Screen
          name="PlainView"
          component={PlainViewScreen}
          options={{ title: 'Plain View' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  headerRight: {
    fontWeight: 'bold',
  },
});
