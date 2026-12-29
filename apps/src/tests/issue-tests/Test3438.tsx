import React, { useState } from 'react';
import { Button, I18nManager, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

// Repro for https://github.com/software-mansion/react-native-screens/issues/3438
//
// On Android, a function `headerTitle` is rendered in the header's left subview.
// In RTL that subview sits at the physical right of the toolbar, but its start
// inset was read from its physical `left`, so the title got almost no room.
// Turn on "Right to left" on the example app's home screen (it restarts the
// app), then open each screen below; compare with "Right to left" off:
//   * CenteredTitle - the case from the issue: the title is squeezed into a
//     narrow column instead of one centered line,
//   * StretchedTitle - a `flex: 1` title (e.g. a search field) prints its own
//     width; in RTL it runs under `headerRight`, while it should end where
//     `headerRight` begins, with the same width as in LTR,
//   * LeftTitleRight - `headerLeft` + function `headerTitle` + `headerRight`,
//     which must keep all three items visible.

type StackParams = {
  Home: undefined;
  CenteredTitle: undefined;
  StretchedTitle: undefined;
  LeftTitleRight: undefined;
};

const Stack = createNativeStackNavigator<StackParams>();

function HeaderText({ label }: { label: string }) {
  return <Text style={styles.headerText}>{label}</Text>;
}

function StretchedTitle() {
  const [width, setWidth] = useState(0);
  return (
    <View
      style={styles.stretchedTitle}
      onLayout={e => setWidth(Math.round(e.nativeEvent.layout.width))}>
      <Text numberOfLines={1}>Stretched title, width {width}</Text>
    </View>
  );
}

const renderCustomTitle = () => <HeaderText label="Custom title" />;
const renderLeft = () => <HeaderText label="Left" />;
const renderRight = () => <HeaderText label="Right" />;
const renderStretchedTitle = () => <StretchedTitle />;

function Home({ navigation }: NativeStackScreenProps<StackParams, 'Home'>) {
  return (
    <View style={styles.container}>
      <Text>
        {`Layout direction: ${
          I18nManager.isRTL ? 'rtl' : 'ltr'
        } (switch it with "Right to left" on the example app's home screen)`}
      </Text>
      <Button
        title="Centered custom title"
        onPress={() => navigation.navigate('CenteredTitle')}
      />
      <Button
        title="Stretched custom title"
        onPress={() => navigation.navigate('StretchedTitle')}
      />
      <Button
        title="headerLeft + custom title + headerRight"
        onPress={() => navigation.navigate('LeftTitleRight')}
      />
    </View>
  );
}

function Detail({ navigation }: NativeStackScreenProps<StackParams>) {
  return (
    <View style={styles.container}>
      <Button title="Go back" onPress={() => navigation.goBack()} />
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen
          name="CenteredTitle"
          component={Detail}
          options={{
            headerTitleAlign: 'center',
            headerTitle: renderCustomTitle,
            headerRight: renderRight,
          }}
        />
        <Stack.Screen
          name="StretchedTitle"
          component={Detail}
          options={{
            headerTitle: renderStretchedTitle,
            headerRight: renderRight,
          }}
        />
        <Stack.Screen
          name="LeftTitleRight"
          component={Detail}
          options={{
            headerBackVisible: false,
            headerLeft: renderLeft,
            headerTitle: renderCustomTitle,
            headerRight: renderRight,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  headerText: {
    fontSize: 16,
  },
  stretchedTitle: {
    flex: 1,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
  },
});
