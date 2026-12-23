import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';

type Routes = { NoHeader: undefined; WithHeader: undefined };
const Stack = createNativeStackNavigator<Routes>();

// Android + TalkBack: touching a text must focus only that text, and touching an empty area must
// not focus anything. With the bug, the whole screen gets the focus and all its texts are read.
function Content({ children }: { children?: React.ReactNode }) {
  return (
    // `role` makes the view important for accessibility, `overflow: 'hidden'` prevents flattening.
    <View role="main" style={styles.screen}>
      <Text accessibilityRole="header" style={styles.title}>
        BOOK
      </Text>
      <Text>Pick a day to see the available times.</Text>
      {children}
    </View>
  );
}

function NoHeader({ navigation }: NativeStackScreenProps<Routes, 'NoHeader'>) {
  return (
    <Content>
      <Button
        testID="push-with-header"
        title="Push screen with header"
        onPress={() => navigation.push('WithHeader')}
      />
    </Content>
  );
}

function WithHeader() {
  return <Content />;
}

export default function App() {
  return (
    <View style={styles.root}>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen
            name="NoHeader"
            component={NoHeader}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="WithHeader" component={WithHeader} />
        </Stack.Navigator>
      </NavigationContainer>
      {/* Makes the screen smaller than the window, as a tab bar does. TalkBack skips window-sized containers. */}
      <View style={styles.bar} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  bar: {
    height: 80,
    backgroundColor: 'navy',
  },
  screen: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: 'white',
    paddingTop: 80,
    paddingHorizontal: 24,
    gap: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
});
