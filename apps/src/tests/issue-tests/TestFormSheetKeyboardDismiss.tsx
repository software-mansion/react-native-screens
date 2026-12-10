import React from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';

type ParamList = { Home: undefined; Sheet: undefined };

const Stack = createNativeStackNavigator<ParamList>();

function Home({ navigation }: NativeStackScreenProps<ParamList, 'Home'>) {
  return (
    <View style={styles.home}>
      <Text>
        1. Open the sheet. 2. Tap the input. 3. Tap the dimmed strip above the
        sheet. The sheet should slide down from where it is, without first
        jumping up to the top edge of the screen.
      </Text>
      <Button title="Open sheet" onPress={() => navigation.navigate('Sheet')} />
    </View>
  );
}

function Sheet() {
  // Taller than the space above the keyboard, so the keyboard lifts the sheet only as far as it fits.
  return (
    <View style={styles.sheet}>
      <TextInput style={styles.input} placeholder="Type here" />
      {Array.from({ length: 12 }, (_, i) => (
        <Text key={i} style={styles.row}>
          Row {i}
        </Text>
      ))}
      <View style={styles.bottomMarker}>
        <Text style={styles.bold}>BOTTOM</Text>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen
          name="Sheet"
          component={Sheet}
          options={{
            presentation: 'formSheet',
            headerShown: false,
            sheetAllowedDetents: 'fitToContents',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  home: {
    flex: 1,
    padding: 24,
    gap: 8,
  },
  sheet: {
    padding: 24,
    backgroundColor: 'white',
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: 'gray',
    paddingHorizontal: 8,
  },
  row: {
    height: 48,
    textAlignVertical: 'center',
  },
  bottomMarker: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7c3aed',
  },
  bold: {
    fontWeight: 'bold',
    color: 'white',
  },
});
