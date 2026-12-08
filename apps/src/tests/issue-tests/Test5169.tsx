/* eslint-disable react/no-unstable-nested-components */
// https://github.com/software-mansion/react-native-screens/issues/5169
// Platform: iOS (Stack v4).
//
// A custom `headerTitle` wider than the space left in the navigation bar went
// under `headerRight`. Expected: the title stays between the bar items (border
// visible, text ellipsized), a short title stays centred (red line) and the
// back button keeps its "Home" title.
//
// - "Profile (flex: 1)": the case from the issue.
// - "Title": switch the title length and the right item. A long title must not
//   overlap the native "Edit" button and must grow back when the item is
//   removed. A short title must stay centred.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { Button } from '@apps/shared';

type ParamList = {
  Home: undefined;
  Profile: undefined;
  Title: undefined;
};

const SHORT_TITLE = 'Hi';
const LONG_TITLE = 'A very long title that should not fit in the bar at all';

function HomeScreen({ navigation }: NativeStackScreenProps<ParamList, 'Home'>) {
  return (
    <View style={styles.screen}>
      <Button
        title="Profile (flex: 1)"
        onPress={() => navigation.navigate('Profile')}
      />
      <Button title="Title" onPress={() => navigation.navigate('Title')} />
    </View>
  );
}

function ProfileScreen() {
  return (
    <View style={styles.screen}>
      <View style={styles.centerLine} />
      <Text>Profile screen</Text>
    </View>
  );
}

function TitleScreen({
  navigation,
}: NativeStackScreenProps<ParamList, 'Title'>) {
  const [isLong, setIsLong] = React.useState(true);
  const [hasRightItem, setHasRightItem] = React.useState(true);
  const title = isLong ? LONG_TITLE : SHORT_TITLE;

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <View style={styles.box}>
          <Text numberOfLines={1}>{title}</Text>
        </View>
      ),
      unstable_headerRightItems: hasRightItem
        ? () => [{ type: 'button', label: 'Edit', onPress: () => {} }]
        : undefined,
    });
  }, [navigation, title, hasRightItem]);

  return (
    <View style={styles.screen}>
      <View style={styles.centerLine} />
      <Button
        title={`Title: ${isLong ? 'long' : 'short'}`}
        onPress={() => setIsLong(value => !value)}
      />
      <Button
        title={`Right item: ${hasRightItem ? 'Edit' : 'none'}`}
        onPress={() => setHasRightItem(value => !value)}
      />
    </View>
  );
}

const Stack = createNativeStackNavigator<ParamList>();

export default function Test5169() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            headerTitle: () => (
              <View style={[styles.box, styles.flex]}>
                <Text>full-width header component</Text>
              </View>
            ),
            headerRight: () => <Text>X</Text>,
          }}
        />
        <Stack.Screen name="Title" component={TitleScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  centerLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 1,
    backgroundColor: 'red',
  },
  box: {
    borderWidth: 1,
    borderColor: 'blue',
    backgroundColor: 'cyan',
  },
  flex: {
    flex: 1,
  },
});
