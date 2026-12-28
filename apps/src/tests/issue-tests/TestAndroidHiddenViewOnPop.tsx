import React, { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';

type Routes = { Home: undefined; Panes: undefined };

const Stack = createNativeStackNavigator<Routes>();

function Home({ navigation }: NativeStackScreenProps<Routes, 'Home'>) {
  return (
    <View style={styles.home}>
      <Text>
        Open the panes, press Second, then go back. The red First pane is hidden
        with display: 'none' and must stay hidden while the screen animates out.
      </Text>
      <Button
        testID="test-hidden-view-on-pop-open"
        title="Open the panes"
        onPress={() => navigation.navigate('Panes')}
      />
    </View>
  );
}

// Both panes stay mounted, and the one not chosen is hidden with
// display: 'none', so each keeps its state while the other is shown.
function Panes() {
  const [shown, setShown] = useState<'first' | 'second'>('first');
  return (
    <View style={styles.panes}>
      <View style={styles.switcher}>
        <Button
          testID="test-hidden-view-on-pop-first"
          title="First"
          onPress={() => setShown('first')}
        />
        <Button
          testID="test-hidden-view-on-pop-second"
          title="Second"
          onPress={() => setShown('second')}
        />
      </View>
      <View style={shown === 'first' ? styles.pane : styles.hidden}>
        <View style={[styles.fill, styles.first]}>
          <Text style={styles.label}>First pane</Text>
        </View>
      </View>
      <View style={shown === 'second' ? styles.pane : styles.hidden}>
        <View style={[styles.fill, styles.second]}>
          <Text style={styles.label}>Second pane</Text>
        </View>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Panes" component={Panes} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  home: {
    flex: 1,
    gap: 16,
    padding: 16,
  },
  panes: {
    flex: 1,
  },
  switcher: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    padding: 10,
  },
  pane: {
    flex: 1,
  },
  hidden: {
    display: 'none',
  },
  fill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  first: {
    backgroundColor: '#d32f2f',
  },
  second: {
    backgroundColor: '#1976d2',
  },
  label: {
    color: 'white',
    fontSize: 30,
  },
});
